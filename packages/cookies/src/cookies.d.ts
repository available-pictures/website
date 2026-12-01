import type Cookies from "js-cookie";

declare global {
  interface Debug {
    cookies?: Cookies;
  }
}

export {};
