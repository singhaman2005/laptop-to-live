// BUILD: pack the files that visitors need into one folder called dist.
// Run it yourself with: node pipeline/build.mjs
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";

const files = ["index.html", "style.css", "script.js"];
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

mkdirSync("dist", { recursive: true });
for (const file of files) copyFileSync(file, `dist/${file}`);

// Stamp the package, so the page can say which version it is.
const stamp = {
  commit: git("rev-parse", "--short", "HEAD"),
  note: git("log", "-1", "--pretty=%s"),
  time: new Date().toISOString(),
};
writeFileSync("dist/version.json", JSON.stringify(stamp, null, 2));

console.log(`Packed ${files.length} files as version ${stamp.commit}: ${stamp.note}`);
