/* tasecode Website — Core Interaction, Search & Docs Engine
 * Zero external dependencies. Strict CSP compatible. Safe DOM rendering only.
 */
(function () {
  "use strict";

  if (
    (window.location.protocol === "http:" || window.location.protocol === "https:") &&
    window.location.pathname === "/index.html"
  ) {
    window.history.replaceState(null, "", "/" + window.location.search + window.location.hash);
  }

  var DOCS = window.TASE_DOCS || [];

  /* ---------- Utilities ---------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else node.setAttribute(k, String(v));
      });
    }
    if (children) {
      children.forEach(function (child) {
        if (child === null || child === undefined) return;
        if (typeof child === "string") node.appendChild(document.createTextNode(child));
        else node.appendChild(child);
      });
    }
    return node;
  }

  /* Safe inline formatter: parses `code` and **bold** into DOM nodes without innerHTML. */
  function appendRichText(parent, text) {
    var pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
    var last = 0;
    var match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > last) {
        parent.appendChild(document.createTextNode(text.slice(last, match.index)));
      }
      var token = match[0];
      if (token.charAt(0) === "`") {
        parent.appendChild(el("code", { text: token.slice(1, -1) }));
      } else {
        parent.appendChild(el("strong", { text: token.slice(2, -2) }));
      }
      last = pattern.lastIndex;
    }
    if (last < text.length) {
      parent.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  /* Safe highlight formatter for search snippets */
  function appendHighlighted(parent, text, terms) {
    if (!terms || !terms.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    var escaped = terms
      .filter(Boolean)
      .map(function (t) {
        return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      });
    if (!escaped.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    var re = new RegExp("(" + escaped.join("|") + ")", "gi");
    var parts = text.split(re);
    parts.forEach(function (part) {
      if (!part) return;
      var matched = terms.some(function (t) {
        return t.toLowerCase() === part.toLowerCase();
      });
      if (matched) {
        parent.appendChild(el("mark", { text: part }));
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = null;
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) {
      toastEl = el("div", { class: "toast", role: "status", "aria-live": "polite" });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-open");
    }, 1800);
  }

  function copyText(text, triggerBtn, label) {
    function done() {
      if (triggerBtn) {
        var orig = triggerBtn.getAttribute("data-orig-label") || triggerBtn.textContent;
        triggerBtn.setAttribute("data-orig-label", orig);
        triggerBtn.textContent = "Copied";
        triggerBtn.classList.add("is-copied");
        setTimeout(function () {
          triggerBtn.textContent = orig;
          triggerBtn.classList.remove("is-copied");
        }, 1400);
      }
      showToast(label || "Copied to clipboard");
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.className = "sr-only";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (_) {}
      document.body.removeChild(ta);
      done();
    }
  }

  /* ---------- Theme Toggle ---------- */
  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function setTheme(next) {
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("tase-theme", next);
    } catch (_) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", next === "light" ? "#f8f7f4" : "#0a0a0b");
    }
    updateThemeButtons(next);
  }

  function updateThemeButtons(theme) {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var isLight = theme === "light";
      btn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
      btn.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
      var sun = btn.querySelector(".icon-sun");
      var moon = btn.querySelector(".icon-moon");
      if (sun) sun.classList.toggle("is-hidden", isLight);
      if (moon) moon.classList.toggle("is-hidden", !isLight);
    });
  }

  function initTheme() {
    var current = getTheme();
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", current === "light" ? "#f8f7f4" : "#0a0a0b");
    }
    updateThemeButtons(current);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(getTheme() === "dark" ? "light" : "dark");
      });
    });
  }

  /* ---------- Mobile Nav ---------- */
  function initMobileNav() {
    var btn = document.querySelector("[data-mobile-menu]");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;

    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Generic Copy Buttons ---------- */
  function initStaticCopyButtons() {
    document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-copy-target");
        var target = document.getElementById(id);
        if (target) copyText(target.textContent.trim(), btn, "Copied command");
      });
    });
  }

  /* ---------- Tabs (Workflow Chapter, Subviews, Install Platforms) ---------- */
  function initTabGroups() {
    document.querySelectorAll("[data-tab-group]").forEach(function (group) {
      var name = group.getAttribute("data-tab-group");
      var tabs = group.querySelectorAll("[data-tab]");
      var panels = document.querySelectorAll('[data-tab-panel="' + name + '"]');

      function activate(key) {
        tabs.forEach(function (t) {
          var active = t.getAttribute("data-tab") === key;
          t.setAttribute("aria-selected", String(active));
          t.classList.toggle("is-active", active);
        });
        panels.forEach(function (p) {
          p.classList.toggle("is-active", p.getAttribute("data-panel-key") === key);
        });
      }

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          activate(tab.getAttribute("data-tab"));
        });
      });
    });

    /* Interactive preview buttons inside desktop mockup */
    document.querySelectorAll("[data-demo-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var action = btn.getAttribute("data-demo-action");
        if (action === "accept") {
          showToast("Checkpoint #6 accepted (preview)");
        } else {
          showToast("Action cancelled (preview)");
        }
      });
    });

    document.querySelectorAll("[data-demo-approve]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var orig = btn.getAttribute("data-orig-label") || btn.textContent;
        btn.setAttribute("data-orig-label", orig);
        var approved = btn.textContent === "Approved";
        btn.textContent = approved ? orig : "Approved";
        showToast(approved ? "Approval reset (preview)" : "Approved (preview)");
      });
    });
  }

  /* ---------- Interactive Voyage Stage Switcher ---------- */
  function initVoyageDemo() {
    var root = document.querySelector("[data-voyage-demo]");
    if (!root) return;

    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-voyage-stage]"));
    var stageBox = root.closest(".vf-stage");
    if (!stageBox || !tabs.length) return;

    var captainText = stageBox.querySelector("[data-voyage-captain-text]");
    var captainDot = stageBox.querySelector("[data-voyage-captain-dot]");
    var lanes = stageBox.querySelectorAll("[data-voyage-lane]");

    var ORDER = ["plan", "build", "verify", "ship"];
    var STAGES = {
      plan: {
        captain: "Captain · Plan approved · budget cap $4.00",
        dot: "dot dot-live",
        lanes: [
          { id: "wt-spec", desc: "Scope auth + retry milestones", status: "approved", cls: "status-label is-live" },
          { id: "wt-plan", desc: "Split 2 parallel git worktrees", status: "staged", cls: "status-label is-active" }
        ]
      },
      build: {
        captain: "Captain · Stage 2 running · 2 worktrees active",
        dot: "dot dot-live",
        lanes: [
          { id: "wt-auth", desc: "OAuth refresh token rotation", status: "verified", cls: "status-label is-live" },
          { id: "wt-tests", desc: "Retry jitter & timeout tests", status: "building", cls: "status-label is-active" }
        ]
      },
      verify: {
        captain: "Captain · Auditor + Security gate running",
        dot: "dot dot-live",
        lanes: [
          { id: "wt-audit", desc: "Unit + integration checks (48/48)", status: "passed", cls: "status-label is-live" },
          { id: "wt-sec", desc: "Diff review & secret-leak scan", status: "auditing", cls: "status-label is-active" }
        ]
      },
      ship: {
        captain: "Captain · Checkpoint sealed · ready to merge",
        dot: "dot dot-live",
        lanes: [
          { id: "wt-auth", desc: "Fast-forwarded to main · +142 -18", status: "merged", cls: "status-label is-live" },
          { id: "wt-tests", desc: "Worktrees pruned · PR ready", status: "shipped", cls: "status-label is-live" }
        ]
      }
    };

    function activateStage(stage) {
      var data = STAGES[stage];
      if (!data) return;
      var activeIdx = ORDER.indexOf(stage);
      tabs.forEach(function (tab) {
        var name = tab.getAttribute("data-voyage-stage");
        var idx = ORDER.indexOf(name);
        var isActive = name === stage;
        var isDone = idx !== -1 && idx < activeIdx;
        tab.classList.toggle("is-active", isActive);
        tab.classList.toggle("is-done", isDone);
        tab.setAttribute("aria-selected", String(isActive));
        var badge = tab.querySelector(".vf-pipe-badge");
        if (badge) {
          if (isDone) {
            badge.className = "vf-pipe-badge text-live";
            badge.textContent = "\u2713";
          } else if (isActive) {
            badge.className = "vf-pipe-badge dot dot-live";
            badge.textContent = "";
          } else {
            badge.className = "vf-pipe-badge";
            badge.textContent = "";
          }
        }
      });

      if (captainText) captainText.textContent = data.captain;
      if (captainDot) captainDot.className = data.dot;

      lanes.forEach(function (lane, i) {
        var row = data.lanes[i];
        if (!row) return;
        var idEl = lane.querySelector("[data-lane-id]");
        var descEl = lane.querySelector("[data-lane-desc]");
        var statusEl = lane.querySelector("[data-lane-status]");
        if (idEl) idEl.textContent = row.id;
        if (descEl) descEl.textContent = row.desc;
        if (statusEl) {
          statusEl.textContent = row.status;
          statusEl.className = row.cls;
        }
      });
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateStage(tab.getAttribute("data-voyage-stage"));
      });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") {
          e.preventDefault();
          var nextIdx = idx;
          if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
          else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") nextIdx = 0;
          else if (e.key === "End") nextIdx = tabs.length - 1;
          var nextTab = tabs[nextIdx];
          activateStage(nextTab.getAttribute("data-voyage-stage"));
          nextTab.focus();
        }
      });
    });
  }

  /* ---------- Hero Desktop Workbench Stage ---------- */
  function initHeroStage() {
    var switcher = document.querySelector("[data-hero-stage]");
    if (!switcher) return;

    var tabs = switcher.querySelectorAll("[data-stage-mode]");
    var deskPanels = document.querySelectorAll('[data-stage-panel="desktop"]');
    var sideJumps = document.querySelectorAll("[data-stage-jump]");
    var heroTicks = document.querySelectorAll("[data-hero-tick]");
    var deskEl = document.querySelector("[data-scroll-desktop]");
    var desktopTrack = document.querySelector("[data-desktop-track]");
    var desktopSticky = document.querySelector("[data-desktop-sticky]");
    var deskTitle = document.getElementById("hero-desk-title");
    var deskChip = document.getElementById("hero-desk-chip");
    var deskBadge = document.getElementById("hero-desk-badge");
    var deskMode = document.getElementById("hero-desk-composer-mode");
    var deskPlaceholder = document.getElementById("hero-desk-placeholder");
    var sideSolo = document.getElementById("hero-side-solo");
    var sideCrew = document.getElementById("hero-side-crew");
    var caption = document.getElementById("hero-stage-caption");

    var STAGES = ["workspace", "voyages", "models"];
    var activeStage = "workspace";
    var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

    function isReducedMotion() {
      return Boolean(reducedQuery && reducedQuery.matches);
    }

    function isDesktopStageSticky() {
      return Boolean(desktopTrack && desktopSticky && !isReducedMotion());
    }

    function getHeaderHeight() {
      var val = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
      return isNaN(val) ? 60 : val;
    }

    var STAGE_META = {
      workspace: {
        caption: "Expanded tool calls, inline diffs, and per-turn checkpoints with one-click Review and Accept."
      },
      voyages: {
        caption: "Multi-stage Voyages with a live Crew map, parallel worktrees, and per-stage cost tracking."
      },
      models: {
        caption: "Switch between Single and Binary mode, choose any connected provider, and set reasoning effort."
      }
    };

    function activateStage(mode, dir) {
      if (STAGES.indexOf(mode) === -1) mode = "workspace";
      activeStage = mode;
      var meta = STAGE_META[mode] || STAGE_META.workspace;
      tabs.forEach(function (tab) {
        var active = tab.getAttribute("data-stage-mode") === mode;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      deskPanels.forEach(function (panel) {
        var active = panel.getAttribute("data-stage-key") === mode;
        panel.classList.remove("is-slide-next", "is-slide-prev");
        panel.classList.toggle("is-active", active);
        if (active && dir) {
          void panel.offsetWidth;
          panel.classList.add(dir > 0 ? "is-slide-next" : "is-slide-prev");
        }
      });
      sideJumps.forEach(function (row) {
        var active = row.getAttribute("data-stage-jump") === mode;
        row.classList.toggle("is-active", active);
      });
      heroTicks.forEach(function (tick) {
        tick.classList.toggle("is-active", tick.getAttribute("data-hero-tick") === mode);
      });
      if (caption) caption.textContent = meta.caption;

      /* Keep active tab centered horizontally inside narrow overflow bar without jumping vertically */
      var activeTab = switcher.querySelector('[data-stage-mode="' + mode + '"]');
      if (activeTab && switcher.scrollWidth > switcher.clientWidth) {
        var targetLeft = activeTab.offsetLeft - (switcher.clientWidth - activeTab.offsetWidth) / 2;
        switcher.scrollTo({ left: Math.max(0, targetLeft), behavior: isReducedMotion() ? "auto" : "smooth" });
      }
    }

    function setStaticRails() {
      tabs.forEach(function (tab) {
        var isAct = tab.getAttribute("data-stage-mode") === activeStage;
        tab.style.setProperty("--stage-progress", isAct ? "1" : "0");
      });
    }

    function updateRails(p) {
      if (!tabs.length) return;
      var seg = 1 / STAGES.length;
      var activeIdx = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
      if (STAGES[activeIdx] !== activeStage) {
        var prevIdx = STAGES.indexOf(activeStage);
        activateStage(STAGES[activeIdx], activeIdx - prevIdx);
      }
      tabs.forEach(function (tab, idx) {
        var fill = 0;
        if (idx === activeIdx) {
          var segStart = idx * seg;
          fill = clamp((p - segStart) / seg, 0.24, 1);
        }
        tab.style.setProperty("--stage-progress", fill.toFixed(3));
      });
    }

    function scrollToStage(index) {
      var clampedIdx = clamp(index, 0, STAGES.length - 1);
      var prevIdx = STAGES.indexOf(activeStage);
      if (!isDesktopStageSticky()) {
        activateStage(STAGES[clampedIdx], clampedIdx - prevIdx);
        setStaticRails();
        return;
      }
      var trackTop = window.scrollY + desktopTrack.getBoundingClientRect().top;
      var stickyRange = Math.max(1, desktopTrack.offsetHeight - desktopSticky.offsetHeight);
      var pStop = clampedIdx / (STAGES.length - 1);
      var targetY = Math.max(0, Math.round(trackTop - (getHeaderHeight() + 20) + pStop * stickyRange));
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }

    function stepStage(delta) {
      var curIdx = STAGES.indexOf(activeStage);
      if (curIdx === -1) curIdx = 0;
      if (isDesktopStageSticky()) {
        scrollToStage(clamp(curIdx + delta, 0, STAGES.length - 1));
      } else {
        var nextIdx = (curIdx + delta + STAGES.length) % STAGES.length;
        activateStage(STAGES[nextIdx], delta);
        setStaticRails();
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var idx = parseInt(tab.getAttribute("data-stage-index"), 10);
        if (!isNaN(idx)) scrollToStage(idx);
        else {
          var nextMode = tab.getAttribute("data-stage-mode");
          scrollToStage(STAGES.indexOf(nextMode));
        }
      });
    });

    sideJumps.forEach(function (row) {
      row.addEventListener("click", function () {
        var nextMode = row.getAttribute("data-stage-jump");
        scrollToStage(STAGES.indexOf(nextMode));
      });
    });

    heroTicks.forEach(function (tick) {
      tick.addEventListener("click", function () {
        var nextMode = tick.getAttribute("data-hero-tick");
        scrollToStage(STAGES.indexOf(nextMode));
      });
    });

    /* Horizontal touch swipe + trackpad wheel swipe on Desktop workbench */
    if (deskEl) {
      var touchStartX = 0;
      var touchStartY = 0;
      deskEl.addEventListener(
        "touchstart",
        function (e) {
          if (!e.touches || e.touches.length !== 1) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      deskEl.addEventListener(
        "touchend",
        function (e) {
          if (!e.changedTouches || e.changedTouches.length !== 1) return;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          stepStage(dx < 0 ? 1 : -1);
        },
        { passive: true }
      );

      var lastWheelAt = 0;
      deskEl.addEventListener(
        "wheel",
        function (e) {
          if (Math.abs(e.deltaX) < 28 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.35) return;
          e.preventDefault();
          var now = Date.now();
          if (now - lastWheelAt < 420) return;
          lastWheelAt = now;
          stepStage(e.deltaX > 0 ? 1 : -1);
        },
        { passive: false }
      );
    }

    switcher.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepStage(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepStage(-1);
      }
    });

    setStaticRails();

    return {
      updateRails: updateRails,
      setStaticRails: setStaticRails
    };
  }

  /* ---------- Scroll-Driven 3D Choreography & Mobile Companion ---------- */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    var x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  }

  function initScrollChoreography(heroStage) {
    var deskEl = document.querySelector("[data-scroll-desktop]");
    var desktopTrack = document.querySelector("[data-desktop-track]");
    var desktopSticky = document.querySelector("[data-desktop-sticky]");
    var mobileTrack = document.querySelector("[data-mobile-track]");
    var mobileSticky = document.querySelector("[data-mobile-sticky]");
    var phoneEl = document.querySelector("[data-scroll-phone]");
    var mobileSwitcher = document.querySelector("[data-mobile-showcase]");
    var staggerGrid = document.querySelector("[data-stagger-grid]");
    var tiltCards = document.querySelectorAll("[data-tilt-card]");

    if (!deskEl && !mobileTrack && !staggerGrid) return;

    var BEATS = ["projects", "drawer", "chat", "comms"];
    var MOBILE_DESC = {
      projects: "Browse host folders, create or clone projects, and track Solo & Voyage state.",
      drawer: "Drawer for Projects, Tasks, Bots, Files, Schedules, Comms, live PTY, and PR review.",
      chat: "Full-screen chat with 3-line recaps, unified composer, and compact voice recorder.",
      comms: "Direct & peer channels with compressed media, voice notes, and CPace pairing."
    };

    var PHONE_KEYFRAMES = [
      { p: 0.0, ry: -14, rx: 5, rz: -1.0, ty: 6, scale: 1.0, sheen: 20, sheenO: 0.1, shadowX: 22, shadowBlur: 78 },
      { p: 1 / 3, ry: 12, rx: 3, rz: 0.8, ty: 0, scale: 1.0, sheen: 68, sheenO: 0.09, shadowX: -18, shadowBlur: 72 },
      { p: 2 / 3, ry: -7, rx: 6, rz: -0.5, ty: -2, scale: 1.035, sheen: 36, sheenO: 0.11, shadowX: 12, shadowBlur: 84 },
      { p: 1.0, ry: 0, rx: 0, rz: 0.0, ty: 0, scale: 1.0, sheen: 54, sheenO: 0.06, shadowX: 0, shadowBlur: 68 }
    ];

    var rows = mobileSwitcher ? mobileSwitcher.querySelectorAll("[data-mobile-mode]") : [];
    var compactSwitcher = document.querySelector("[data-mobile-compact]");
    var compactTabs = document.querySelectorAll("[data-mobile-pill]");
    var panels = document.querySelectorAll("[data-mobile-panel]");
    var swipeTicks = document.querySelectorAll("[data-swipe-tick]");
    var compactDesc = document.getElementById("mobile-compact-desc");
    var activeMobileMode = "projects";

    function activateMobile(mode, dir) {
      if (BEATS.indexOf(mode) === -1) mode = "projects";
      activeMobileMode = mode;
      rows.forEach(function (row) {
        var active = row.getAttribute("data-mobile-mode") === mode;
        row.classList.toggle("is-active", active);
        row.setAttribute("aria-selected", String(active));
      });
      compactTabs.forEach(function (tab) {
        var active = tab.getAttribute("data-mobile-pill") === mode;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      panels.forEach(function (panel) {
        var active = panel.getAttribute("data-mobile-panel") === mode;
        panel.classList.remove("is-slide-next", "is-slide-prev");
        panel.classList.toggle("is-active", active);
        if (active && dir) {
          void panel.offsetWidth;
          panel.classList.add(dir > 0 ? "is-slide-next" : "is-slide-prev");
        }
      });
      swipeTicks.forEach(function (tick) {
        tick.classList.toggle("is-active", tick.getAttribute("data-swipe-tick") === mode);
      });
      if (compactDesc && MOBILE_DESC[mode]) {
        compactDesc.textContent = MOBILE_DESC[mode];
      }
      if (compactSwitcher && compactSwitcher.scrollWidth > compactSwitcher.clientWidth) {
        var activeCompact = compactSwitcher.querySelector('[data-mobile-pill="' + mode + '"]');
        if (activeCompact) {
          var targetLeft = activeCompact.offsetLeft - (compactSwitcher.clientWidth - activeCompact.offsetWidth) / 2;
          compactSwitcher.scrollTo({ left: Math.max(0, targetLeft), behavior: isReducedMotion() ? "auto" : "smooth" });
        }
      }
    }

    var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var finePointerQuery = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : null;

    function isReducedMotion() {
      return Boolean(reducedQuery && reducedQuery.matches);
    }

    function isDesktopStickyMode() {
      return window.innerWidth >= 900;
    }

    function isMobileStageSticky() {
      return Boolean(mobileTrack && mobileSticky && !isReducedMotion());
    }

    function getHeaderHeight() {
      var val = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
      return isNaN(val) ? 60 : val;
    }

    function getMobileStickyTop() {
      return isDesktopStickyMode() ? getHeaderHeight() : getHeaderHeight() + 12;
    }

    function scrollToBeat(index) {
      var clampedIdx = clamp(index, 0, BEATS.length - 1);
      var prevIdx = BEATS.indexOf(activeMobileMode);
      if (!isMobileStageSticky()) {
        activateMobile(BEATS[clampedIdx], clampedIdx - prevIdx);
        return;
      }
      var trackTop = window.scrollY + mobileTrack.getBoundingClientRect().top;
      var stickyRange = Math.max(1, mobileTrack.offsetHeight - mobileSticky.offsetHeight);
      var pStop = clampedIdx / (BEATS.length - 1);
      var targetY = Math.max(0, Math.round(trackTop - getMobileStickyTop() + pStop * stickyRange));
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }

    rows.forEach(function (row) {
      row.addEventListener("click", function () {
        var idx = parseInt(row.getAttribute("data-beat-index"), 10);
        if (!isNaN(idx)) scrollToBeat(idx);
        else scrollToBeat(BEATS.indexOf(row.getAttribute("data-mobile-mode")));
      });
    });

    compactTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var idx = parseInt(tab.getAttribute("data-beat-index"), 10);
        if (!isNaN(idx)) scrollToBeat(idx);
        else scrollToBeat(BEATS.indexOf(tab.getAttribute("data-mobile-pill")));
      });
    });

    swipeTicks.forEach(function (tick) {
      tick.addEventListener("click", function () {
        scrollToBeat(BEATS.indexOf(tick.getAttribute("data-swipe-tick")));
      });
    });

    /* Touch swipe left/right on phone synced with sticky scroll track */
    if (phoneEl) {
      var touchStartX = 0;
      var touchStartY = 0;
      phoneEl.addEventListener(
        "touchstart",
        function (e) {
          if (!e.touches || e.touches.length !== 1) return;
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        },
        { passive: true }
      );
      phoneEl.addEventListener(
        "touchend",
        function (e) {
          if (!e.changedTouches || e.changedTouches.length !== 1) return;
          var dx = e.changedTouches[0].clientX - touchStartX;
          var dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          var curIdx = BEATS.indexOf(activeMobileMode);
          if (curIdx === -1) curIdx = 0;
          var delta = dx < 0 ? 1 : -1;
          if (isMobileStageSticky()) {
            scrollToBeat(clamp(curIdx + delta, 0, BEATS.length - 1));
          } else {
            var nextIdx = (curIdx + delta + BEATS.length) % BEATS.length;
            activateMobile(BEATS[nextIdx], delta);
          }
        },
        { passive: true }
      );
    }

    function samplePhoneKeyframes(p) {
      var clamped = clamp(p, 0, 1);
      for (var i = 0; i < PHONE_KEYFRAMES.length - 1; i++) {
        var a = PHONE_KEYFRAMES[i];
        var b = PHONE_KEYFRAMES[i + 1];
        if (clamped >= a.p && clamped <= b.p) {
          var local = (clamped - a.p) / (b.p - a.p);
          var e = smoothstep(local);
          return {
            ry: mix(a.ry, b.ry, e),
            rx: mix(a.rx, b.rx, e),
            rz: mix(a.rz, b.rz, e),
            ty: mix(a.ty, b.ty, e),
            scale: mix(a.scale, b.scale, e),
            sheen: mix(a.sheen, b.sheen, e),
            sheenO: mix(a.sheenO, b.sheenO, e),
            shadowX: mix(a.shadowX, b.shadowX, e),
            shadowBlur: mix(a.shadowBlur, b.shadowBlur, e)
          };
        }
      }
      var last = PHONE_KEYFRAMES[PHONE_KEYFRAMES.length - 1];
      return {
        ry: last.ry,
        rx: last.rx,
        rz: last.rz,
        ty: last.ty,
        scale: last.scale,
        sheen: last.sheen,
        sheenO: last.sheenO,
        shadowX: last.shadowX,
        shadowBlur: last.shadowBlur
      };
    }

    /* Animated state & targets for unified rAF lerp loop */
    var deskPtr = { rx: 0, ry: 0, sheen: 0 };
    var deskTarget = { rx: 8, ry: 0, scale: 0.96, ty: 8, depth: 1, sheenX: 16, sheenO: 0.058 };
    var deskCur = { rx: 8, ry: 0, scale: 0.96, ty: 8, depth: 1, sheenX: 16, sheenO: 0.058 };

    var phoneTarget = samplePhoneKeyframes(0);
    var phoneCur = samplePhoneKeyframes(0);

    var staggerWraps = staggerGrid ? staggerGrid.querySelectorAll("[data-stagger-index]") : [];
    var cardStaggerTarget = [];
    var cardStaggerCur = [];
    for (var s = 0; s < staggerWraps.length; s++) {
      cardStaggerTarget.push(0);
      cardStaggerCur.push(0);
    }

    var tiltStates = [];
    tiltCards.forEach(function (card) {
      tiltStates.push({ el: card, rx: 0, ry: 0, trx: 0, try: 0 });
    });

    var rafId = 0;
    var LERP = 0.09;

    function applyDesktopVars() {
      if (!deskEl) return;
      deskEl.style.setProperty("--desk-rx", deskCur.rx.toFixed(3) + "deg");
      deskEl.style.setProperty("--desk-ry", deskCur.ry.toFixed(3) + "deg");
      deskEl.style.setProperty("--desk-scale", deskCur.scale.toFixed(4));
      deskEl.style.setProperty("--desk-ty", deskCur.ty.toFixed(2) + "px");
      deskEl.style.setProperty("--desk-depth", deskCur.depth.toFixed(3));
      deskEl.style.setProperty("--sheen-x", deskCur.sheenX.toFixed(2) + "%");
      deskEl.style.setProperty("--sheen-o", deskCur.sheenO.toFixed(4));
    }

    function applyPhoneVars() {
      if (!phoneEl) return;
      phoneEl.style.setProperty("--phone-ry", phoneCur.ry.toFixed(3) + "deg");
      phoneEl.style.setProperty("--phone-rx", phoneCur.rx.toFixed(3) + "deg");
      phoneEl.style.setProperty("--phone-rz", phoneCur.rz.toFixed(3) + "deg");
      phoneEl.style.setProperty("--phone-ty", phoneCur.ty.toFixed(2) + "px");
      phoneEl.style.setProperty("--phone-scale", phoneCur.scale.toFixed(4));
      phoneEl.style.setProperty("--phone-sheen", phoneCur.sheen.toFixed(2) + "%");
      phoneEl.style.setProperty("--phone-sheen-o", phoneCur.sheenO.toFixed(4));
      phoneEl.style.setProperty("--shadow-x", phoneCur.shadowX.toFixed(2) + "px");
      phoneEl.style.setProperty("--shadow-blur", phoneCur.shadowBlur.toFixed(2) + "px");

      var edgeL = clamp(0.14 + (phoneCur.ry / 14) * 0.34, 0.06, 0.5);
      var edgeR = clamp(0.14 - (phoneCur.ry / 14) * 0.34, 0.06, 0.5);
      phoneEl.style.setProperty("--edge-l", edgeL.toFixed(3));
      phoneEl.style.setProperty("--edge-r", edgeR.toFixed(3));
    }

    function applyCardVars() {
      for (var i = 0; i < staggerWraps.length; i++) {
        staggerWraps[i].style.setProperty("--card-y", cardStaggerCur[i].toFixed(2) + "px");
      }
      for (var j = 0; j < tiltStates.length; j++) {
        var st = tiltStates[j];
        st.el.style.setProperty("--card-rx", st.rx.toFixed(3) + "deg");
        st.el.style.setProperty("--card-ry", st.ry.toFixed(3) + "deg");
      }
    }

    function updateBeatRails(p) {
      var seg = 1 / BEATS.length;
      var activeIdx = Math.min(BEATS.length - 1, Math.floor(p * BEATS.length));
      if (BEATS[activeIdx] !== activeMobileMode) {
        var prevIdx = BEATS.indexOf(activeMobileMode);
        activateMobile(BEATS[activeIdx], activeIdx - prevIdx);
      }
      rows.forEach(function (row, idx) {
        var fill = 0;
        if (idx === activeIdx) {
          var segStart = idx * seg;
          fill = clamp((p - segStart) / seg, 0.24, 1);
        }
        row.style.setProperty("--beat-progress", fill.toFixed(3));
      });
      compactTabs.forEach(function (tab, idx) {
        var fill = 0;
        if (idx === activeIdx) {
          var segStart = idx * seg;
          fill = clamp((p - segStart) / seg, 0.24, 1);
        }
        tab.style.setProperty("--stage-progress", fill.toFixed(3));
      });
    }

    function computeTargets(snapImmediate) {
      if (isReducedMotion()) {
        deskCur = { rx: 0, ry: 0, scale: 1, ty: 0, depth: 0, sheenX: 50, sheenO: 0.03 };
        deskTarget = { rx: 0, ry: 0, scale: 1, ty: 0, depth: 0, sheenX: 50, sheenO: 0.03 };
        phoneCur = { ry: 0, rx: 0, rz: 0, ty: 0, scale: 1, sheen: 50, sheenO: 0.05, shadowX: 0, shadowBlur: 68 };
        phoneTarget = { ry: 0, rx: 0, rz: 0, ty: 0, scale: 1, sheen: 50, sheenO: 0.05, shadowX: 0, shadowBlur: 68 };
        for (var r = 0; r < cardStaggerCur.length; r++) {
          cardStaggerCur[r] = 0;
          cardStaggerTarget[r] = 0;
        }
        tiltStates.forEach(function (st) {
          st.rx = 0;
          st.ry = 0;
          st.trx = 0;
          st.try = 0;
        });
        applyDesktopVars();
        applyPhoneVars();
        applyCardVars();
        rows.forEach(function (row) {
          var isAct = row.getAttribute("data-mobile-mode") === activeMobileMode;
          row.style.setProperty("--beat-progress", isAct ? "1" : "0");
        });
        compactTabs.forEach(function (tab) {
          var isAct = tab.getAttribute("data-mobile-pill") === activeMobileMode;
          tab.style.setProperty("--stage-progress", isAct ? "1" : "0");
        });
        if (heroStage) heroStage.setStaticRails();
        return;
      }

      /* 1. Hero Desktop unfold + sticky horizontal stage choreography (desktop & mobile) */
      if (deskEl) {
        var dp = clamp(window.scrollY / 260, 0, 1);
        var de = 1 - Math.pow(1 - dp, 2.2);
        var dsp = 0;
        if (desktopTrack && desktopSticky) {
          var dRect = desktopTrack.getBoundingClientRect();
          var dStickyRange = Math.max(1, desktopTrack.offsetHeight - desktopSticky.offsetHeight);
          var dScrolled = (getHeaderHeight() + 20) - dRect.top;
          dsp = clamp(dScrolled / dStickyRange, 0, 1);
          if (heroStage) heroStage.updateRails(dsp);
        } else if (heroStage) {
          heroStage.setStaticRails();
        }
        var yawWave = Math.sin(dsp * Math.PI * 2) * (isDesktopStickyMode() ? 1.8 : 1.1) * (1 - dsp * 0.35);
        deskTarget.rx = mix(8, 0, de) + deskPtr.rx;
        deskTarget.ry = yawWave + deskPtr.ry;
        deskTarget.scale = mix(0.96, 1.0, de);
        deskTarget.ty = mix(8, 0, de);
        deskTarget.depth = 1 - de;
        deskTarget.sheenX = mix(16, 86, clamp(de * 0.35 + dsp * 0.65, 0, 1)) + deskPtr.sheen;
        deskTarget.sheenO = mix(0.06, 0.036, de);
      }

      /* 2. Feature gallery subtle scroll vertical stagger on desktop */
      if (staggerGrid && staggerWraps.length) {
        if (isDesktopStickyMode()) {
          var gRect = staggerGrid.getBoundingClientRect();
          var vh = window.innerHeight || 900;
          var centerProgress = clamp((vh * 0.92 - gRect.top) / (vh * 0.56), 0, 1);
          var remain = 1 - smoothstep(centerProgress);
          for (var i = 0; i < staggerWraps.length; i++) {
            var isRightCol = i % 2 === 1;
            var rowIdx = Math.floor(i / 2);
            cardStaggerTarget[i] = remain * (isRightCol ? 18 + rowIdx * 6 : 6 + rowIdx * 4);
          }
        } else {
          for (var m = 0; m < staggerWraps.length; m++) {
            cardStaggerTarget[m] = 0;
          }
        }
      }

      /* 3. Mobile companion 3D phone choreography (sticky on BOTH desktop & mobile) */
      if (mobileTrack && phoneEl) {
        if (mobileSticky) {
          var rect = mobileTrack.getBoundingClientRect();
          var stickyRange = Math.max(1, mobileTrack.offsetHeight - mobileSticky.offsetHeight);
          var scrolled = getMobileStickyTop() - rect.top;
          var mp = clamp(scrolled / stickyRange, 0, 1);
          var kf = samplePhoneKeyframes(mp);
          if (!isDesktopStickyMode()) {
            phoneTarget = {
              ry: kf.ry * 0.55,
              rx: kf.rx * 0.6,
              rz: 0,
              ty: 0,
              scale: 1,
              sheen: kf.sheen,
              sheenO: 0.085,
              shadowX: kf.shadowX * 0.5,
              shadowBlur: 56
            };
          } else {
            phoneTarget = kf;
          }
          updateBeatRails(mp);
        }
      }

      if (snapImmediate) {
        deskCur = {
          rx: deskTarget.rx,
          ry: deskTarget.ry,
          scale: deskTarget.scale,
          ty: deskTarget.ty,
          depth: deskTarget.depth,
          sheenX: deskTarget.sheenX,
          sheenO: deskTarget.sheenO
        };
        phoneCur = {
          ry: phoneTarget.ry,
          rx: phoneTarget.rx,
          rz: phoneTarget.rz,
          ty: phoneTarget.ty,
          scale: phoneTarget.scale,
          sheen: phoneTarget.sheen,
          sheenO: phoneTarget.sheenO,
          shadowX: phoneTarget.shadowX,
          shadowBlur: phoneTarget.shadowBlur
        };
        for (var k = 0; k < cardStaggerTarget.length; k++) {
          cardStaggerCur[k] = cardStaggerTarget[k];
        }
        applyDesktopVars();
        applyPhoneVars();
        applyCardVars();
      } else {
        scheduleTick();
      }
    }

    function stepLerp(cur, target, key, eps) {
      var diff = target[key] - cur[key];
      if (Math.abs(diff) <= eps) {
        cur[key] = target[key];
        return false;
      }
      cur[key] += diff * LERP;
      return true;
    }

    function tick() {
      rafId = 0;
      if (isReducedMotion()) return;

      var moving = false;

      if (deskEl) {
        moving = stepLerp(deskCur, deskTarget, "rx", 0.008) || moving;
        moving = stepLerp(deskCur, deskTarget, "ry", 0.008) || moving;
        moving = stepLerp(deskCur, deskTarget, "scale", 0.0003) || moving;
        moving = stepLerp(deskCur, deskTarget, "ty", 0.02) || moving;
        moving = stepLerp(deskCur, deskTarget, "depth", 0.002) || moving;
        moving = stepLerp(deskCur, deskTarget, "sheenX", 0.05) || moving;
        moving = stepLerp(deskCur, deskTarget, "sheenO", 0.0004) || moving;
        applyDesktopVars();
      }

      if (phoneEl) {
        moving = stepLerp(phoneCur, phoneTarget, "ry", 0.01) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "rx", 0.01) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "rz", 0.008) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "ty", 0.02) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "scale", 0.0003) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "sheen", 0.05) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "sheenO", 0.0005) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "shadowX", 0.04) || moving;
        moving = stepLerp(phoneCur, phoneTarget, "shadowBlur", 0.06) || moving;
        applyPhoneVars();
      }

      for (var i = 0; i < cardStaggerCur.length; i++) {
        var diff = cardStaggerTarget[i] - cardStaggerCur[i];
        if (Math.abs(diff) > 0.03) {
          cardStaggerCur[i] += diff * LERP;
          moving = true;
        } else {
          cardStaggerCur[i] = cardStaggerTarget[i];
        }
      }

      for (var j = 0; j < tiltStates.length; j++) {
        var st = tiltStates[j];
        var drx = st.trx - st.rx;
        var dry = st.try - st.ry;
        if (Math.abs(drx) > 0.01) {
          st.rx += drx * 0.16;
          moving = true;
        } else {
          st.rx = st.trx;
        }
        if (Math.abs(dry) > 0.01) {
          st.ry += dry * 0.16;
          moving = true;
        } else {
          st.ry = st.try;
        }
      }
      applyCardVars();

      if (moving) {
        scheduleTick();
      }
    }

    function scheduleTick() {
      if (!rafId && !isReducedMotion()) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    /* Subtle desktop pointer parallax on Hero Desktop & Feature Cards */
    if (deskEl) {
      deskEl.addEventListener("pointermove", function (e) {
        if (isReducedMotion() || (finePointerQuery && !finePointerQuery.matches)) return;
        var rect = deskEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        var ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
        deskPtr.ry = nx * 2.1;
        deskPtr.rx = -ny * 1.4;
        deskPtr.sheen = nx * 12;
        computeTargets(false);
      });
      deskEl.addEventListener("pointerleave", function () {
        deskPtr.rx = 0;
        deskPtr.ry = 0;
        deskPtr.sheen = 0;
        computeTargets(false);
      });
    }

    tiltStates.forEach(function (st) {
      st.el.addEventListener("pointermove", function (e) {
        if (isReducedMotion() || !isDesktopStickyMode() || (finePointerQuery && !finePointerQuery.matches)) return;
        var rect = st.el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
        var ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
        st.try = nx * 2.4;
        st.trx = -ny * 2.1;
        scheduleTick();
      });
      st.el.addEventListener("pointerleave", function () {
        st.trx = 0;
        st.try = 0;
        scheduleTick();
      });
    });

    window.addEventListener(
      "scroll",
      function () {
        computeTargets(false);
      },
      { passive: true }
    );

    window.addEventListener(
      "touchmove",
      function () {
        computeTargets(false);
      },
      { passive: true }
    );

    window.addEventListener("resize", function () {
      computeTargets(true);
    });

    window.addEventListener("orientationchange", function () {
      computeTargets(true);
    });

    if (reducedQuery && typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", function () {
        computeTargets(true);
      });
    }

    computeTargets(true);
  }

  /* ---------- Full-Text Search Index ---------- */
  var SEARCH_INDEX = [];

  function stripMarkup(s) {
    return String(s || "").replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");
  }

  function buildSearchIndex() {
    SEARCH_INDEX = [];
    DOCS.forEach(function (doc) {
      var docTags = (doc.tags || []).join(" ");
      SEARCH_INDEX.push({
        docId: doc.id,
        sectionId: null,
        category: doc.category,
        title: doc.title,
        subtitle: doc.summary,
        text: doc.title + " " + doc.summary + " " + docTags,
        preview: doc.summary,
        isDocRoot: true
      });
      (doc.sections || []).forEach(function (sec) {
        var parts = [];
        (sec.blocks || []).forEach(function (b) {
          if (b.text) parts.push(stripMarkup(b.text));
          if (b.title) parts.push(stripMarkup(b.title));
          if (b.code) parts.push(b.code);
          if (b.items) parts.push(b.items.map(stripMarkup).join(" "));
          if (b.rows) {
            b.rows.forEach(function (row) {
              parts.push(row.map(stripMarkup).join(" "));
            });
          }
        });
        var bodyText = parts.join(" ").replace(/\s+/g, " ").trim();
        SEARCH_INDEX.push({
          docId: doc.id,
          sectionId: sec.id,
          category: doc.category + " / " + doc.title,
          title: sec.title,
          subtitle: doc.title,
          text: sec.title + " " + doc.title + " " + docTags + " " + bodyText,
          body: bodyText,
          preview: bodyText.slice(0, 150),
          isDocRoot: false
        });
      });
    });
  }

  function makeSnippet(text, terms) {
    if (!text) return "";
    var lower = text.toLowerCase();
    var pos = -1;
    for (var i = 0; i < terms.length; i++) {
      var idx = lower.indexOf(terms[i].toLowerCase());
      if (idx !== -1 && (pos === -1 || idx < pos)) pos = idx;
    }
    if (pos === -1) return text.slice(0, 130) + (text.length > 130 ? "..." : "");
    var start = Math.max(0, pos - 38);
    var end = Math.min(text.length, start + 135);
    return (start > 0 ? "..." : "") + text.slice(start, end).trim() + (end < text.length ? "..." : "");
  }

  function searchDocs(rawQuery, limit) {
    var query = String(rawQuery || "").trim().toLowerCase();
    if (!query) {
      return SEARCH_INDEX.filter(function (item) {
        return item.isDocRoot;
      }).slice(0, limit || 15);
    }
    var terms = query.split(/\s+/).filter(Boolean);
    var scored = [];

    SEARCH_INDEX.forEach(function (entry) {
      var titleL = entry.title.toLowerCase();
      var catL = entry.category.toLowerCase();
      var fullL = entry.text.toLowerCase();
      var score = 0;
      var matchedAll = true;

      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        var inTitle = titleL.indexOf(t) !== -1;
        var inCat = catL.indexOf(t) !== -1;
        var inFull = fullL.indexOf(t) !== -1;
        if (!inFull) {
          matchedAll = false;
          break;
        }
        if (titleL === query) score += 80;
        if (inTitle) score += 28;
        if (inCat) score += 10;
        if (inFull) score += 6;
      }

      if (matchedAll) {
        if (entry.isDocRoot) score += 4;
        scored.push({
          entry: entry,
          score: score,
          terms: terms,
          snippet: makeSnippet(entry.body || entry.preview, terms)
        });
      }
    });

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    return scored.slice(0, limit || 16);
  }

  /* ---------- Global Floating Search Palette (Ctrl+K / Cmd+K) ---------- */
  var paletteState = {
    open: false,
    activeIndex: 0,
    results: [],
    lastFocus: null
  };

  function navigateToResult(entry) {
    var hash = entry.sectionId ? "#" + entry.docId + "/" + entry.sectionId : "#" + entry.docId;
    var isDocsPage = Boolean(document.getElementById("docs-article"));
    if (isDocsPage) {
      window.location.hash = hash;
      closePalette();
    } else {
      window.location.href = "docs.html" + hash;
    }
  }

  function closePalette() {
    var backdrop = document.getElementById("search-palette");
    if (!backdrop || !paletteState.open) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    paletteState.open = false;
    if (paletteState.lastFocus && typeof paletteState.lastFocus.focus === "function") {
      paletteState.lastFocus.focus();
    }
  }

  function openPalette(trigger) {
    var backdrop = document.getElementById("search-palette");
    var input = document.getElementById("palette-input");
    if (!backdrop || !input) return;
    paletteState.lastFocus = trigger || document.activeElement;
    paletteState.open = true;
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    input.value = "";
    renderPaletteResults("");
    setTimeout(function () {
      input.focus();
    }, 10);
  }

  function renderPaletteResults(query) {
    var list = document.getElementById("palette-list");
    if (!list) return;
    list.textContent = "";

    var hits = searchDocs(query, 15);
    paletteState.results = hits.map(function (h) {
      return h.entry || h;
    });
    paletteState.activeIndex = 0;

    if (!hits.length) {
      list.appendChild(
        el("div", {
          class: "palette-empty",
          text: 'No documentation matched "' + query + '". Try "crew", "voice", "mcp", "binary", or "attribution".'
        })
      );
      return;
    }

    hits.forEach(function (hit, idx) {
      var entry = hit.entry || hit;
      var terms = hit.terms || [];
      var snippet = hit.snippet || entry.preview || "";

      var titleSpan = el("span", { class: "palette-hit-title" });
      appendHighlighted(titleSpan, entry.title, terms);

      var catSpan = el("span", { class: "palette-hit-cat", text: entry.category });
      var top = el("div", { class: "palette-hit-top" }, [titleSpan, catSpan]);

      var snip = el("div", { class: "palette-hit-snippet" });
      appendHighlighted(snip, snippet, terms);

      var btn = el(
        "button",
        {
          type: "button",
          class: "palette-hit" + (idx === 0 ? " is-active" : ""),
          role: "option",
          "aria-selected": String(idx === 0)
        },
        [top, snip]
      );

      btn.addEventListener("mouseenter", function () {
        setPaletteActive(idx);
      });
      btn.addEventListener("click", function () {
        navigateToResult(entry);
      });

      list.appendChild(btn);
    });
  }

  function setPaletteActive(index) {
    var list = document.getElementById("palette-list");
    if (!list || !paletteState.results.length) return;
    var max = paletteState.results.length - 1;
    paletteState.activeIndex = Math.max(0, Math.min(index, max));
    var items = list.querySelectorAll(".palette-hit");
    items.forEach(function (item, idx) {
      var active = idx === paletteState.activeIndex;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      if (active) item.scrollIntoView({ block: "nearest" });
    });
  }

  function initPalette() {
    if (!document.getElementById("search-palette")) {
      var input = el("input", {
        id: "palette-input",
        class: "palette-input",
        type: "search",
        placeholder: "Search documentation, commands, settings...",
        autocomplete: "off",
        "aria-label": "Search documentation"
      });
      var closeBtn = el("button", {
        type: "button",
        class: "icon-btn",
        "aria-label": "Close search",
        text: "×"
      });
      closeBtn.addEventListener("click", closePalette);

      var header = el("div", { class: "palette-header" }, [input, closeBtn]);
      var list = el("div", {
        id: "palette-list",
        class: "palette-list",
        role: "listbox",
        "aria-label": "Search results"
      });
      var footer = el("div", { class: "palette-footer" }, [
        el("span", { text: "Up / Down to move · Enter to open · Esc to close" }),
        el("span", { class: "mono", text: DOCS.length + " guides indexed" })
      ]);

      var sheet = el("div", { class: "palette-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Search documentation" }, [
        header,
        list,
        footer
      ]);
      var backdrop = el("div", { id: "search-palette", class: "palette-backdrop", "aria-hidden": "true" }, [sheet]);

      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) closePalette();
      });

      input.addEventListener("input", function () {
        renderPaletteResults(input.value);
      });

      input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setPaletteActive(paletteState.activeIndex + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setPaletteActive(paletteState.activeIndex - 1);
        } else if (e.key === "Enter") {
          e.preventDefault();
          var target = paletteState.results[paletteState.activeIndex];
          if (target) navigateToResult(target);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closePalette();
        }
      });

      document.body.appendChild(backdrop);
    }

    document.querySelectorAll("[data-open-search]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openPalette(btn);
      });
    });

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (paletteState.open) closePalette();
        else openPalette(document.activeElement);
      } else if (e.key === "Escape" && paletteState.open) {
        closePalette();
      }
    });
  }

  /* ---------- Deep Documentation Hub (docs.html) ---------- */
  function initDocsPage() {
    var articleEl = document.getElementById("docs-article");
    var navEl = document.getElementById("docs-nav");
    var tocEl = document.getElementById("docs-toc-list");
    var filterInput = document.getElementById("docs-filter");
    var filterClear = document.getElementById("docs-filter-clear");
    var sidebarEl = document.getElementById("docs-sidebar");
    var mobileToggle = document.getElementById("docs-mobile-toggle");

    if (!articleEl || !navEl || !DOCS.length) return;

    var currentDocId = DOCS[0].id;
    var scrollObserver = null;

    if (mobileToggle && sidebarEl) {
      mobileToggle.addEventListener("click", function () {
        var open = sidebarEl.classList.toggle("is-open");
        mobileToggle.setAttribute("aria-expanded", String(open));
        mobileToggle.textContent = open ? "Close topics" : "Topics";
      });
    }

    function closeMobileSidebar() {
      if (sidebarEl && sidebarEl.classList.contains("is-open")) {
        sidebarEl.classList.remove("is-open");
        if (mobileToggle) {
          mobileToggle.setAttribute("aria-expanded", "false");
          mobileToggle.textContent = "Topics";
        }
      }
    }

    function renderSidebarTree() {
      navEl.textContent = "";
      var grouped = [];
      var map = {};
      DOCS.forEach(function (doc) {
        if (!map[doc.category]) {
          map[doc.category] = { name: doc.category, items: [] };
          grouped.push(map[doc.category]);
        }
        map[doc.category].items.push(doc);
      });

      grouped.forEach(function (group) {
        var groupEl = el("div", { class: "docs-nav-group" });
        groupEl.appendChild(el("div", { class: "docs-nav-group-title", text: group.name }));
        group.items.forEach(function (doc) {
          var btn = el("button", {
            type: "button",
            class: "docs-nav-btn",
            "data-doc-id": doc.id,
            "aria-current": String(doc.id === currentDocId),
            text: doc.title
          });
          btn.addEventListener("click", function () {
            window.location.hash = "#" + doc.id;
            closeMobileSidebar();
          });
          groupEl.appendChild(btn);
        });
        navEl.appendChild(groupEl);
      });
    }

    function renderSidebarSearch(query) {
      navEl.textContent = "";
      var hits = searchDocs(query, 18);
      if (!hits.length) {
        navEl.appendChild(
          el("div", {
            class: "palette-empty",
            text: 'No matches for "' + query + '".'
          })
        );
        return;
      }
      var wrap = el("div", { class: "docs-search-results" });
      hits.forEach(function (hit) {
        var entry = hit.entry || hit;
        var terms = hit.terms || [];
        var t = el("span", { class: "docs-search-hit-title" });
        appendHighlighted(t, entry.title, terms);
        var s = el("span", { class: "docs-search-hit-snippet" });
        appendHighlighted(s, hit.snippet || entry.preview || "", terms);
        var btn = el("button", { type: "button", class: "docs-search-hit" }, [
          el("span", { class: "palette-hit-cat", text: entry.category }),
          t,
          s
        ]);
        btn.addEventListener("click", function () {
          window.location.hash = entry.sectionId ? "#" + entry.docId + "/" + entry.sectionId : "#" + entry.docId;
          closeMobileSidebar();
        });
        wrap.appendChild(btn);
      });
      navEl.appendChild(wrap);
    }

    if (filterInput) {
      filterInput.addEventListener("input", function () {
        var q = filterInput.value.trim();
        if (filterClear) filterClear.classList.toggle("is-visible", q.length > 0);
        if (q) renderSidebarSearch(q);
        else renderSidebarTree();
      });
    }

    if (filterClear && filterInput) {
      filterClear.addEventListener("click", function () {
        filterInput.value = "";
        filterClear.classList.remove("is-visible");
        renderSidebarTree();
        filterInput.focus();
      });
    }

    function renderBlock(block) {
      if (block.type === "p") {
        var p = el("p");
        appendRichText(p, block.text);
        return p;
      }
      if (block.type === "list") {
        var ul = el("ul");
        block.items.forEach(function (item) {
          var li = el("li");
          appendRichText(li, item);
          ul.appendChild(li);
        });
        return ul;
      }
      if (block.type === "callout") {
        var box = el("div", {
          class: "docs-callout" + (block.tone ? " is-" + block.tone : "")
        });
        if (block.title) box.appendChild(el("strong", { text: block.title }));
        var cp = el("span");
        appendRichText(cp, block.text);
        box.appendChild(cp);
        return box;
      }
      if (block.type === "code") {
        var well = el("div", { class: "code-well" });
        var copyBtn = el("button", { type: "button", class: "copy-btn", text: "Copy" });
        copyBtn.addEventListener("click", function () {
          copyText(block.code, copyBtn, "Copied snippet");
        });
        var head = el("div", { class: "code-well-head" }, [
          el("span", { class: "mono", text: block.lang || "text" }),
          copyBtn
        ]);
        var pre = el("pre", null, [el("code", { text: block.code })]);
        well.appendChild(head);
        well.appendChild(pre);
        return well;
      }
      if (block.type === "table" || block.type === "filterTable") {
        var frag = document.createDocumentFragment();
        var filterBox = null;
        if (block.type === "filterTable") {
          filterBox = el("input", {
            type: "search",
            class: "inline-filter",
            placeholder: block.placeholder || "Filter rows...",
            "aria-label": "Filter command reference"
          });
          frag.appendChild(filterBox);
        }

        var wrap = el("div", { class: "docs-table-wrap" });
        var table = el("table", { class: "docs-table" });
        var thead = el("thead");
        var htr = el("tr");
        block.headers.forEach(function (h) {
          htr.appendChild(el("th", { text: h }));
        });
        thead.appendChild(htr);
        table.appendChild(thead);

        var tbody = el("tbody");
        var rowNodes = [];
        block.rows.forEach(function (row) {
          var tr = el("tr");
          row.forEach(function (cell) {
            var td = el("td");
            appendRichText(td, cell);
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
          rowNodes.push({ tr: tr, text: row.join(" ").toLowerCase() });
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        frag.appendChild(wrap);

        if (filterBox) {
          filterBox.addEventListener("input", function () {
            var q = filterBox.value.trim().toLowerCase();
            rowNodes.forEach(function (item) {
              item.tr.classList.toggle("is-hidden", Boolean(q && item.text.indexOf(q) === -1));
            });
          });
        }
        return frag;
      }
      return null;
    }

    function renderArticle(docId, sectionId) {
      var idx = DOCS.findIndex(function (d) {
        return d.id === docId;
      });
      if (idx === -1) idx = 0;
      var doc = DOCS[idx];
      currentDocId = doc.id;

      document.title = doc.title + " — tasecode documentation";

      navEl.querySelectorAll(".docs-nav-btn").forEach(function (btn) {
        var isCurrent = btn.getAttribute("data-doc-id") === doc.id;
        btn.setAttribute("aria-current", String(isCurrent));
        if (isCurrent && typeof btn.scrollIntoView === "function") {
          btn.scrollIntoView({ block: "nearest" });
        }
      });

      articleEl.textContent = "";

      articleEl.appendChild(
        el("div", { class: "docs-breadcrumbs" }, [
          el("a", { href: "docs.html", text: "Docs" }),
          el("span", { text: "/" }),
          el("span", { text: doc.category })
        ])
      );

      articleEl.appendChild(el("h1", { text: doc.title }));
      articleEl.appendChild(el("p", { class: "docs-lead", text: doc.summary }));

      var metaBar = el("div", { class: "docs-meta-bar" }, [
        el("span", { class: "docs-meta-chip tnum", text: doc.readTime + " read" })
      ]);
      (doc.tags || []).slice(0, 5).forEach(function (tag) {
        metaBar.appendChild(el("span", { class: "docs-meta-chip mono", text: tag }));
      });
      articleEl.appendChild(metaBar);

      var body = el("div", { class: "docs-body" });
      if (tocEl) tocEl.textContent = "";

      var headingNodes = [];

      (doc.sections || []).forEach(function (sec) {
        var anchor = el("a", {
          href: "#" + doc.id + "/" + sec.id,
          class: "anchor-link",
          "aria-label": "Link to " + sec.title,
          text: "#"
        });
        anchor.addEventListener("click", function () {
          var fullUrl = window.location.origin + window.location.pathname + "#" + doc.id + "/" + sec.id;
          copyText(fullUrl, null, "Copied section link");
        });

        var h2 = el("h2", { id: "sec-" + sec.id }, [el("span", { text: sec.title }), anchor]);
        body.appendChild(h2);
        headingNodes.push({ id: sec.id, el: h2 });

        if (tocEl) {
          var tocLink = el("a", {
            href: "#" + doc.id + "/" + sec.id,
            class: "docs-toc-link",
            "data-toc-id": sec.id,
            text: sec.title
          });
          tocEl.appendChild(el("li", null, [tocLink]));
        }

        (sec.blocks || []).forEach(function (b) {
          var rendered = renderBlock(b);
          if (rendered) body.appendChild(rendered);
        });
      });

      articleEl.appendChild(body);

      var pager = el("nav", { class: "docs-pager", "aria-label": "Documentation pagination" });
      if (idx > 0) {
        var prevDoc = DOCS[idx - 1];
        var prevBtn = el("a", { href: "#" + prevDoc.id, class: "pager-btn" }, [
          el("span", { class: "pager-dir", text: "Previous" }),
          el("span", { class: "pager-title", text: prevDoc.title })
        ]);
        pager.appendChild(prevBtn);
      } else {
        pager.appendChild(el("div"));
      }
      if (idx < DOCS.length - 1) {
        var nextDoc = DOCS[idx + 1];
        var nextBtn = el("a", { href: "#" + nextDoc.id, class: "pager-btn is-next" }, [
          el("span", { class: "pager-dir", text: "Next" }),
          el("span", { class: "pager-title", text: nextDoc.title })
        ]);
        pager.appendChild(nextBtn);
      }
      articleEl.appendChild(pager);

      if (scrollObserver) scrollObserver.disconnect();
      if ("IntersectionObserver" in window && tocEl && headingNodes.length) {
        scrollObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                var id = entry.target.id.replace(/^sec-/, "");
                tocEl.querySelectorAll(".docs-toc-link").forEach(function (link) {
                  link.classList.toggle("is-active", link.getAttribute("data-toc-id") === id);
                });
              }
            });
          },
          { rootMargin: "-72px 0px -70% 0px", threshold: 0 }
        );
        headingNodes.forEach(function (h) {
          scrollObserver.observe(h.el);
        });
      }

      if (sectionId) {
        var targetH = document.getElementById("sec-" + sectionId);
        if (targetH) {
          targetH.scrollIntoView({ behavior: "smooth", block: "start" });
          targetH.classList.remove("section-flash");
          void targetH.offsetWidth;
          targetH.classList.add("section-flash");
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    function handleHash() {
      var raw = window.location.hash.replace(/^#/, "");
      if (!raw) {
        renderArticle(DOCS[0].id, null);
        return;
      }
      var parts = raw.split("/");
      renderArticle(parts[0], parts[1] || null);
    }

    renderSidebarTree();
    handleHash();
    window.addEventListener("hashchange", handleHash);
  }

  /* ---------- Boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    buildSearchIndex();
    initTheme();
    initMobileNav();
    initStaticCopyButtons();
    initTabGroups();
    initVoyageDemo();
    var heroStage = initHeroStage();
    initScrollChoreography(heroStage);
    initPalette();
    initDocsPage();
  });
})();
