export const log = {
  info(message: string): void {
    console.info(message);
  },

  error(message: string, cause?: unknown): void {
    if (cause === undefined) {
      console.error(message);

      return;
    }

    console.error(message, cause);
  },
};
