// TEST: look for mistakes in index.html. Any problem stops the pipeline.
// Run it yourself with: node pipeline/test.mjs
import { existsSync, readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const problems = [];

// Blank out comments, but keep the line breaks so that line numbers stay right.
const page = html.replace(/<!--[\s\S]*?-->/g, (text) => text.replace(/[^\n]/g, " "));
const lineOf = (index) => page.slice(0, index).split("\n").length;

// Check 1: every tag that opens must also close.
const neverClose = new Set(["meta", "link", "input", "img", "br", "hr"]);
const open = [];
for (const tag of page.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^<>]*?(\/?)>/gi)) {
  const [, slash, rawName, selfClosing] = tag;
  const name = rawName.toLowerCase();
  if (neverClose.has(name) || selfClosing) continue;
  if (!slash) {
    open.push({ name, line: lineOf(tag.index) });
  } else if (open.at(-1)?.name === name) {
    open.pop();
  } else {
    const last = open.at(-1);
    problems.push(last
      ? `Line ${last.line}: <${last.name}> is never closed. Found </${name}> on line ${lineOf(tag.index)} instead.`
      : `Line ${lineOf(tag.index)}: </${name}> closes a tag that was never opened.`);
    break; // one missing tag confuses everything after it, so report the first
  }
}
if (!problems.length && open.length) problems.push(`Line ${open.at(-1).line}: <${open.at(-1).name}> is never closed.`);

// Check 2: the page has a title and exactly one main heading.
if (!/<title>\s*\S[^<]*<\/title>/i.test(page)) problems.push("The page has no title.");
const headings = page.match(/<h1[\s>]/gi)?.length ?? 0;
if (headings !== 1) problems.push(`The page needs exactly one <h1>, but it has ${headings}.`);

// Check 3: every file and every section that the page points to really exists.
for (const [, target] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^(https?:|mailto:|data:)/.test(target)) continue;
  if (target.startsWith("#")) {
    if (!page.includes(`id="${target.slice(1)}"`)) problems.push(`A link points to ${target}, but nothing on the page has that id.`);
  } else if (!existsSync(target)) {
    problems.push(`The page uses ${target}, but that file does not exist.`);
  }
}

if (problems.length) {
  console.error("TEST FAILED. Nothing will be deployed.\n");
  for (const problem of problems) console.error("  x " + problem);
  process.exit(1);
}
console.log("ALL TESTS PASSED\n  - every tag is closed\n  - there is a title and one main heading\n  - every link and file exists");
