import type * as React from "react";

type Props = React.SVGProps<SVGSVGElement>;

export function LanguageIcon(props: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M4 5h12M10 3v2M6 9c2 4 5 6 9 7M14 5c0 5-4 9-9 11M14 21l4-9 4 9M15 18h6" />
    </svg>
  );
}

export function ThemeIcon({ theme, ...props }: Props & { theme: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {theme === "light" ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M19.07 4.93l-1.42 1.42M6.35 17.65l-1.42 1.42" />
        </>
      ) : theme === "dark" ? (
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
      ) : (
        <>
          <path d="M12 3v2M5.64 5.64l1.42 1.42M3 12h2M5.64 18.36l1.42-1.42M12 19v2" />
          <path d="M12 7a5 5 0 0 0 0 10 5 5 0 0 1 0-10Z" />
          <path d="M16 5a5 5 0 0 0 4 8 5 5 0 0 1-4-8Z" />
        </>
      )}
    </svg>
  );
}
