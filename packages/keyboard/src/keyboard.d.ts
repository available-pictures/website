declare global {
  interface Debug {
    keyboard?: {
      get: () => void;
    };
  }
}

export {};
