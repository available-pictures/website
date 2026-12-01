export async function getImage(url: URL, options: { type: string }) {
  const buffer = await fetch(url.href).then((response) => response.arrayBuffer());
  const base64String = Buffer.from(buffer).toString("base64");

  return `data:image/${options.type};base64,${base64String}`;
}
