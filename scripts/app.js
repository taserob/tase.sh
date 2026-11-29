/* tasecode Website — Core Interaction, Search & Docs Engine
 * Zero external dependencies. Strict CSP compatible. Safe DOM rendering only.
 */
(function () {
  "use strict";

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
      meta.setAttribute("content", next === "light" ? "#ffffff" : "#0b0b0e");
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
      meta.setAttribute("content", current === "light" ? "#ffffff" : "#0b0b0e");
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

  /* ---------- Tabs (Desktop Spotlight + Subviews + Download Platforms) ---------- */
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

    /* Interactive demo Accept / Restore / Approve feedback inside previews */
    document.querySelectorAll("[data-demo-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var action = btn.getAttribute("data-demo-action");
        if (action === "accept") {
          showToast("Checkpoint #6 accepted (preview)");
        } else {
          showToast("Restored previous checkpoint (preview)");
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

  /* ---------- Hero Interactive Dual-Device Stage (Desktop + Mobile Sync) ---------- */
  function initHeroDualStage() {
    var switcher = document.querySelector("[data-hero-stage]");
    if (!switcher) return;

    var pills = switcher.querySelectorAll("[data-stage-mode]");
    var deskPanels = document.querySelectorAll('[data-stage-panel="desktop"]');
    var mobPanels = document.querySelectorAll('[data-stage-panel="mobile"]');
    var sideJumps = document.querySelectorAll("[data-stage-jump]");
    var deskTitle = document.getElementById("hero-desk-title");
    var deskChip = document.getElementById("hero-desk-chip");
    var deskBadge = document.getElementById("hero-desk-badge");
    var deskMode = document.getElementById("hero-desk-composer-mode");
    var deskPlaceholder = document.getElementById("hero-desk-placeholder");
    var sideSolo = document.getElementById("hero-side-solo");
    var sideCrew = document.getElementById("hero-side-crew");
    var caption = document.getElementById("hero-stage-caption");

    var STAGE_META = {
      binary: {
        title: "Deterministic tool registry",
        chip: "api-gateway · wt-codex",
        badge: "Binary · Orchestrate only",
        composerMode: "Binary · Opus ↔ Codex",
        placeholder: "Describe a task, or press Ctrl+M to pair models…",
        isVoyage: false,
        caption: "Desktop plans and reviews in Binary mode while Mobile mirrors live sessions and approvals over your encrypted daemon."
      },
      voyage: {
        title: "OAuth refresh voyage",
        chip: "api-gateway · crew-p1",
        badge: "Voyage · Stage 2 of 3",
        composerMode: "Voyage · Captain",
        placeholder: "Guide the Captain, or approve the next stage…",
        isVoyage: true,
        caption: "Hand off multi-hour goals to a Captain on desktop, then track progress and approve worktree commands from your pocket."
      },
      voice: {
        title: "Retry backoff voice note",
        chip: "api-gateway · main",
        badge: "Parakeet STT · Local",
        composerMode: "Solo · On-device Voice",
        placeholder: "Hold to speak on-device, or type a follow-up…",
        isVoyage: false,
        caption: "Speak naturally into the thumb-zone Mobile composer with on-device transcription while Desktop applies verified checkpoints."
      },
      comms: {
        title: "#release-ops",
        chip: "tase host · E2E LAN",
        badge: "Comms · 2 bots active",
        composerMode: "Comms · #release-ops",
        placeholder: "Message teammates or @Release Bot in #release-ops…",
        isVoyage: false,
        caption: "Coordinate persistent bots, vaulted approvals, and teammates across Comms rooms and built-in terminals over tasedaemon."
      }
    };

    function activateStage(mode) {
      var meta = STAGE_META[mode] || STAGE_META.binary;
      pills.forEach(function (pill) {
        var active = pill.getAttribute("data-stage-mode") === mode;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-selected", String(active));
      });
      deskPanels.forEach(function (panel) {
        panel.classList.toggle("is-active", panel.getAttribute("data-stage-key") === mode);
      });
      mobPanels.forEach(function (panel) {
        panel.classList.toggle("is-active", panel.getAttribute("data-stage-key") === mode);
      });
      sideJumps.forEach(function (row) {
        row.classList.toggle("is-active", row.getAttribute("data-stage-jump") === mode);
      });
      if (deskTitle) deskTitle.textContent = meta.title;
      if (deskChip) deskChip.textContent = meta.chip;
      if (deskBadge) deskBadge.textContent = meta.badge;
      if (deskMode) deskMode.textContent = meta.composerMode;
      if (deskPlaceholder) deskPlaceholder.textContent = meta.placeholder;
      if (sideSolo) sideSolo.classList.toggle("is-active", !meta.isVoyage);
      if (sideCrew) sideCrew.classList.toggle("is-active", meta.isVoyage);
      if (caption) caption.textContent = meta.caption;
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        activateStage(pill.getAttribute("data-stage-mode"));
      });
    });

    sideJumps.forEach(function (row) {
      row.addEventListener("click", function () {
        activateStage(row.getAttribute("data-stage-jump"));
      });
    });
  }

  /* ---------- Mobile Companion Spotlight (4 Real Retina Views) ---------- */
  function initMobileSpotlight() {
    var switcher = document.querySelector("[data-mobile-showcase]");
    if (!switcher) return;

    var cards = switcher.querySelectorAll("[data-mobile-mode]");
    var pills = document.querySelectorAll("[data-mobile-pill]");
    var panels = document.querySelectorAll("[data-mobile-panel]");

    function activateMobile(mode) {
      cards.forEach(function (card) {
        var active = card.getAttribute("data-mobile-mode") === mode;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-selected", String(active));
      });
      pills.forEach(function (pill) {
        var active = pill.getAttribute("data-mobile-pill") === mode;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-selected", String(active));
      });
      panels.forEach(function (panel) {
        panel.classList.toggle("is-active", panel.getAttribute("data-mobile-panel") === mode);
      });
    }

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        activateMobile(card.getAttribute("data-mobile-mode"));
      });
    });

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        activateMobile(pill.getAttribute("data-mobile-pill"));
      });
    });
  }

  /* ---------- Subtle Scroll Reveal (class-only, strict CSP) ---------- */
  function initReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!nodes.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.documentElement.classList.add("js-reveal");

    function revealVisible() {
      var vh = window.innerHeight || 900;
      nodes.forEach(function (n) {
        if (n.classList.contains("is-revealed")) return;
        if (n.getBoundingClientRect().top <= vh * 1.05) {
          n.classList.add("is-revealed");
        }
      });
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "160px 0px 80px 0px", threshold: 0 }
    );

    nodes.forEach(function (n) {
      io.observe(n);
    });
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
    window.addEventListener("resize", revealVisible, { passive: true });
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
      }).slice(0, limit || 12);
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

    var hits = searchDocs(query, 14);
    paletteState.results = hits.map(function (h) {
      return h.entry || h;
    });
    paletteState.activeIndex = 0;

    if (!hits.length) {
      list.appendChild(
        el("div", {
          class: "palette-empty",
          text: 'No documentation matched "' + query + '". Try "crew", "voice", "mcp", "binary", or "install".'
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
    /* Inject shared palette DOM once so every page gets identical search */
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

      /* Update sidebar highlight if tree view is active */
      navEl.querySelectorAll(".docs-nav-btn").forEach(function (btn) {
        btn.setAttribute("aria-current", String(btn.getAttribute("data-doc-id") === doc.id));
      });

      articleEl.textContent = "";

      /* Breadcrumbs */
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
        el("span", { class: "tag-pill tnum", text: doc.readTime + " read" })
      ]);
      (doc.tags || []).slice(0, 5).forEach(function (tag) {
        metaBar.appendChild(el("span", { class: "tag-pill mono", text: tag }));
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

      /* Previous / Next pager */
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

      /* Scrollspy for right-hand TOC */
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

      /* Scroll to target section or top */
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
    initHeroDualStage();
    initMobileSpotlight();
    initPalette();
    initDocsPage();
    initReveal();
  });
})();
