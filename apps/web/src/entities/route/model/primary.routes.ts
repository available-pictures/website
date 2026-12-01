import type { Route } from "./routes.model";

export default function create(): Route[] {
  const primary: Route[] = [];

  primary.push({
    path: "/",
    title: "navigation:home.title",
  });

  return primary;
}
