export const CATEGORIES = {
  PRIMARY: "navigation:categories.primary",
  PROJECTS: "navigation:categories.projects",
  INFORMATION: "navigation:categories.information",
  ERRORS: "navigation:categories.errors",
} as const;

export type CategoryValue = (typeof CATEGORIES)[keyof typeof CATEGORIES];
