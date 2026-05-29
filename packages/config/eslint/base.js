import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export const baseConfig = defineConfig([
  globalIgnores(["node_modules/**", "dist/**", "build/**", ".turbo/**"]),
  ...tseslint.configs.recommended,
]);
