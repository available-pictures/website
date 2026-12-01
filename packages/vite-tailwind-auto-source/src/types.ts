import type { Logger, Plugin, ResolvedConfig, ViteDevServer } from "vite";

/** Describes one Tailwind CSS file and the package mappings used to generate its sources. */
export interface TailwindAutoSourceTarget {
  src: string;
  entry?: string;
  packages: Record<string, string[]>;
}

/** Configures source discovery and CSS generation behavior. */
export interface TailwindAutoSourceOptions {
  targetDir?: string;
  targetExtension?: string;
  include?: RegExp;
  exclude?: RegExp;
  debug?: boolean;
  mode?: "always" | "production";
  ignoreExtensions?: string[];
}

/** Represents the subset of Vite's resolver context used by the plugin. */
export interface PluginResolveContext {
  resolve(
    source: string,
    importer?: string,
    options?: { skipSelf?: boolean },
  ): Promise<{ id: string } | null>;
}

/** Stores the resolved state associated with one target. */
export interface TargetState {
  target: TailwindAutoSourceTarget;
  cssFile: string;
  entryFile: string | null;
  collected: Set<string>;
}

/** Describes an import and the file containing it. */
export interface ImportRef {
  source: string;
  importer: string;
}

/** Resolves a local import to an absolute source file. */
export type LocalResolver = (source: string, importer: string) => Promise<string | null>;

/** Represents the normalized options used internally by the plugin. */
export type ResolvedOptions = Required<TailwindAutoSourceOptions>;

export type { Logger, Plugin, ResolvedConfig, ViteDevServer };
