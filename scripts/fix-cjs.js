import fs from "node:fs";
import path from "node:path";

const cjsDir = path.join(process.cwd(), "dist", "cjs");

function addJsonExtension(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      addJsonExtension(fullPath);
    } else if (file.endsWith(".js")) {
      // Fix relative imports to include .js extension if missing (though tsc should handle it, CJS sometimes needs help with ESM-style imports)
      // For CJS specifically, we might need to ensure the package.json in dist/cjs says "type": "commonjs"
      fs.writeFileSync(path.join(cjsDir, "package.json"), JSON.stringify({ type: "commonjs" }));
    }
  }
}

addJsonExtension(cjsDir);
