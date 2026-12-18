import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const outputDirectory = resolve("dist");
const htmlPath = join(outputDirectory, "index.html");

function fail(message) {
  console.error(`Build verification failed: ${message}`);
  process.exitCode = 1;
}

if (!existsSync(htmlPath)) {
  fail("dist/index.html was not generated.");
  process.exit();
}

const html = readFileSync(htmlPath, "utf8");
if (!html.includes('id="root"')) fail("index.html is missing the React root element.");

const basePath = process.env.VITE_BASE_PATH || "./";
const basePrefix = basePath.startsWith("/") ? basePath : null;

function resolveOutputAsset(reference) {
  const cleanReference = reference.split(/[?#]/, 1)[0];
  let relativePath = cleanReference;

  if (basePrefix && relativePath.startsWith(basePrefix)) {
    relativePath = relativePath.slice(basePrefix.length);
  } else {
    relativePath = relativePath.replace(/^\.\//, "").replace(/^\//, "");
  }

  return join(outputDirectory, relativePath);
}

const assetReferences = [
  ...[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => match[1]),
  ...[...html.matchAll(/<link[^>]+href="([^"]+\.css(?:[?#][^"]*)?)"/g)].map((match) => match[1])
];

if (assetReferences.length === 0) fail("No compiled JavaScript entry point was found in index.html.");

for (const reference of assetReferences) {
  if (!existsSync(resolveOutputAsset(reference))) {
    fail(`index.html references a missing built asset: ${reference}`);
  }
}

const manifestTag = html.match(/<link\\b(?=[^>]*\\brel="manifest")[^>]*>/)?.[0];
const manifestReference = manifestTag?.match(/\\bhref="([^"]+)"/)?.[1];
if (!manifestReference) {
  fail("index.html does not reference the web app manifest.");
} else if (!existsSync(resolveOutputAsset(manifestReference))) {
  fail(`The referenced web app manifest is missing: ${manifestReference}`);
}

if (!existsSync(join(outputDirectory, "sw.js"))) {
  fail("The service worker was not copied into dist.");
}

if (process.exitCode) process.exit(process.exitCode);
console.log("Build verification passed: index.html, compiled assets, manifest, and service worker are present.");
