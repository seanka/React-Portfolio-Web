// Fails when code in src names an arbitrary hex color in a class, such as bg-[#1e1e1e].
// Colors come from the design tokens instead (docs/ARCHITECTURE.md section 6).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// 3.0 folders. They keep their hex classes until phase 5 deletes them.
const legacy = ["Common", "Data", "Domain", "Presentation", "Resources"].map((dir) =>
  join("src", dir),
);

const hexInBrackets = /\[[^\]\s"'`]*#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z])[^\]\s"'`]*\]/g;

const files = readdirSync("src", { recursive: true })
  .map((path) => join("src", String(path)))
  .filter((path) => /\.(tsx?|css)$/.test(path))
  .filter((path) => !legacy.some((dir) => path.startsWith(dir + "/")));

const hits = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, index) => {
      for (const match of line.matchAll(hexInBrackets)) {
        hits.push(`${file}:${index + 1}  ${match[0]}`);
      }
    });
}

if (hits.length > 0) {
  console.error(`Hex colors in class names. Use a color token instead:\n${hits.join("\n")}`);
  process.exit(1);
}
console.log(`check:tokens: no hex classes in ${files.length} files.`);
