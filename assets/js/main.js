(() => {
  const STORAGE_KEY = "ragnarok-theme";
  const THEME_META = {
    "ragnarok": { label: "RAGNAROK", badge: "CYBER CRIMSON", metaColor: "#030304" },
    "unicorn": { label: "UNICORN", badge: "DEFAULT WHITE", metaColor: "#ffffff" },
    "obsidian": { label: "OBSIDIAN", badge: "VIOLET VOID", metaColor: "#020106" },
  };

  function normalizeTheme(raw) {
    const val = (raw || "").trim().toLowerCase();
    if (val === "ragnarok") return "ragnarok";
    if (val === "obsidian" || val === "dark" || val === "ragnarok-dark") return "obsidian";
    return "unicorn";
  }

  function closeThemeMenu() {
    const toggle = document.getElementById("theme-toggle-btn");
    const menu = document.getElementById("nav-theme-menu");
    if (menu) menu.setAttribute("hidden", "");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function applyTheme(theme, persist = true) {
    const next = normalizeTheme(theme);
    document.documentElement.setAttribute("data-theme", next);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && THEME_META[next]) {
      metaTheme.setAttribute("content", THEME_META[next].metaColor);
    }

    const navLabel = document.getElementById("theme-toggle-label");
    const navSwatch = document.getElementById("nav-theme-swatch");
    if (navLabel) navLabel.textContent = THEME_META[next].label;
    if (navSwatch) navSwatch.setAttribute("data-swatch-theme", next);

    document.querySelectorAll("[data-theme-option]").forEach((opt) => {
      const id = opt.getAttribute("data-theme-option");
      const active = id === next;
      opt.setAttribute("aria-checked", String(active));
    });
    document.querySelectorAll("[data-active-label]").forEach((tag) => {
      const id = tag.getAttribute("data-active-label");
      if (id === next) tag.removeAttribute("hidden");
      else tag.setAttribute("hidden", "");
    });

    document.querySelectorAll("[data-theme-card]").forEach((card) => {
      const id = card.getAttribute("data-theme-card");
      card.setAttribute("data-theme-active", String(id === next));
    });
    document.querySelectorAll("[data-theme-status-badge]").forEach((badge) => {
      const id = badge.getAttribute("data-theme-status-badge");
      if (id === next) {
        badge.textContent = "CURRENTLY ACTIVE";
        badge.classList.add("badge-accent");
      } else {
        badge.textContent = THEME_META[id]?.badge || "";
        badge.classList.remove("badge-accent");
      }
    });

    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      const id = btn.getAttribute("data-theme-pick");
      const active = id === next;
      btn.setAttribute("aria-pressed", String(active));
      if (btn.closest("#themes")) {
        btn.classList.toggle("btn-primary", active);
        btn.classList.toggle("btn-secondary", !active);
        btn.textContent = active ? "Currently Active" : `Activate ${THEME_META[id]?.label || id}`;
      }
    });
  }

  // Initialize theme button states (initial attribute already set synchronously in <head>)
  const currentTheme = document.documentElement.getAttribute("data-theme") || "unicorn";
  applyTheme(currentTheme, false);

  const navToggleBtn = document.getElementById("theme-toggle-btn");
  const navThemeMenu = document.getElementById("nav-theme-menu");
  if (navToggleBtn && navThemeMenu) {
    navToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = navThemeMenu.hasAttribute("hidden");
      if (willOpen) {
        navThemeMenu.removeAttribute("hidden");
        navToggleBtn.setAttribute("aria-expanded", "true");
      } else {
        closeThemeMenu();
      }
    });

    document.querySelectorAll("[data-theme-option]").forEach((opt) => {
      opt.addEventListener("click", () => {
        const chosen = opt.getAttribute("data-theme-option");
        if (chosen) applyTheme(chosen, true);
        closeThemeMenu();
      });
    });

    document.addEventListener("click", (e) => {
      if (!navThemeMenu.hasAttribute("hidden") && !e.target.closest(".theme-switcher")) {
        closeThemeMenu();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeThemeMenu();
    });
  }

  document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-theme-pick");
      if (target) applyTheme(target, true);
    });
  });

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      applyTheme(e.newValue, false);
    }
  });

  const osMatchBtn = document.getElementById("theme-os-match");
  if (osMatchBtn) {
    osMatchBtn.addEventListener("click", () => {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyTheme(prefersDark ? "ragnarok" : "unicorn", true);
    });
  }

  // Mobile Drawer Navigation
  const menuBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1120 && drawer.classList.contains("open")) {
        drawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Active Section Indicator
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        }
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Copy Buttons
  document.querySelectorAll("[data-copy-btn]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-btn");
      const el = targetId ? document.getElementById(targetId) : null;
      const text = el ? el.textContent.trim() : "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "COPIED";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        // Fallback ignored
      }
    });
  });

  // ------------------------------------------------------------------------
  // 02 / RUNTIME — Code-Rendered Live Preview Tabs & Lightbox
  // ------------------------------------------------------------------------
  const SLIDES = [
    {
      title: "RAGNAROK TUI — Default Interface",
      caption: "Code-rendered terminal workspace showing Direct Challenge (/solve), CTF Platform (/ctf-init), and live RAGNAROK + Core Engine versions.",
    },
    {
      title: "Active CTF Session & Live Tool Telemetry",
      caption: "Interactive CTF Platform workflow with connected browser handoff and MCP / on-demand security platform readiness sidebar.",
    },
    {
      title: "Local Web Interface (127.0.0.1:31390)",
      caption: "Browser-based workspace preserving RAGNAROK agent controls, provider switching, and synchronized themes.",
    },
  ];

  let slideIdx = 0;
  const stageTitle = document.getElementById("stage-title");
  const stageCaption = document.getElementById("stage-caption");
  const stageCounter = document.getElementById("stage-counter");
  const lightbox = document.getElementById("runtime-lightbox");
  const lbBody = document.getElementById("lightbox-body");
  const lbCaption = document.getElementById("lightbox-caption");

  function syncLightboxSlide() {
    if (!lightbox || !lightbox.open || !lbBody || !lbCaption) return;
    const s = SLIDES[slideIdx];
    const activeMock = document.querySelector(`[data-mock-slide="${slideIdx}"]`);
    lbCaption.textContent = `${s.title} — ${s.caption}`;
    lbBody.innerHTML = "";
    if (activeMock) {
      const clone = activeMock.cloneNode(true);
      clone.hidden = false;
      clone.removeAttribute("role");
      clone.removeAttribute("tabindex");
      lbBody.appendChild(clone);
    }
  }

  function renderSlide(nextIdx) {
    slideIdx = (nextIdx + SLIDES.length) % SLIDES.length;
    const s = SLIDES[slideIdx];
    document.querySelectorAll("[data-mock-slide]").forEach((el) => {
      el.hidden = Number(el.getAttribute("data-mock-slide")) !== slideIdx;
    });
    if (stageTitle) stageTitle.textContent = s.title;
    if (stageCaption) stageCaption.textContent = s.caption;
    if (stageCounter) stageCounter.textContent = `${slideIdx + 1} / ${SLIDES.length}`;
    syncLightboxSlide();
    document.querySelectorAll("[data-slide-idx]").forEach((b) => {
      b.setAttribute("aria-selected", String(Number(b.getAttribute("data-slide-idx")) === slideIdx));
    });
  }

  document.getElementById("gallery-prev")?.addEventListener("click", () => renderSlide(slideIdx - 1));
  document.getElementById("gallery-next")?.addEventListener("click", () => renderSlide(slideIdx + 1));
  document.getElementById("lb-prev")?.addEventListener("click", () => renderSlide(slideIdx - 1));
  document.getElementById("lb-next")?.addEventListener("click", () => renderSlide(slideIdx + 1));

  document.querySelectorAll("[data-slide-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      renderSlide(Number(btn.getAttribute("data-slide-idx") || 0));
    });
  });

  function openLightbox() {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    lightbox.showModal();
    syncLightboxSlide();
  }

  document.querySelectorAll("[data-mock-slide]").forEach((el) => {
    el.addEventListener("click", openLightbox);
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openLightbox();
      }
    });
  });
  document.getElementById("gallery-zoom")?.addEventListener("click", openLightbox);
  document.getElementById("lb-close")?.addEventListener("click", () => lightbox?.close());

  document.addEventListener("keydown", (ev) => {
    if (lightbox?.open) {
      if (ev.key === "ArrowLeft") renderSlide(slideIdx - 1);
      if (ev.key === "ArrowRight") renderSlide(slideIdx + 1);
    }
  });

  // ------------------------------------------------------------------------
  // 03 / PLATFORMS + 04 / LIVE VERSION SYNC (via ./data/versions.json)
  // ------------------------------------------------------------------------
  let releaseMeta = {
    status: "verified",
    distribution: "github-authorized-only",
    ragnarok: { version: "0.1.10", tag: "v0.1.10", releaseDate: "2026-12-25", releaseTimestamp: "2026-12-25T21:35:55.000Z", status: "published" },
    coreEngine: { name: "RAGNAROK Core Engine", version: "2.6.7", integratedDate: "2026-12-22", integratedTimestamp: "2026-12-22T08:36:28.000Z", status: "verified" },
    downloads: {
      kali: {
        platform: "Kali Linux / Ubuntu / Other Linux (x64)",
        arch: "x64",
        packageType: "CLI Installer (install.sh)",
        fileName: "install.sh",
        sizeLabel: "Bun CLI Source",
      },
      windows: {
        platform: "Windows 10 / 11 (x64)",
        arch: "x64",
        packageType: "CLI Installer (install.ps1)",
        fileName: "install.ps1",
        sizeLabel: "Bun CLI Source",
      },
    },
  };

  function detectVisitorPlatform() {
    const uaDataPlat = navigator.userAgentData?.platform || "";
    const raw = `${uaDataPlat} ${navigator.platform || ""} ${navigator.userAgent || ""}`.toLowerCase();
    if (raw.includes("linux") || raw.includes("x11") || raw.includes("kali") || raw.includes("ubuntu")) return "kali";
    if (raw.includes("win")) return "windows";
    if (raw.includes("mac") || raw.includes("darwin") || raw.includes("iphone") || raw.includes("ipad") || raw.includes("android")) {
      return "unsupported";
    }
    return "kali";
  }

  let selectedPlatform = detectVisitorPlatform();

  function renderPlatformDownload() {
    const detectedLabel = document.getElementById("detected-os-badge");
    const dlName = document.getElementById("dl-platform-name");
    const dlVer = document.getElementById("dl-version");
    const dlArch = document.getElementById("dl-arch");
    const dlPkg = document.getElementById("dl-package");
    const dlDate = document.getElementById("dl-date");
    const dlSize = document.getElementById("dl-size");
    const dlBtn = document.getElementById("dl-primary-btn");
    const dlCmd = document.getElementById("dl-quick-cmd");
    const dlUninstallBox = document.getElementById("dl-uninstall-box");
    const dlUninstallLabel = document.getElementById("dl-uninstall-label");
    const dlUninstallCmd = document.getElementById("dl-uninstall-cmd");
    const dlFallbackNote = document.getElementById("dl-fallback-note");

    document.querySelectorAll("[data-platform-pick]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-platform-pick") === selectedPlatform));
    });

    const detected = detectVisitorPlatform();
    if (detectedLabel) {
      detectedLabel.textContent =
        detected === "kali"
          ? "DETECTED OS: KALI / LINUX (RECOMMENDED)"
          : detected === "windows"
            ? "DETECTED OS: WINDOWS (RECOMMENDED)"
            : "UNSUPPORTED CLIENT OS DETECTED";
    }

    if (selectedPlatform === "unsupported") {
      if (dlName) dlName.textContent = "Unsupported OS / Manual Selection Required";
      if (dlVer) dlVer.textContent = `v${releaseMeta.ragnarok.version}`;
      if (dlArch) dlArch.textContent = "x64 Only (Linux / Win)";
      if (dlPkg) dlPkg.textContent = "Private Repo (Authorized Only)";
      if (dlDate) dlDate.textContent = releaseMeta.ragnarok.releaseDate;
      if (dlSize) dlSize.textContent = "—";
      if (dlBtn) {
        dlBtn.textContent = "Select Kali / Linux or Windows Above";
        dlBtn.setAttribute("aria-disabled", "true");
        dlBtn.setAttribute("href", "#platforms");
        dlBtn.removeAttribute("download");
      }
      if (dlCmd) dlCmd.textContent = "# Authorized builds target Kali Linux / Ubuntu / Linux (x64) and Windows 10/11 (x64).";
      if (dlUninstallBox) dlUninstallBox.hidden = true;
      if (dlFallbackNote) dlFallbackNote.hidden = false;
      return;
    }

    if (dlFallbackNote) dlFallbackNote.hidden = true;
    if (dlUninstallBox) dlUninstallBox.hidden = false;
    const pkg = releaseMeta.downloads[selectedPlatform] || releaseMeta.downloads.kali;
    const isWin = selectedPlatform === "windows";
    if (dlName) dlName.textContent = pkg.platform;
    if (dlVer) dlVer.textContent = `v${releaseMeta.ragnarok.version}`;
    if (dlArch) dlArch.textContent = pkg.arch;
    if (dlPkg) dlPkg.textContent = "Private Repo (Authorized Only)";
    if (dlDate) dlDate.textContent = releaseMeta.ragnarok.releaseDate;
    if (dlSize) dlSize.textContent = pkg.sizeLabel || "Verified";

    if (dlBtn) {
      const scriptName = isWin ? "install.ps1" : "install.sh";
      dlBtn.textContent = `Download Installer (${scriptName})`;
      dlBtn.setAttribute("href", `./${scriptName}`);
      dlBtn.setAttribute("download", scriptName);
      dlBtn.removeAttribute("aria-disabled");
    }
    if (dlCmd) {
      dlCmd.textContent = isWin
        ? "irm https://ri5ing.github.io/ragnarok-site/install.ps1 | iex"
        : "curl -fsSL https://ri5ing.github.io/ragnarok-site/install.sh | bash";
    }
    if (dlUninstallLabel) {
      dlUninstallLabel.textContent = isWin ? "UNINSTALL / REMOVE (WINDOWS POWERSHELL)" : "UNINSTALL / REMOVE (KALI / LINUX)";
    }
    if (dlUninstallCmd) {
      dlUninstallCmd.textContent = isWin
        ? 'ragnarok uninstall; Remove-Item -Recurse -Force "$env:USERPROFILE\\.local\\bin\\ragnarok*","$env:USERPROFILE\\Ragnarok","$env:USERPROFILE\\.config\\ragnarok","$env:USERPROFILE\\.local\\share\\ragnarok","$env:USERPROFILE\\.cache\\ragnarok" -ErrorAction SilentlyContinue'
        : "ragnarok uninstall; rm -f ~/.local/bin/ragnarok && rm -rf ~/Ragnarok ~/.config/ragnarok ~/.local/share/ragnarok ~/.cache/ragnarok";
    }
  }

  document.querySelectorAll("[data-platform-pick]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPlatform = btn.getAttribute("data-platform-pick") || "windows";
      renderPlatformDownload();
    });
  });

  function formatIstTimestamp(isoOrDate) {
    const raw = String(isoOrDate || "").trim();
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00Z`) : new Date(raw);
    if (Number.isNaN(parsed.getTime())) return raw || "—";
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

  function renderVersionBadges(meta) {
    const ragEl = document.getElementById("ver-ragnarok");
    const ragMetaEl = document.getElementById("ver-ragnarok-meta");
    const coreEl = document.getElementById("ver-core");
    const coreMetaEl = document.getElementById("ver-core-meta");
    const statusEl = document.getElementById("ver-sync-status");

    if (ragEl) ragEl.textContent = `v${meta.ragnarok.version}`;
    if (ragMetaEl) ragMetaEl.textContent = formatIstTimestamp(meta.ragnarok.releaseTimestamp || meta.ragnarok.releaseDate);
    if (coreEl) coreEl.textContent = `v${meta.coreEngine.version}`;
    if (coreMetaEl) coreMetaEl.textContent = formatIstTimestamp(meta.coreEngine.integratedTimestamp || meta.coreEngine.integratedDate);
    if (statusEl) statusEl.textContent = `${(meta.status || "verified").toUpperCase()} RELEASE SYNC`;

    document.querySelectorAll("[data-live-rag-ver]").forEach((el) => {
      el.textContent = `v${meta.ragnarok.version}`;
    });
    document.querySelectorAll("[data-live-core-ver]").forEach((el) => {
      el.textContent = `v${meta.coreEngine.version}`;
    });
    syncLightboxSlide();
  }

  async function loadVerifiedVersions() {
    try {
      const res = await fetch(`./data/versions.json?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" });
      if (!res.ok) return;
      const parsed = await res.json();
      if (parsed?.ragnarok?.version && parsed?.coreEngine?.version && parsed?.downloads?.windows && parsed?.downloads?.kali) {
        releaseMeta = parsed;
        renderVersionBadges(releaseMeta);
        renderPlatformDownload();
      }
    } catch {
      // Static HTML fallback values remain active
    }
  }

  renderVersionBadges(releaseMeta);
  renderPlatformDownload();
  loadVerifiedVersions();

  // ------------------------------------------------------------------------
  // RED MATRIX RAIN BACKGROUND ANIMATION (Theme-aware: Unicorn & Obsidian)
  // ------------------------------------------------------------------------
  (function initRedMatrix() {
    const canvas = document.getElementById("red-matrix-bg");
    if (!canvas || typeof canvas.getContext !== "function") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pure Norse mythology runes (Elder & Younger Futhark — Unicode Runic U+16A0..U+16DF)
    const glyphs = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚼᚾᛁᛃᛅᛇᛈᛉᛊᛏᛒᛖᛗᛘᛚᛜᛞᛟ";
    const fontSize = 16;
    let width = 0;
    let height = 0;
    let drops = [];
    let lastDraw = 0;
    let lastTheme = document.documentElement.getAttribute("data-theme") || "unicorn";

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.max(1, Math.floor(width / fontSize));
      const rows = Math.max(10, Math.floor(height / fontSize));
      const next = new Array(cols);
      for (let i = 0; i < cols; i += 1) {
        next[i] = i < drops.length ? drops[i] : Math.floor(Math.random() * rows);
      }
      drops = next;
    }

    resize();
    window.addEventListener("resize", resize);

    function drawFrame() {
      const theme = normalizeTheme(document.documentElement.getAttribute("data-theme") || "unicorn");

      if (theme !== lastTheme) {
        ctx.fillStyle = theme === "ragnarok" ? "#030304" : theme === "obsidian" ? "#020106" : "#ffffff";
        ctx.fillRect(0, 0, width, height);
        lastTheme = theme;
        for (let s = 0; s < 14; s += 1) {
          stepRain(theme);
        }
        return;
      }
      stepRain(theme);
    }

    function stepRain(theme) {
      ctx.fillStyle =
        theme === "ragnarok"
          ? "rgba(3, 3, 4, 0.085)"
          : theme === "obsidian"
            ? "rgba(2, 1, 6, 0.085)"
            : "rgba(255, 255, 255, 0.14)";
      ctx.fillRect(0, 0, width, height);

      ctx.font = `700 ${fontSize}px "Noto Sans Runic", "Segoe UI Symbol", "Apple Symbols", "DejaVu Sans", sans-serif`;
      ctx.textAlign = "center";

      for (let i = 0; i < drops.length; i += 1) {
        const y = drops[i] * fontSize;
        if (y >= 0 && y < height + fontSize) {
          const ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          const isHead = Math.random() > 0.65;
          if (theme === "ragnarok") {
            ctx.fillStyle = isHead ? "#ff5500" : "#ef233c";
          } else if (theme === "obsidian") {
            ctx.fillStyle = isHead ? "#d8b4fe" : "#8b5cf6";
          } else {
            ctx.fillStyle = isHead ? "#d90429" : "rgba(217, 4, 41, 0.6)";
          }
          ctx.fillText(ch, i * fontSize + fontSize / 2, y);
        }

        if (y > height && Math.random() > 0.965) {
          drops[i] = 0;
        } else {
          drops[i] += 1;
        }
      }
    }

    // Pre-seed trails immediately so Rune Matrix is crisp on millisecond 0 (and when reduced motion is enabled)
    const initialTheme = normalizeTheme(document.documentElement.getAttribute("data-theme") || "unicorn");
    for (let s = 0; s < 18; s += 1) {
      stepRain(initialTheme);
    }

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    function loop(ts) {
      if (ts - lastDraw >= 45) {
        drawFrame();
        lastDraw = ts;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  // ---------------------------------------------------------------------------
  // Continuous Internet Connectivity & Live Speed Meter
  // ---------------------------------------------------------------------------
  (function initNetworkSpeedMeter() {
    const panel = document.getElementById("net-meter-panel");
    const statusPill = document.getElementById("net-status-pill");
    const statusText = document.getElementById("net-status-text");
    const speedValEl = document.getElementById("net-speed-value");
    const pingValEl = document.getElementById("net-ping-value");
    const peakValEl = document.getElementById("net-peak-value");
    const gaugeFillEl = document.getElementById("net-gauge-fill");
    const sparklineEl = document.getElementById("net-sparkline");
    const qualityEl = document.getElementById("net-quality-label");
    const linkMetaEl = document.getElementById("net-link-meta");
    const toggleBtn = document.getElementById("net-toggle-btn");
    const testBtn = document.getElementById("net-test-btn");

    if (!panel || !statusPill || !statusText || !speedValEl || !pingValEl || !peakValEl) return;

    const PING_INTERVAL_MS = 2500;
    const SPEED_INTERVAL_MS = 8000;
    const PROBE_TIMEOUT_MS = 6500;
    const MAX_HISTORY = 14;
    const PING_URL = "./data/versions.json";
    const SPEED_URL = "./assets/brand/ragnarok-share-card.jpg";

    let isLive = true;
    let isTesting = false;
    let peakMbps = 0;
    let lastSpeedMbps = null;
    let lastPingMs = null;
    let wasOffline = !navigator.onLine;
    let pingTimer = null;
    let speedTimer = null;
    let activeController = null;
    const history = new Array(MAX_HISTORY).fill(0);

    function formatMbps(mbps) {
      if (mbps === null || !Number.isFinite(mbps)) return "--.-";
      if (mbps >= 100) return mbps.toFixed(0);
      return mbps.toFixed(1);
    }

    function speedToPercent(mbps) {
      if (!mbps || mbps <= 0) return 0;
      const pct = (Math.log10(mbps + 1) / Math.log10(251)) * 100;
      return Math.max(4, Math.min(100, pct));
    }

    function getQualityLabel(online, paused, mbps) {
      if (paused && online) return "MONITOR PAUSED";
      if (!online) return "NO INTERNET";
      if (mbps === null) return "PROBING";
      if (mbps >= 50) return "ULTRA FAST";
      if (mbps >= 15) return "FAST LINK";
      if (mbps >= 3) return "STABLE";
      return "SLOW LINK";
    }

    function getConnectionMeta() {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!conn) return "HTTPS";
      const parts = [];
      if (conn.effectiveType) parts.push(String(conn.effectiveType).toUpperCase());
      if (typeof conn.downlink === "number" && conn.downlink > 0 && lastSpeedMbps === null) {
        parts.push(`~${conn.downlink}M`);
      }
      return parts.length > 0 ? parts.join(" ") : "HTTPS";
    }

    function renderSparkline(online) {
      if (!sparklineEl) return;
      const maxVal = Math.max(10, ...history);
      sparklineEl.innerHTML = history
        .map((val) => {
          const h = val <= 0 ? 3 : Math.max(4, Math.round((val / maxVal) * 22));
          const cls = val <= 0 && !online ? "net-spark-bar is-offline" : "net-spark-bar";
          return `<span class="${cls}" style="height:${h}px"></span>`;
        })
        .join("");
    }

    function setPillState(state, label) {
      statusPill.className = `net-pill net-pill-${state}`;
      statusText.textContent = label;
    }

    function renderOffline(reason) {
      lastSpeedMbps = 0;
      lastPingMs = null;
      wasOffline = true;
      setPillState("offline", "OFFLINE");
      speedValEl.textContent = "0.0";
      pingValEl.textContent = "--";
      if (gaugeFillEl) gaugeFillEl.style.width = "0%";
      if (qualityEl) qualityEl.textContent = reason || "NO INTERNET";
      if (linkMetaEl) linkMetaEl.textContent = "DISCONNECTED";
      history.push(0);
      if (history.length > MAX_HISTORY) history.shift();
      renderSparkline(false);
    }

    function renderOnline() {
      wasOffline = false;
      setPillState(isLive ? "online" : "paused", isLive ? "ONLINE" : "PAUSED");
      speedValEl.textContent = formatMbps(lastSpeedMbps);
      pingValEl.textContent = lastPingMs !== null ? String(Math.round(lastPingMs)) : "--";
      peakValEl.textContent = peakMbps > 0 ? formatMbps(peakMbps) : "--.-";
      if (gaugeFillEl) {
        gaugeFillEl.style.width = `${speedToPercent(lastSpeedMbps || 0).toFixed(1)}%`;
      }
      if (qualityEl) {
        qualityEl.textContent = getQualityLabel(true, !isLive, lastSpeedMbps);
      }
      if (linkMetaEl) {
        linkMetaEl.textContent = getConnectionMeta();
      }
      renderSparkline(true);
    }

    async function fetchWithTimeout(url) {
      if (activeController) activeController.abort();
      const controller = new AbortController();
      activeController = controller;
      const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
      try {
        return await fetch(url, {
          cache: "no-store",
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
        if (activeController === controller) activeController = null;
      }
    }

    async function runPingCheck() {
      if (!navigator.onLine) {
        renderOffline("OFFLINE");
        return false;
      }
      if (window.location.protocol === "file:") {
        lastPingMs = null;
        if (lastSpeedMbps === null) {
          const conn = navigator.connection;
          lastSpeedMbps = conn && typeof conn.downlink === "number" ? conn.downlink : null;
        }
        renderOnline();
        return true;
      }
      const sep = `?netping=${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2200);
      const t0 = performance.now();
      try {
        const res = await fetch(`${PING_URL}${sep}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await res.text();
        lastPingMs = Math.max(1, performance.now() - t0);
        if (wasOffline) {
          renderOnline();
          runSpeedProbe(true);
        } else {
          renderOnline();
        }
        return true;
      } catch (_) {
        renderOffline("UNREACHABLE");
        return false;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    async function runSpeedProbe(force) {
      if (!isLive && !force) return;
      if (isTesting) return;
      if (!navigator.onLine) {
        renderOffline("OFFLINE");
        return;
      }
      if (window.location.protocol === "file:") {
        renderOnline();
        return;
      }

      isTesting = true;
      if (force) setPillState("checking", "TESTING");
      if (testBtn) testBtn.disabled = true;

      const probeUrl = `${SPEED_URL}?netspeed=${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const t0 = performance.now();
      try {
        const res = await fetchWithTimeout(probeUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        const wallMs = performance.now() - t0;

        let wireMs = wallMs;
        try {
          const entries = performance.getEntriesByName(new URL(probeUrl, window.location.href).href);
          const entry = entries[entries.length - 1];
          if (entry && entry.responseEnd > entry.requestStart) {
            const rtMs = entry.responseEnd - entry.requestStart;
            if (rtMs >= 4) wireMs = rtMs;
          }
        } catch (_) {
          // Ignore ResourceTiming access limits
        }

        const durationSec = Math.max(wireMs, 6) / 1000;
        const bits = buf.byteLength * 8;
        const measuredMbps = bits / durationSec / 1e6;

        lastSpeedMbps =
          lastSpeedMbps && lastSpeedMbps > 0 && !force
            ? lastSpeedMbps * 0.35 + measuredMbps * 0.65
            : measuredMbps;
        if (lastSpeedMbps > peakMbps) peakMbps = lastSpeedMbps;

        history.push(Number(lastSpeedMbps.toFixed(2)));
        if (history.length > MAX_HISTORY) history.shift();

        renderOnline();
      } catch (err) {
        if (!err || err.name !== "AbortError") {
          renderOffline("TIMEOUT / OFFLINE");
        }
      } finally {
        isTesting = false;
        if (testBtn) testBtn.disabled = false;
      }
    }

    function scheduleLoops() {
      clearInterval(pingTimer);
      clearInterval(speedTimer);
      if (!isLive) return;
      pingTimer = setInterval(() => {
        if (document.visibilityState === "visible") runPingCheck();
      }, PING_INTERVAL_MS);
      speedTimer = setInterval(() => {
        if (document.visibilityState === "visible") runSpeedProbe(false);
      }, SPEED_INTERVAL_MS);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isLive = !isLive;
        toggleBtn.setAttribute("aria-pressed", String(isLive));
        toggleBtn.textContent = isLive ? "LIVE" : "PAUSED";
        if (isLive) {
          scheduleLoops();
          runPingCheck();
          runSpeedProbe(true);
        } else {
          clearInterval(pingTimer);
          clearInterval(speedTimer);
          if (activeController) activeController.abort();
          if (navigator.onLine) renderOnline();
        }
      });
    }

    if (testBtn) {
      testBtn.addEventListener("click", () => {
        runPingCheck();
        runSpeedProbe(true);
      });
    }

    window.addEventListener("online", () => {
      if (isLive) {
        runPingCheck();
        runSpeedProbe(true);
      }
    });
    window.addEventListener("offline", () => {
      renderOffline("OFFLINE");
    });

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && isLive) {
        runPingCheck();
      }
    });

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && typeof conn.addEventListener === "function") {
      conn.addEventListener("change", () => {
        if (isLive && navigator.onLine) runSpeedProbe(true);
      });
    }

    // Start immediately
    renderSparkline(navigator.onLine);
    if (navigator.onLine) {
      runPingCheck();
      runSpeedProbe(true);
    } else {
      renderOffline("OFFLINE");
    }
    scheduleLoops();
  })();
})();
