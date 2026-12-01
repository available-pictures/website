/**
 * Development-only: the version tag needs `package.json`, so it is read through a dev-guarded
 * dynamic import and the manifest is never inlined into a production bundle.
 */
export async function getPackageName() {
  return await import("./_dev-package").then(({ DEBUG_PACKAGE }) =>
    DEBUG_PACKAGE ? `${DEBUG_PACKAGE.name}@${DEBUG_PACKAGE.version}` : null,
  );
}
