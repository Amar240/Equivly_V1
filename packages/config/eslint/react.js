import { defineConfig } from "eslint/config";
import { baseConfig } from "./base.js";

export const reactConfig = defineConfig([
  ...baseConfig,
  {
    settings: {
      react: {
        version: "detect",
      },
    },
  },
]);
