export function renderLabel(label: string | null) {
  if (!label) {
    return null;
  }

  return <span className="leading-5 min-h-5">{label}</span>;
}
