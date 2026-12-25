import ts from "typescript-eslint";
export default [
  {
    ignores: ["build/**", "node_modules/**", ".react-router/**", ".vercel/**"],
  },
  ...ts.configs.recommended,
];
