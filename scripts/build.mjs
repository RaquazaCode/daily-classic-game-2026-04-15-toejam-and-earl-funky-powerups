import { cpSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
rmSync(join(root, "dist"), { recursive: true, force: true });
mkdirSync(join(root, "dist"), { recursive: true });
cpSync(join(root, "src"), join(root, "dist"), { recursive: true });
cpSync(join(root, "assets"), join(root, "dist", "assets"), { recursive: true });
console.log("build complete: dist/");
