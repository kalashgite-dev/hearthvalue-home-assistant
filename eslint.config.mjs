import { dirname } from "path";
import { createConfigForExternalPackage } from "eslint-config-next";

const ignore = [{ ignores: ["node_modules", ".next"] }];
const next = createConfigForExternalPackage(dirname(import.meta.url));

export default [
  ...ignore,
  ...next,
];
