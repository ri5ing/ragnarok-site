#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const dryRun = process.argv.includes("--dry-run");
const root = path.resolve(import.meta.dirname, "..");

function cmp(a, b) {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

async function getLatestCore() {
  try {
    const res = await fetch("https://api.github.com/repos/anomalyco/opencode/releases/latest", {
      headers: { "User-Agent": "ragnarok-site-sync", Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(10000),
    });
    if (res.ok) {
      const data = await res.json();
      const ver = String(data.tag_name || "").trim().replace(/^v/i, "");
      if (!data.prerelease && !data.draft && /^\d+\.\d+\.\d+$/.test(ver)) {
        const ts = data.published_at || data.created_at || new Date().toISOString();
        return { version: ver, timestamp: ts, date: ts.slice(0, 10), source: "github-release" };
      }
    }
  } catch (err) {
    console.warn("GitHub API release lookup failed, falling back to git ls-remote:", err.message);
  }

  try {
    const ls = execFileSync("git", ["ls-remote", "--tags", "--refs", "https://github.com/anomalyco/opencode.git"], {
      encoding: "utf8",
    });
    const tags = ls
      .split(/\r?\n/)
      .map((l) => (l.split("refs/tags/")[1] || "").trim())
      .filter((t) => /^v\d+\.\d+\.\d+$/.test(t))
      .map((t) => t.slice(1))
      .sort(cmp);
    const latestTag = tags[tags.length - 1];
    if (latestTag) {
      const now = new Date().toISOString();
      return { version: latestTag, timestamp: now, date: now.slice(0, 10), source: "git-tag" };
    }
  } catch (err) {
    console.warn("git ls-remote lookup failed:", err.message);
  }
  return null;
}

const meta = JSON.parse(fs.readFileSync(path.join(root, "data", "versions.json"), "utf8"));
const current = String(meta.coreEngine?.version || "0.0.0");
const latest = await getLatestCore();
if (!latest) {
  console.log("Could not determine latest upstream Core Engine version; skipping.");
  process.exit(0);
}

console.log(`Current site Core Engine: v${current} | Latest upstream (${latest.source}): v${latest.version}`);
if (cmp(latest.version, current) > 0) {
  if (dryRun) {
    console.log(`[dry-run] Would update site Core Engine to v${latest.version} (${latest.date})`);
    process.exit(0);
  }
  execFileSync(
    "node",
    [
      path.join(root, "scripts", "update-version-metadata.mjs"),
      "--mode",
      "core-engine-sync",
      "--version",
      latest.version,
      "--date",
      latest.date,
      "--timestamp",
      latest.timestamp,
    ],
    { stdio: "inherit" }
  );
} else {
  console.log("Site Core Engine version is already up to date.");
}
