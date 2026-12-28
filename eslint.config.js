import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";

const isProduction = process.env.NODE_ENV === "production";

export default [
  {
    ignores: [
      "dist/**",
      "dist-e2e/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      // console.error/warn are intended (router chunk errors, failed requests)
      "no-console": [
        isProduction ? "error" : "off",
        { allow: ["warn", "error"] },
      ],
      "no-debugger": isProduction ? "error" : "off",
    },
  },
  {
    // Vitest runs with `globals: true`
    files: ["tests/**/*.js"],
    languageOptions: {
      globals: globals.vitest,
    },
  },
  // Last: turns off rules that conflict with Prettier's formatting
  prettier,
];
