import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import ts from "typescript";

const root = resolve(import.meta.dirname, "..");
const sourceRoot = join(root, "src");

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : /\.tsx?$/.test(path) ? [path] : [];
  });
}
function source(path) {
  return ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
}
function visit(rootNode, callback) {
  callback(rootNode);
  ts.forEachChild(rootNode, (child) => visit(child, callback));
}
function staticString(node) {
  return node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    ? node.text : undefined;
}
const files = walk(sourceRoot);
const assetReferences = new Set();
const routes = new Set();
const links = new Set();
const ids = new Set();
const caseIds = new Set();
const showcaseTargets = new Set();
for (const file of files) {
  visit(source(file), (node) => {
    const value = staticString(node);
    if (value?.startsWith("/assets/")) assetReferences.add(value);
    if (ts.isJsxAttribute(node)) {
      const name = node.name.getText();
      const literal = staticString(node.initializer);
      if (name === "path" && literal?.startsWith("/")) routes.add(literal);
      if (name === "id" && literal) ids.add(literal);
      if ((name === "href" || name === "to") && literal?.startsWith("/") && !literal.startsWith("/assets/")) links.add(literal);
    }
    if (ts.isPropertyAssignment(node)) {
      const key = node.name.getText().replace(/^["']|["']$/g, "");
      const literal = staticString(node.initializer);
      if (key === "caseStudy" && literal?.startsWith("/projects/")) showcaseTargets.add(literal);
      if (file.endsWith("ProjectCaseStudy.tsx") && /^[a-z]+(?:-[a-z]+)+$/.test(key) && ts.isObjectLiteralExpression(node.initializer)) {
        if (node.initializer.properties.some((property) => property.name?.getText() === "cover")) caseIds.add(key);
      }
    }
  });
}

function exactFile(base, url) {
  // Check every component case-sensitively, even on Windows. Vercel uses Linux.
  const segments = url.split("/").filter(Boolean).map(decodeURIComponent);
  let cursor = base;
  for (const segment of segments) {
    assert.ok(segment !== "." && segment !== "..", "Asset path must not traverse directories");
    assert.ok(readdirSync(cursor).includes(segment), `Missing or case-mismatched ${url} in ${base}`);
    cursor = join(cursor, segment);
  }
  assert.ok(statSync(cursor).isFile() && statSync(cursor).size > 0, `Empty or missing ${url}`);
  return cursor;
}

test("Every referenced portfolio asset exists with exact case and non-empty content", () => {
  assert.ok(assetReferences.size > 0);
  for (const asset of assetReferences) exactFile(join(root, "public"), asset);
  const certificates = [...assetReferences].filter((asset) => asset.startsWith("/assets/certificates/"));
  assert.ok(certificates.length > 0, "Certificate assets must be included");
  const pdf = "/assets/Esakki_Raja_Resume.pdf";
  assert.ok(assetReferences.has(pdf), "Résumé must still be linked");
  assert.equal(readFileSync(exactFile(join(root, "public"), pdf)).subarray(0, 5).toString(), "%PDF-");
  for (const file of ["/assets/SLAS_Case_Study.pdf", "/assets/Event_Registration_Case_Study.pdf"]) {
    assert.ok(assetReferences.has(file), "Case study download must be linked");
    assert.equal(readFileSync(exactFile(join(root, "public"), file)).subarray(0, 5).toString(), "%PDF-");
  }
  console.log(`Checked ${assetReferences.size} asset paths, including ${certificates.length} certificates and the résumé`);
});

test("Project showcase destinations and case-study routes agree", () => {
  assert.ok(showcaseTargets.size > 0, "Showcase must retain case-study links");
  assert.ok(caseIds.size > 0, "Case studies must have matching content");
  for (const link of [...links, ...showcaseTargets]) {
    const [path, hash] = link.split("#");
    assert.ok(routes.has(path || "/"), `Unregistered route: ${path}`);
    if (hash) assert.ok(ids.has(hash), `Missing fragment target: #${hash}`);
  }
  assert.deepEqual([...showcaseTargets].sort(), [...routes].filter((route) => route.startsWith("/projects/")).sort());
  assert.deepEqual([...showcaseTargets].sort(), [...caseIds].map((id) => "/projects/" + id).sort());
});

test("Production build copies every referenced public asset without substituting HTML", () => {
  const dist = join(root, "dist");
  assert.ok(existsSync(join(dist, "index.html")), "Run npm run build before npm run test:links");
  for (const asset of assetReferences) {
    const builtFile = exactFile(dist, asset);
    assert.ok(readFileSync(builtFile).equals(readFileSync(exactFile(join(root, "public"), asset))), `Built asset differs: ${asset}`);
  }
});
