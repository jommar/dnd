import { createConfigForNuxt } from "@nuxt/eslint-config";

export default createConfigForNuxt({
  features: {
    typescript: true,
    vue: true,
  },
}).append(
  {
    ignores: [
      "dist",
      ".nuxt",
      ".output",
      "coverage",
      "node_modules",
      "migrations/**",
      "seeds/**",
      "*.log",
    ],
  },
  {
    // --- YOUR CUSTOM RULES ---
    rules: {
      "vue/multi-word-component-names": "off",
      "vue/no-v-html": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      // This allows you to prefix unused vars with _ to ignore them
      "no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          args: "all",
          argsIgnorePattern: "^_", // Allows _ and _anything
          varsIgnorePattern: "^_", // Allows _ and _anything
          caughtErrorsIgnorePattern: "^_", // Allows _ and _error in catch blocks
        },
      ],
      "no-console": process.env.NODE_ENV === "production" ? "warn" : "off",
      "vue/html-self-closing": [
        "error",
        {
          html: {
            void: "always", // This matches Prettier's default behavior
            normal: "never",
            component: "always",
          },
          svg: "always",
          math: "always",
        },
      ],
    },
  },
  {
    // --- FIX SERVER GLOBALS ---
    files: ["server/**/*.js", "server/**/*.ts"],
    languageOptions: {
      globals: {
        // These are the common Nuxt/Nitro server globals
        defineEventHandler: "readonly",
        createError: "readonly",
        readBody: "readonly",
        getQuery: "readonly",
        setCookie: "readonly",
        getCookie: "readonly",
        deleteCookie: "readonly",
        useRuntimeConfig: "readonly",
        sendRedirect: "readonly",
        getMethod: "readonly",
        event: "readonly",
        getRequestURL: "readonly",
      },
    },
  },
  {
    files: ["composables/**/*.js", "composables/**/*.ts"],
    languageOptions: {
      globals: {
        useState: "readonly",
        useRuntimeConfig: "readonly",
        navigateTo: "readonly",
        // add any others you use like useFetch, useAsyncData
      },
    },
  },
);
