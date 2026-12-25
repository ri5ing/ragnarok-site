<p align="center">
  <img src="./assets/brand/ragnarok-logo.png" alt="RAGNAROK Official Logo" width="220" />
</p>

<h1 align="center">RAGNAROK</h1>

<p align="center">
  <strong>Official Public Website &amp; Verified Release Portal for RAGNAROK</strong>
</p>

<p align="center">
  <a href="https://ri5ing.github.io/ragnarok-site/">
    <img alt="Live Website" src="https://img.shields.io/badge/site-ri5ing.github.io%2Fragnarok--site-d90429?style=flat-square" />
  </a>
  <img alt="Default Theme" src="https://img.shields.io/badge/default%20theme-White%20Brutalist-ffffff?style=flat-square" />
  <img alt="Access" src="https://img.shields.io/badge/access-Private%20Authorized-d90429?style=flat-square" />
</p>

---

## Live Website

**Official URL:** https://ri5ing.github.io/ragnarok-site/

---

## About RAGNAROK & Website Purpose

**RAGNAROK** is an autonomous AI-powered Capture The Flag (CTF) CLI, TUI, and Web workspace built for authorized security competitions, lab environments, and defensive research, powered by the **RAGNAROK Core Engine**.

This repository hosts ONLY the public static website, safe release version metadata, and documentation. **No application source code, binaries, installers, private release URLs, or credentials are published here** — downloads require server-side GitHub authorization verifying collaborator access.

---

## Design & Features

- **Brutalist Intent Visual Identity:** Bold uppercase display typography, razor-sharp `0px` structural borders, intentional spacing, hard-offset interactive cards, and high-contrast legibility.
- **Unified Three-Theme System (Unicorn White Default):**
  - **Unicorn** *(Default first-visit theme)* — Crisp `#ffffff` canvas with jet-black typography, sharp borders, and crimson accents aligned across Website, TUI, and Web UI.
  - **Obsidian** — Pure OLED `#000000` dark black mode with zero blue-black tint, neutral graphite cards (`#0a0a0a` / `#141414`), and high-contrast red/orange accents.
  - **`ragnarok`** — Authentic RAGNAROK CLI & Web UI runtime palette (`#000000`, `#141414`, `#ef233c`, `#ff5500`).
  - Single navbar toggle (`UNICORN ↔ OBSIDIAN`), zero flash on load, and persistent `localStorage` state.
- **Private Distribution:** The public site hosts only thin platform bootstrap installers (`install.sh` for Kali Linux / Ubuntu / Linux first, then `install.ps1` for Windows) for authorized collaborators.
- **Interactive Code-Rendered Runtime Showcase & Lightbox:** Live-themed TUI, active CTF session, and Web UI showcase rendered directly in HTML/CSS so displayed version indicators stay synchronized automatically.
- **Eight Dedicated Sections:** `INFO`, `01 / INSTALL`, `02 / RUNTIME`, `03 / PLATFORMS`, `04 / AGENT`, `05 / THEMES`, `06 / FAQ`, and `DEVELOPER / RI5ING`.
- **Zero Commit History Exposure:** Static site never queries commits, PRs, internal logs, or private repository APIs.

---

## High-Level Version Synchronization

The website tracks **two independent verified version indicators** sourced from `data/versions.json`:

1. **RAGNAROK** — Updates only when a new RAGNAROK release passes build & publish verification.
2. **CORE ENGINE** — Updates independently when a new verified **RAGNAROK Core Engine** version has been integrated.

Automated GitHub Actions workflows validate version semantics, download URLs, HTML fallback consistency, and SEO assets before publishing to GitHub Pages. Failed builds never publish metadata updates.

---

## SEO & Web Standards

- Canonical URL, semantic HTML5, and structured `H1–H3` heading hierarchy
- Open Graph & Twitter/X card preview tags
- JSON-LD (`WebSite`, `SoftwareApplication`, and `Person` schemas)
- `sitemap.xml`, `robots.txt`, and `site.webmanifest` with official RAGNAROK icons
- Optimized WebP + PNG screenshot delivery with explicit dimensions to eliminate layout shift (CLS)

---

## Tech Stack

- Semantic **HTML5** (crawlable with zero client-side JS dependency)
- Custom **CSS3** design tokens & grid system
- Vanilla **ES6+ JavaScript** (theme persistence, OS detection, gallery/lightbox, version sync)
- **GitHub Actions** + **GitHub Pages** for automated validation, version sync, and deployment

---

## Project Structure

```text
ragnarok-site/
├── .github/workflows/
│   ├── deploy.yml                   # Automated validation & GitHub Pages deployment
│   └── sync-versions.yml            # Dual version metadata sync & publish workflow
├── assets/
│   ├── brand/                       # Official RAGNAROK logo, icons & banner
│   ├── css/styles.css               # Brutalist Intent & 4-theme stylesheet
│   ├── js/main.js                   # Interactive controls & static JSON loader
│   └── screenshots/                 # Verified WebP + PNG runtime screenshots
├── data/
│   └── versions.json                # Public verified dual-version release manifest
├── scripts/
│   ├── update-version-metadata.mjs  # Independent RAGNAROK & Core version updater
│   └── validate-site.mjs            # SEO, asset, schema & privacy validation checks
├── index.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
└── README.md
```

---

## Local Development, Validation & Deployment

### Preview Locally

```bash
# Serve locally with Python or Bun/Node static server
python3 -m http.server 8080
# Open http://localhost:8080
```

### Validate & Build Static Check

```bash
node scripts/validate-site.mjs
```

### Deploy via GitHub Pages

1. Push updates to the `main` branch.
2. GitHub Actions (`.github/workflows/deploy.yml`) automatically runs `scripts/validate-site.mjs`, packages the static bundle, and publishes to GitHub Pages.

---

## Distribution & Access

RAGNAROK is private, invitation-only software maintained by **RI5ING** for authorized collaborators. It is not open-source or publicly licensed.

---

## Developer

Built and maintained by **RI5ING**

- Portfolio: https://ri5ing.is-a.dev/
- GitHub: https://github.com/ri5ing
