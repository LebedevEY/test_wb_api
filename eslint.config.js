import js from "@eslint/js";
import tseslint from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import prettierPlugin from "eslint-plugin-prettier";
import unusedImports from "eslint-plugin-unused-imports";

export default [
    {
        ignores: ["dist/**", "node_modules/**"],
    },
    {
        files: ["src/**/*.{ts,js}"],
        languageOptions: {
            parser: tsParser,
            ecmaVersion: 2022,
            sourceType: "module",
        },
        plugins: {
            "@typescript-eslint": tseslint,
            prettier: prettierPlugin,
            "unused-imports": unusedImports,
        },
        rules: {
            ...js.configs.recommended.rules,
            "prettier/prettier": "error",
            "unused-imports/no-unused-imports": "error",
            "no-console": "off",
        },
    },
];
