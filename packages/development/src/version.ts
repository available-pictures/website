export function generateFullVersion(
  version: string,
  codename: string | undefined,
  hash: string | undefined,
) {
  const out = [
    version || "NO_VERSION",
    codename ? `"${codename}"` : null,
    hash ? `(${hash})` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return `Version: ${out}`;
}
