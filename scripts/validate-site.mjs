#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const versions = JSON.parse(fs.readFileSync(path.join(root, "data", "versions.json"), "utf8"));
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");

const errors = [];
const assert = (cond, msg) => {
  if (!cond) errors.push(msg);
};

// 1. Ensure NO binary archives or secrets exist in public repository
const bannedPublicBinaries = [
  "ragnarok-linux-x64.tar.gz",
  "ragnarok-windows-x64.zip",
  "SHA256SUMS.txt",
];
for (const file of bannedPublicBinaries) {
  if (fs.existsSync(path.join(root, file))) {
    errors.push(`Security violation: binary archive present in public repo: ${file}`);
  }
}

for (const reqFile of ["install.sh", "install.ps1"]) {
  if (!fs.existsSync(path.join(root, reqFile))) {
    errors.push(`Missing bootstrap installer: ${reqFile}`);
  }
}

const allPublicFiles = [
  "index.html",
  "README.md",
  "llms.txt",
  "llms-full.txt",
  "data/versions.json",
  "assets/js/main.js",
  "install.sh",
  "install.ps1",
  "scripts/update-version-metadata.mjs",
];
const secretPatterns = [
  /releases\/download\/v\d+\.\d+\.\d+/i,
  /ragnarok-linux-x64\.tar\.gz|ragnarok-windows-x64\.zip|ragnarok\.exe/i,
  /ChallengeSessionLock|McpLifecycleManager|ragnarok-scribe|ragnarok-reviewer|opencode-fork|upstream-sync\.ts/i,
  /gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];
for (const rel of allPublicFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing file: ${rel}`);
    continue;
  }
  const text = fs.readFileSync(full, "utf8");
  for (const pat of secretPatterns) {
    if (pat.test(text)) {
      errors.push(`Security/Privacy violation in ${rel}: matched forbidden pattern ${pat}`);
    }
  }
}

// 2. Versions & Metadata Schema Checks (zero public binary release URLs allowed)
assert(/^\d+\.\d+\.\d+$/.test(versions.ragnarok?.version || ""), "Invalid ragnarok.version in data/versions.json");
assert(/^\d+\.\d+\.\d+$/.test(versions.coreEngine?.version || ""), "Invalid coreEngine.version in data/versions.json");
assert(versions.distribution === "github-authorized-only", "versions.json distribution must be github-authorized-only");
assert(!versions.downloads?.windows?.url && !versions.downloads?.kali?.url, "versions.json must NEVER contain public release binary URLs");

// 2b. Verify every rendered version string across HTML, JS, and AI manifests stays synced
const mainJsText = fs.readFileSync(path.join(root, "assets", "js", "main.js"), "utf8");
const llmsText = fs.readFileSync(path.join(root, "llms.txt"), "utf8");
const llmsFullText = fs.readFileSync(path.join(root, "llms-full.txt"), "utf8");
assert(html.includes(`id="ver-ragnarok" class="version-value">v${versions.ragnarok.version}<`), "HTML #ver-ragnarok out of sync with versions.json");
assert(html.includes(`id="ver-core" class="version-value core">v${versions.coreEngine.version}<`), "HTML #ver-core out of sync with versions.json");
assert(html.includes(`id="dl-version" class="mono">v${versions.ragnarok.version}<`), "HTML #dl-version out of sync with versions.json");
assert(html.includes(`"softwareVersion": "${versions.ragnarok.version}"`), "Schema softwareVersion out of sync with versions.json");
assert(mainJsText.includes(`version: "${versions.ragnarok.version}"`), "main.js fallback ragnarok version out of sync");
assert(mainJsText.includes(`version: "${versions.coreEngine.version}"`), "main.js fallback coreEngine version out of sync");
assert(llmsText.includes(`v${versions.ragnarok.version}`) && llmsText.includes(`v${versions.coreEngine.version}`), "llms.txt versions out of sync");
assert(llmsFullText.includes(`v${versions.ragnarok.version}`) && llmsFullText.includes(`v${versions.coreEngine.version}`), "llms-full.txt versions out of sync");

// 3. Required Sections, Themes, SEO & Links
for (const id of ["info", "install", "runtime", "platforms", "agent", "themes", "faq", "developer"]) {
  assert(html.includes(`id="${id}"`), `Missing section #${id}`);
}
for (const removedPhrase of ["MIT License", "MIT OPEN SOURCE", "LICENSE    : MIT", "DEVELOPER CARD", "Protected Download", "Source code and release binaries remain strictly inside"]) {
  assert(!html.includes(removedPhrase), `Removed phrase still present in index.html: ${removedPhrase}`);
}
assert(html.includes('<html lang="en" data-theme="unicorn">'), "Default theme on <html> must be unicorn");
assert(html.includes('id="theme-toggle-btn"') && html.includes('id="nav-theme-menu"'), "Missing navbar 3-theme selector");
for (const tid of ["ragnarok", "unicorn", "obsidian"]) {
  assert(html.includes(`data-theme-card="${tid}"`), `Missing theme preview card: ${tid}`);
  assert(html.includes(`data-mini-theme="${tid}"`), `Missing miniature UI preview: ${tid}`);
}
assert(html.includes('id="tui-hero-logo"'), "Missing TUI pixel SVG logo in Hero");
for (const netId of ["net-meter-panel", "net-status-pill", "net-speed-value", "net-ping-value"]) {
  assert(html.includes(`id="${netId}"`), `Missing internet speed meter element #${netId}`);
}
assert(html.includes('<link rel="canonical" href="https://ri5ing.github.io/ragnarok-site/"'), "Missing or wrong canonical link");
assert(html.includes('<meta name="description"'), "Missing meta description");
assert(html.includes('property="og:title"') && html.includes('name="twitter:card"'), "Missing social preview metadata");
assert(html.includes('https://ri5ing.github.io/ragnarok-site/assets/brand/ragnarok-share-card.jpg'), "Missing 1376x768 ragnarok-share-card.jpg social preview URL");
assert(fs.existsSync(path.join(root, "assets", "brand", "ragnarok-share-card.jpg")), "Missing assets/brand/ragnarok-share-card.jpg");
assert(fs.existsSync(path.join(root, "assets", "brand", "ragnarok-logo.png")), "Missing assets/brand/ragnarok-logo.png");
assert(fs.existsSync(path.join(root, "favicon.ico")), "Missing favicon.ico");
assert(!fs.existsSync(path.join(root, "assets", "brand", "ragnarok-logo.svg")), "Old ragnarok-logo.svg must be removed");
assert(!fs.existsSync(path.join(root, "assets", "brand", "ragnarok-banner.svg")), "Old ragnarok-banner.svg must be removed");
assert(html.includes('application/ld+json') && html.includes('"@type": "FAQPage"'), "Missing expanded JSON-LD / FAQPage structured data");
assert(sitemap.includes("https://ri5ing.github.io/ragnarok-site/") && sitemap.includes("llms.txt"), "Sitemap missing site or llms.txt URL");
assert(robots.includes("Sitemap: https://ri5ing.github.io/ragnarok-site/sitemap.xml") && robots.includes("WhatsApp") && robots.includes("OAI-SearchBot"), "robots.txt missing Sitemap or crawler rules");

// 4. Local Asset References Exist
const attrMatches = html.matchAll(/(?:src|href|srcset)="(\.[^"]+)"/g);
for (const m of attrMatches) {
  const target = m[1].split("?")[0];
  if (!fs.existsSync(path.join(root, target))) {
    errors.push(`Broken relative asset link in index.html: ${target}`);
  }
}

// 5. All visible img tags have alt text
const imgs = [...html.matchAll(/<img\b[^>]*>/g)];
for (const tag of imgs) {
  if (!/\balt="[^"]+"/.test(tag[0])) {
    errors.push(`Image missing non-empty alt attribute: ${tag[0]}`);
  }
}

if (errors.length > 0) {
  console.error("SITE VALIDATION FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`Site validation PASSED: RAGNAROK v${versions.ragnarok.version} | Core Engine v${versions.coreEngine.version} | distribution=${versions.distribution} | 0 broken assets | 0 public binaries | 0 leaks.`);
