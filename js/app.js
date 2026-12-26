/* ==========================================================
   App Controller: Sidebar, Routing, Search, Theme, Mobile Nav
   ========================================================== */
(function () {
  const sidebarEl = document.getElementById("sidebar");
  const sidebarContent = document.getElementById("sidebarContent");
  const sidebarFilter = document.getElementById("sidebarFilter");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const mainContent = document.getElementById("mainContent");
  const menuToggle = document.getElementById("menuToggle");
  const themeToggle = document.getElementById("themeToggle");
  const sunIcon = document.getElementById("themeIconSun");
  const moonIcon = document.getElementById("themeIconMoon");

  const searchModal = document.getElementById("searchModal");
  const searchOpenBtn = document.getElementById("searchOpenBtn");
  const searchModalInput = document.getElementById("searchModalInput");
  const searchModalResults = document.getElementById("searchModalResults");

  const collapsedGroups = new Set();

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("dsa-codex-theme", theme);
    sunIcon.style.display = theme === "dark" ? "none" : "block";
    moonIcon.style.display = theme === "dark" ? "block" : "none";
  }
  applyTheme(localStorage.getItem("dsa-codex-theme") || "light");
  themeToggle.addEventListener("click", function () {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(cur);
  });

  /* ---------- Mobile Drawer ---------- */
  function closeDrawer() {
    sidebarEl.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
  }
  menuToggle.addEventListener("click", function () {
    sidebarEl.classList.toggle("open");
    sidebarBackdrop.classList.toggle("open");
  });
  sidebarBackdrop.addEventListener("click", closeDrawer);

  /* ---------- Sidebar Rendering ---------- */
  function chevronSvg() {
    return `<svg class="nav-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>`;
  }

  function renderSidebar(filterText) {
    const q = (filterText || "").trim().toLowerCase();
    const curHash = location.hash || "#home";
    let html = "";

    window.DSA_CATEGORIES.forEach(cat => {
      const items = cat.items.filter(it => !q || it.title.toLowerCase().includes(q) || String(it.num) === q || cat.name.toLowerCase().includes(q));
      if (q && !items.length) return;
      const isCollapsed = !q && collapsedGroups.has(cat.id);
      html += `
        <div class="nav-group ${isCollapsed ? "collapsed" : ""}" data-group="${cat.id}">
          <button class="nav-group-btn" type="button" data-toggle-group="${cat.id}">
            <span class="nav-group-left">
              <span class="nav-cat-dot">${cat.id}</span>
              <span class="nav-item-label">${cat.short}</span>
            </span>
            <span style="display:flex;align-items:center;gap:5px">
              <span class="nav-group-count">${items.length}</span>
              ${chevronSvg()}
            </span>
          </button>
          <div class="nav-items">
            ${items.map(it => {
              const href = `#ds/${it.id}`;
              const active = curHash === href ? "active" : "";
              return `<a class="nav-item ${active}" href="${href}"><span class="nav-num">${it.num}</span><span class="nav-item-label">${it.title}</span></a>`;
            }).join("")}
          </div>
        </div>`;
    });

    const stlItems = window.DSA_STL_LIST.filter(it => !q || it.title.toLowerCase().includes(q) || "stl".includes(q));
    if (!q || stlItems.length) {
      const isCollapsed = !q && collapsedGroups.has("STL");
      html += `
        <div class="nav-group ${isCollapsed ? "collapsed" : ""}" data-group="STL">
          <button class="nav-group-btn" type="button" data-toggle-group="STL">
            <span class="nav-group-left">
              <span class="nav-cat-dot" style="background:var(--amber-soft);color:var(--amber-ink)">S</span>
              <span class="nav-item-label">C++17 STL</span>
            </span>
            <span style="display:flex;align-items:center;gap:5px">
              <span class="nav-group-count">${stlItems.length}</span>
              ${chevronSvg()}
            </span>
          </button>
          <div class="nav-items">
            ${stlItems.map((it, i) => {
              const href = `#stl/${it.id}`;
              const active = curHash === href ? "active" : "";
              return `<a class="nav-item ${active}" href="${href}"><span class="nav-num">S${i + 1}</span><span class="nav-item-label">${it.title}</span></a>`;
            }).join("")}
          </div>
        </div>`;
    }

    const compItems = window.DSA_COMP_LIST.filter(it => !q || it.title.toLowerCase().includes(q) || "compare".includes(q) || "vs".includes(q));
    if (!q || compItems.length) {
      const isCollapsed = !q && collapsedGroups.has("COMP");
      html += `
        <div class="nav-group ${isCollapsed ? "collapsed" : ""}" data-group="COMP">
          <button class="nav-group-btn" type="button" data-toggle-group="COMP">
            <span class="nav-group-left">
              <span class="nav-cat-dot">VS</span>
              <span class="nav-item-label">Comparisons</span>
            </span>
            <span style="display:flex;align-items:center;gap:5px">
              <span class="nav-group-count">${compItems.length}</span>
              ${chevronSvg()}
            </span>
          </button>
          <div class="nav-items">
            ${compItems.map((it, i) => {
              const href = `#comp/${it.id}`;
              const active = curHash === href ? "active" : "";
              return `<a class="nav-item ${active}" href="${href}"><span class="nav-num">C${i + 1}</span><span class="nav-item-label">${it.title}</span></a>`;
            }).join("")}
          </div>
        </div>`;
    }

    sidebarContent.innerHTML = html || `<div class="empty-state">No matches found.</div>`;
  }

  sidebarContent.addEventListener("click", function (e) {
    const toggle = e.target.closest("[data-toggle-group]");
    if (toggle) {
      const g = toggle.getAttribute("data-toggle-group");
      if (collapsedGroups.has(g)) collapsedGroups.delete(g);
      else collapsedGroups.add(g);
      renderSidebar(sidebarFilter.value);
      return;
    }
    if (e.target.closest(".nav-item")) closeDrawer();
  });

  sidebarFilter.addEventListener("input", function () {
    renderSidebar(sidebarFilter.value);
  });

  /* ---------- Router ---------- */
  function updateTopNav(kind) {
    document.querySelectorAll(".top-link").forEach(a => {
      a.classList.toggle("active", a.getAttribute("data-nav") === kind);
    });
  }

  function route() {
    const hash = (location.hash || "#home").replace(/^#/, "");
    let html = "";
    let navKind = "home";

    if (!hash || hash === "home") {
      html = window.DSA_RENDER.renderHome();
      navKind = "home";
    } else if (hash.startsWith("category/")) {
      html = window.DSA_RENDER.renderCategory(hash.slice(9));
      navKind = "ds";
    } else if (hash.startsWith("ds/")) {
      const id = hash.slice(3);
      html = window.DSA_RENDER.renderDsPage(id);
      navKind = "ds";
    } else if (hash === "stl-overview") {
      html = window.DSA_RENDER.renderStlOverview();
      navKind = "stl";
    } else if (hash.startsWith("stl/")) {
      html = window.DSA_RENDER.renderStlPage(hash.slice(4));
      navKind = "stl";
    } else if (hash === "comparisons-overview") {
      html = window.DSA_RENDER.renderCompOverview();
      navKind = "comparisons";
    } else if (hash.startsWith("comp/")) {
      html = window.DSA_RENDER.renderCompPage(hash.slice(5));
      navKind = "comparisons";
    } else {
      html = window.DSA_RENDER.renderHome();
    }

    mainContent.innerHTML = html;
    updateTopNav(navKind);
    renderSidebar(sidebarFilter.value);
    window.scrollTo({ top: 0, behavior: "instant" });

    const activeLink = sidebarContent.querySelector(".nav-item.active");
    if (activeLink) activeLink.scrollIntoView({ block: "nearest" });
  }

  window.addEventListener("hashchange", route);

  /* ---------- Jump Pills & Home Search Bar inside mainContent ---------- */
  mainContent.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-jump]");
    if (!btn) return;
    e.preventDefault();
    const target = document.getElementById(btn.getAttribute("data-jump"));
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  mainContent.addEventListener("submit", function (e) {
    if (e.target.id !== "homeSearchForm") return;
    e.preventDefault();
    const qInput = document.getElementById("homeSearchInput");
    const catSel = document.getElementById("homeCategorySelect");
    const q = qInput ? qInput.value.trim() : "";
    const catVal = catSel ? catSel.value : "";

    if (q) {
      openSearch(q);
    } else if (catVal) {
      location.hash = "#" + catVal;
    } else {
      openSearch("");
    }
  });

  mainContent.addEventListener("change", function (e) {
    if (e.target.id === "homeCategorySelect" && e.target.value) {
      const qInput = document.getElementById("homeSearchInput");
      if (!qInput || !qInput.value.trim()) {
        location.hash = "#" + e.target.value;
      }
    }
  });

  /* ---------- Quick Search Modal ---------- */
  function buildSearchIndex() {
    const index = [];
    window.DSA_CATEGORIES.forEach(cat => {
      cat.items.forEach(it => {
        const d = window.DSA_DATA.ds[it.id];
        index.push({
          title: it.title,
          badge: "#" + it.num,
          sub: `${cat.id}. ${cat.name}` + (d ? ` — ${d.shortDesc}` : ""),
          href: `#ds/${it.id}`,
          haystack: `${it.num} ${it.title} ${cat.name} ${d ? d.shortDesc + " " + (d.tags || []).join(" ") : ""}`.toLowerCase()
        });
      });
    });
    window.DSA_STL_LIST.forEach((s, i) => {
      const d = window.DSA_DATA.stl[s.id];
      index.push({
        title: s.title,
        badge: "STL",
        sub: d ? d.shortDesc : "C++17 STL container",
        href: `#stl/${s.id}`,
        haystack: `stl c++ ${s.title} ${d ? d.shortDesc + " " + d.header : ""}`.toLowerCase()
      });
    });
    window.DSA_COMP_LIST.forEach(c => {
      const d = window.DSA_DATA.comparisons[c.id];
      index.push({
        title: c.title,
        badge: "VS",
        sub: d ? d.summary : "Comparison",
        href: `#comp/${c.id}`,
        haystack: `vs compare ${c.title} ${d ? d.summary : ""}`.toLowerCase()
      });
    });
    return index;
  }

  let searchIndex = [];

  function renderSearchResults(q) {
    const term = (q || "").trim().toLowerCase();
    const matches = term
      ? searchIndex.filter(x => x.haystack.includes(term)).slice(0, 24)
      : searchIndex.slice(0, 14);
    searchModalResults.innerHTML = matches.length
      ? matches.map(m => `
          <a class="search-result" href="${m.href}" data-close-search>
            <div>
              <div style="font-weight:700;font-size:.92rem">${m.title}</div>
              <div class="search-result-sub">${m.sub}</div>
            </div>
            <span class="nav-num">${m.badge}</span>
          </a>`).join("")
      : `<div class="empty-state">No matching structures found for "${term}".</div>`;
  }

  function openSearch(initialQuery) {
    if (!searchIndex.length) searchIndex = buildSearchIndex();
    searchModal.hidden = false;
    searchModalInput.value = typeof initialQuery === "string" ? initialQuery : "";
    renderSearchResults(searchModalInput.value);
    setTimeout(() => searchModalInput.focus(), 20);
  }
  function closeSearch() {
    searchModal.hidden = true;
  }

  searchOpenBtn.addEventListener("click", openSearch);
  searchModalInput.addEventListener("input", () => renderSearchResults(searchModalInput.value));
  searchModal.addEventListener("click", function (e) {
    if (e.target.hasAttribute("data-close-search") || e.target.closest("[data-close-search]")) {
      closeSearch();
    }
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && !searchModal.hidden) {
      closeSearch();
    }
  });

  // Boot
  route();
})();
