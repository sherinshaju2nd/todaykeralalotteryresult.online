// Lists every English source text that needs a translation, as JSON:
//   node scripts/extract-strings.mjs            → { shared: [...], site: [...] }
// "shared" comes from t("…"), m("…") and tCount(…, "…", "…") calls plus the catalog words below;
// "site" is this site's own wording from sites/config.ts. Used when adding or updating a language.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", ".next", "scripts", "public"]);

const files = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name) || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.tsx?$/.test(entry.name)) files.push(full);
  }
};
walk(root);

const shared = new Set();
const literal = (node) => (node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null);
/** String literals anywhere inside an argument (covers `cond ? "a" : "b"`). */
const collect = (node) => {
  if (!node) return;
  const text = literal(node);
  if (text !== null) shared.add(text);
  else if (ts.isConditionalExpression(node)) [node.whenTrue, node.whenFalse].forEach(collect);
};

for (const file of files) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
      const name = node.expression.text;
      if (name === "t" || name === "m") collect(node.arguments[0]);
      if (name === "tCount") node.arguments.slice(1).forEach(collect);
    }
    // label="…" / emptyText="…" style props whose value is translated by the component
    if (ts.isJsxAttribute(node) && ["label"].includes(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer)) {
      shared.add(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

// Words that reach t() through data rather than a literal call.
const load = (rel) => {
  const js = ts.transpileModule(fs.readFileSync(path.join(root, rel), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  new Function("module", "exports", "require", js)(mod, mod.exports, () => ({}));
  return mod.exports;
};
const { ALL_LOTTERIES, WEEKDAYS } = load("lib/lotteries.ts");
for (const { day, jackpot } of ALL_LOTTERIES) [day, jackpot].forEach((value) => shared.add(value));
WEEKDAYS.forEach((day) => shared.add(day));
[
  "1st Prize", "Consolation Prize", "2nd Prize", "3rd Prize", "4th Prize", "5th Prize", "6th Prize", "7th Prize", "8th Prize", "9th Prize",
  "Live: result in progress", "Result complete", "No draw", "Draw postponed", "Draw cancelled", "Holiday: no draw",
  "Draw in progress", "Result awaited", "Open the full result", "Open this draw's page",
  "The {lottery} draw has been postponed", "The {lottery} draw has been cancelled", "There is no {lottery} draw on this day",
  "About", "Contact", "Privacy policy", "Terms and conditions", "Disclaimer", "Home", "Yesterday", "Bumper",
].forEach((value) => shared.add(value));

// This site's own wording.
const { site } = load("sites/config.ts");
const siteStrings = new Set();
const add = (value) => {
  if (typeof value === "string" && value.trim()) siteStrings.add(value);
  else if (Array.isArray(value)) value.forEach(add);
  else if (value && typeof value === "object") Object.values(value).forEach(add);
};
const { keywords: _keywords, titleSuffix: _suffix, ...seo } = site.seo;
[site.tagline, seo, site.home, site.about, site.nav].forEach(add);
for (const value of siteStrings) shared.delete(value);

// Lottery names have their own table (lib/i18n/lotteryNames.ts).
for (const { name } of ALL_LOTTERIES) shared.delete(name);
shared.delete("");

process.stdout.write(JSON.stringify({ shared: [...shared].sort(), site: [...siteStrings] }, null, 2));
