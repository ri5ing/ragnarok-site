#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith("--") && i + 1 < argv.length) {
      out[a.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return out;
}

function assertSemver(v, label) {
  const clean = String(v || "").trim().replace(/^v/i, "");
  if (!/^\d+\.\d+\.\d+$/.test(clean)) {
    throw new Error(`Invalid ${label} semver "${v}". Only verified X.Y.Z release versions are allowed.`);
  }
  return clean;
}

function assertIsoDate(d) {
  const clean = String(d || new Date().toISOString().slice(0, 10)).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
    throw new Error(`Invalid date "${d}". Expected YYYY-MM-DD.`);
  }
  return clean;
}

function resolveIsoTimestamp(ts, dateStr) {
  if (ts && !Number.isNaN(new Date(ts).getTime())) return new Date(ts).toISOString();
  return dateStr === new Date().toISOString().slice(0, 10) ? new Date().toISOString() : `${dateStr}T00:00:00.000Z`;
}

function formatIstTimestamp(isoStr) {
  const parsed = new Date(isoStr);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);
  const get = (type) => parts.find((p) => p.type === type)?.value || "";
  return `${get("day")} ${get("month")} ${get("year")} · ${get("hour")}:${get("minute")}:${get("second")} IST`;
}

const args = parseArgs(process.argv.slice(2));
const mode = args.mode;
if (mode !== "ragnarok-release" && mode !== "core-engine-sync") {
  throw new Error('Usage: node scripts/update-version-metadata.mjs --mode <ragnarok-release|core-engine-sync> --version X.Y.Z [--date YYYY-MM-DD] [--timestamp ISO]');
}

const root = path.resolve(import.meta.dirname, "..");
const versionsPath = path.join(root, "data", "versions.json");
const htmlPath = path.join(root, "index.html");
const mainJsPath = path.join(root, "assets", "js", "main.js");
const sitemapPath = path.join(root, "sitemap.xml");

const meta = JSON.parse(fs.readFileSync(versionsPath, "utf8"));
const version = assertSemver(args.version, mode);
const dateStr = assertIsoDate(args.date);
const timestampStr = resolveIsoTimestamp(args.timestamp, dateStr);

if (mode === "ragnarok-release") {
  meta.ragnarok = {
    version,
    tag: `v${version}`,
    releaseDate: dateStr,
    releaseTimestamp: timestampStr,
    status: "published",
  };
  if (args["win-size"] && Number(args["win-size"]) > 0) {
    const bytes = Number(args["win-size"]);
    meta.downloads.windows.sizeBytes = bytes;
    meta.downloads.windows.sizeLabel = `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
  }
  if (args["linux-size"] && Number(args["linux-size"]) > 0) {
    const bytes = Number(args["linux-size"]);
    meta.downloads.kali.sizeBytes = bytes;
    meta.downloads.kali.sizeLabel = `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
  }
  if (args["core-version"] && /^\d+\.\d+\.\d+$/.test(String(args["core-version"]).trim().replace(/^v/i, ""))) {
    const coreVer = assertSemver(args["core-version"], "core-engine");
    const coreDate = args["core-date"] ? assertIsoDate(args["core-date"]) : meta.coreEngine?.integratedDate || dateStr;
    const coreTs = resolveIsoTimestamp(args["core-timestamp"] || meta.coreEngine?.integratedTimestamp, coreDate);
    meta.coreEngine = {
      name: "RAGNAROK Core Engine",
      version: coreVer,
      integratedDate: coreDate,
      integratedTimestamp: coreTs,
      status: "verified",
    };
  }
  // Never store direct release URLs or public checksum URLs in public metadata.
  delete meta.downloads.windows.url;
  delete meta.downloads.windows.checksumUrl;
  delete meta.downloads.kali.url;
  delete meta.downloads.kali.checksumUrl;
} else {
  // Independent RAGNAROK Core Engine update (synced upstream): leaves RAGNAROK release & package metadata untouched
  meta.coreEngine = {
    name: "RAGNAROK Core Engine",
    version,
    integratedDate: dateStr,
    integratedTimestamp: timestampStr,
    status: "verified",
  };
}

const ragIst = formatIstTimestamp(meta.ragnarok.releaseTimestamp || resolveIsoTimestamp(undefined, meta.ragnarok.releaseDate));
const coreIst = formatIstTimestamp(meta.coreEngine.integratedTimestamp || resolveIsoTimestamp(undefined, meta.coreEngine.integratedDate));

meta.distribution = "github-authorized-only";
meta.updatedAt = new Date().toISOString();
fs.writeFileSync(versionsPath, JSON.stringify(meta, null, 2) + "\n", "utf8");

let html = fs.readFileSync(htmlPath, "utf8");
html = html
  .replace(/id="ver-ragnarok" class="version-value">[^<]+</, `id="ver-ragnarok" class="version-value">v${meta.ragnarok.version}<`)
  .replace(/id="ver-ragnarok-meta" class="version-sub">[^<]+</, `id="ver-ragnarok-meta" class="version-sub">${ragIst}<`)
  .replace(/id="ver-core" class="version-value core">[^<]+</, `id="ver-core" class="version-value core">v${meta.coreEngine.version}<`)
  .replace(/id="ver-core-meta" class="version-sub">[^<]+</, `id="ver-core-meta" class="version-sub">${coreIst}<`)
  .replace(/"softwareVersion": "[^"]+"/, `"softwareVersion": "${meta.ragnarok.version}"`)
  .replace(/"dateModified": "[^"]+"/, `"dateModified": "${dateStr}"`)
  .replace(/id="dl-version" class="mono">[^<]+</, `id="dl-version" class="mono">v${meta.ragnarok.version}<`)
  .replace(/id="dl-date" class="mono">[^<]+</, `id="dl-date" class="mono">${meta.ragnarok.releaseDate}<`)
  .replace(/id="dl-size" class="mono">[^<]+</, `id="dl-size" class="mono">${meta.downloads.kali.sizeLabel || meta.downloads.windows.sizeLabel || "Bun CLI Source"}<`)
  .replace(/data-live-rag-ver>[^<]+</g, `data-live-rag-ver>v${meta.ragnarok.version}<`)
  .replace(/data-live-core-ver>[^<]+</g, `data-live-core-ver>v${meta.coreEngine.version}<`);
fs.writeFileSync(htmlPath, html, "utf8");

if (fs.existsSync(mainJsPath)) {
  let mainJs = fs.readFileSync(mainJsPath, "utf8");
  mainJs = mainJs
    .replace(
      /(let releaseMeta = \{[\s\S]*?)ragnarok:\s*\{[^\}]+\}/,
      `$1ragnarok: { version: "${meta.ragnarok.version}", tag: "v${meta.ragnarok.version}", releaseDate: "${meta.ragnarok.releaseDate}", releaseTimestamp: "${meta.ragnarok.releaseTimestamp}", status: "published" }`
    )
    .replace(
      /coreEngine:\s*\{[^\}]+\}/,
      `coreEngine: { name: "RAGNAROK Core Engine", version: "${meta.coreEngine.version}", integratedDate: "${meta.coreEngine.integratedDate}", integratedTimestamp: "${meta.coreEngine.integratedTimestamp}", status: "verified" }`
    )
    .replace(
      /(kali:\s*\{[\s\S]*?sizeLabel:\s*)"[^"]+"/,
      `$1"${meta.downloads.kali.sizeLabel}"`
    )
    .replace(
      /(windows:\s*\{[\s\S]*?sizeLabel:\s*)"[^"]+"/,
      `$1"${meta.downloads.windows.sizeLabel}"`
    );
  fs.writeFileSync(mainJsPath, mainJs, "utf8");
}

for (const llmRel of ["llms.txt", "llms-full.txt"]) {
  const llmPath = path.join(root, llmRel);
  if (fs.existsSync(llmPath)) {
    let llm = fs.readFileSync(llmPath, "utf8");
    llm = llm
      .replace(/(- (?:\*\*)?RAGNAROK(?: Version)?(?:\*\*)?: )v[^\n]+/i, `$1v${meta.ragnarok.version} (Updated ${ragIst})`)
      .replace(/(- (?:\*\*)?RAGNAROK Core Engine(?:\*\*)?: )v[^\n]+/i, `$1v${meta.coreEngine.version} (Updated ${coreIst})`);
    fs.writeFileSync(llmPath, llm, "utf8");
  }
}

let sitemap = fs.readFileSync(sitemapPath, "utf8");
sitemap = sitemap.replace(/<lastmod>[^<]+<\/lastmod>/g, `<lastmod>${dateStr}</lastmod>`);
fs.writeFileSync(sitemapPath, sitemap, "utf8");

console.log(`Updated ${mode}: RAGNAROK=v${meta.ragnarok.version} (${meta.ragnarok.releaseDate}) | CORE=v${meta.coreEngine.version} (${meta.coreEngine.integratedDate})`);
