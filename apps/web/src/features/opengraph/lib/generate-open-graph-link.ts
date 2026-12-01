import type * as React from "react";

import { REQUEST_PATH } from "../model";

import type { Placeholder } from "../ui";

type OpenGraphProps = Pick<
  React.ComponentProps<typeof Placeholder>,
  "title" | "description" | "dir"
>;

export function generateOpenGraphFullLink(props: OpenGraphProps, base: URL) {
  const url = new URL(REQUEST_PATH, base);

  for (const [key, value] of Object.entries(props)) {
    url.searchParams.set(key, value);
  }

  return url.href;
}

export function generateOpenGraphRequestLink(props: OpenGraphProps) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(props)) {
    params.set(key, value);
  }

  return `${REQUEST_PATH}?${params}`;
}
