import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { log, setLogger } from "./_logger";
import { DEFAULT_OPTIONS } from "./constants";
import { updateCss, collectNotPatterns } from "./css";
import { isDeclarationFile, normalize, stripQueryAndHash } from "./filesystem";
import { collectFromEntry, collectForTarget, collectProjectImports } from "./imports";
import { validateTargets } from "./validation";

import type {
  LocalResolver,
  PluginResolveContext,
  ResolvedOptions,
  TailwindAutoSourceOptions,
  TailwindAutoSourceTarget,
  TargetState,
} from "./types";
import type { Plugin, ResolvedConfig, ViteDevServer } from "vite";

/**
 * Creates a Vite plugin that automatically generates Tailwind CSS @source directives.
 *
 * The plugin discovers component imports either by scanning the project or by
 * recursively following imports from each target entry file.
 */
export default function tailwindAutoSource(
  targets: TailwindAutoSourceTarget[],
  userOptions: TailwindAutoSourceOptions = {},
): Plugin {
  validateTargets(targets);

  const options: ResolvedOptions = {
    ...DEFAULT_OPTIONS,
    ...userOptions,
  };

  const isProductionOnly = options.mode === "production";
  let notPatterns: string[] = [];
  const originalCss = new Map<string, string | null>();
  let config: ResolvedConfig | undefined;
  const resolveCache = new Map<string, string>();

  const state: TargetState[] = targets.map((target) => ({
    target,
    cssFile: "",
    entryFile: null,
    collected: new Set<string>(),
  }));

  /**
   * Creates a resolver for local project imports using Vite's resolution pipeline.
   */
  const makeResolver = (
    ctx: PluginResolveContext | undefined,
    server: ViteDevServer | undefined,
  ): LocalResolver => {
    return async (source, importer) => {
      if (source.startsWith("node:") || source.startsWith("data:")) {
        return null;
      }

      const cacheKey = `${importer}\0${source}`;
      const cached = resolveCache.get(cacheKey);

      if (cached !== undefined) {
        if (fs.existsSync(cached)) {
          return cached;
        }

        resolveCache.delete(cacheKey);
      }

      if (!ctx) {
        return null;
      }

      let resolvedId: string | null = null;

      if (typeof ctx.resolve === "function") {
        try {
          const result = await ctx.resolve(source, importer, { skipSelf: true });
          if (result?.id) {
            resolvedId = result.id;
          }
        } catch {
          // Continue with the plugin container resolver.
        }
      }

      if (!resolvedId && server?.pluginContainer?.resolveId) {
        try {
          const result = await server.pluginContainer.resolveId(source, importer);
          if (result?.id) {
            resolvedId = result.id;
          }
        } catch {
          // Ignore unresolved imports.
        }
      }

      if (!resolvedId) {
        return null;
      }

      let id = stripQueryAndHash(resolvedId);

      if (id.startsWith("/@fs/")) {
        id = id.slice("/@fs/".length);
      }

      if (id.startsWith("file://")) {
        try {
          id = fileURLToPath(id);
        } catch {
          return null;
        }
      }

      if (
        !id ||
        id.startsWith("\0") ||
        id.includes("node_modules") ||
        isDeclarationFile(id) ||
        !path.isAbsolute(id)
      ) {
        return null;
      }

      const normalized = normalize(id);

      if (options.exclude?.test(normalized) || !options.include?.test(path.basename(id))) {
        return null;
      }

      resolveCache.set(cacheKey, id);
      return id;
    };
  };

  /**
   * Rebuilds collected sources and updates every configured target CSS file.
   */
  const sync = async (
    reason: string,
    ctx?: PluginResolveContext,
    server?: ViteDevServer,
  ): Promise<void> => {
    if (!config) {
      log(options.debug, reason, "skipped: config not resolved yet");
      return;
    }

    const needsLegacy = state.some((entry) => !entry.entryFile);
    const legacyImports = needsLegacy ? collectProjectImports(config.root, options) : null;

    const resolveLocal = makeResolver(ctx, server);

    for (const entry of state) {
      entry.collected = entry.entryFile
        ? await collectFromEntry(entry.entryFile, entry.target, options, resolveLocal, (...args) =>
            log(options.debug, ...args),
          )
        : collectForTarget(legacyImports!, entry.target, options);

      if (isProductionOnly && entry.cssFile && !originalCss.has(entry.cssFile)) {
        try {
          originalCss.set(entry.cssFile, fs.readFileSync(entry.cssFile, "utf8"));
        } catch {
          originalCss.set(entry.cssFile, null);
        }
      }

      const changed = updateCss(
        entry.cssFile,
        [...entry.collected].sort(),
        notPatterns,
        config.root,
        (...args) => log(options.debug, ...args),
      );

      log(
        options.debug,
        `${reason}:`,
        normalize(entry.cssFile),
        entry.entryFile ? `(entry: ${normalize(entry.entryFile)})` : "(full scan)",
        `sources = ${entry.collected.size}`,
        `cssChanged = ${changed}`,
      );
    }
  };

  return {
    name: "vite-tailwind-auto-source",
    enforce: "pre",
    apply: isProductionOnly ? "build" : undefined,

    /**
     * Initializes resolved paths, the Vite logger, and negative source patterns.
     */
    configResolved(resolved) {
      config = resolved;

      setLogger(config.logLevel, config.clearScreen);
      log(true, "connected.");

      for (const entry of state) {
        entry.cssFile = path.isAbsolute(entry.target.src)
          ? entry.target.src
          : path.resolve(config.root, entry.target.src);

        entry.entryFile = entry.target.entry
          ? path.isAbsolute(entry.target.entry)
            ? entry.target.entry
            : path.resolve(config.root, entry.target.entry)
          : null;

        log(options.debug, "TARGET CSS  :", entry.cssFile);
        log(options.debug, "TARGET ENTRY:", entry.entryFile ?? "(none)");
      }

      // Compute negative patterns after config.root is known.
      notPatterns = collectNotPatterns(targets, options.ignoreExtensions, config.root);

      log(options.debug, "ROOT:", config.root);

      if (isProductionOnly) {
        log(options.debug, "MODE: production-only (CSS will be restored after build)");
      }

      if (notPatterns.length) {
        log(options.debug, "NEGATIVE patterns (auto from targets[].packages):");

        for (const pattern of notPatterns) {
          log(options.debug, "  ", pattern);
        }
      }
    },

    /**
     * Performs the initial source scan at the beginning of a Vite build.
     */
    async buildStart() {
      await sync("BUILD START", this);
    },

    /**
     * Rebuilds affected Tailwind sources after a matching file changes.
     */
    async handleHotUpdate({ file, server }) {
      const normalized = normalize(stripQueryAndHash(file));

      if (!(options.include?.test(normalized) ?? false)) {
        return;
      }

      if (isDeclarationFile(normalized)) {
        return;
      }

      log(options.debug, "HOT UPDATE:", normalized);

      await sync("hotUpdate", undefined, server);

      for (const entry of state) {
        if (!entry.cssFile) {
          continue;
        }

        const module = server.moduleGraph.getModuleById(entry.cssFile);

        if (module) {
          server.moduleGraph.invalidateModule(module);
        }
      }
    },

    /**
     * Restores original CSS files after production builds when temporary source directives were used.
     */
    closeBundle() {
      if (!isProductionOnly) {
        return;
      }

      for (const [cssFile, original] of originalCss) {
        if (original === null) {
          continue;
        }

        try {
          const current = fs.readFileSync(cssFile, "utf8");

          if (current === original) {
            continue;
          }

          fs.writeFileSync(cssFile, original, "utf8");
          log(options.debug, "CSS RESTORED:", cssFile);
        } catch {
          // Ignore files that cannot be restored.
        }
      }
    },
  };
}
