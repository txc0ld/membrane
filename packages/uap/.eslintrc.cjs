/** @type {import('eslint').Linter.Config} */
module.exports = {
  root: true,
  extends: ["@membrane/eslint-config/library"],
  parserOptions: {
    project: "./tsconfig.json",
    tsconfigRootDir: __dirname,
  },
};
