/* ==========================================================
   Simple 4-Section Page Renderers: Home, Category, DS Page
   Each DS page renders ONLY:
     1. Introduction
     2. Associated Algorithms
     3. C++17 Implementation
     4. Related Problems
   ========================================================== */
(function () {
  const { escHtml, renderCodeBlock } = window.DSA_HIGHLIGHT;

  function formatInline(text) {
    return escHtml(text || "")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function getFlatDsOrder() {
    const flat = [];
    window.DSA_CATEGORIES.forEach(c => c.items.forEach(it => flat.push(Object.assign({ category: c.id }, it))));
    return flat;
  }

  function renderPagination(prev, next) {
    const pHtml = prev
      ? `<a href="${prev.href}" class="page-nav-btn">
          <span class="circle-arrow purple" aria-hidden="true">←</span>
          <div><div class="page-nav-label">Previous</div><div class="page-nav-title">${escHtml(prev.title)}</div></div>
        </a>`
      : `<div></div>`;
    const nHtml = next
      ? `<a href="${next.href}" class="page-nav-btn next">
          <div><div class="page-nav-label">Next</div><div class="page-nav-title">${escHtml(next.title)}</div></div>
          <span class="circle-arrow" aria-hidden="true">→</span>
        </a>`
      : `<div></div>`;
    return `<nav class="page-nav" aria-label="Page pagination">${pHtml}${nHtml}</nav>`;
  }

  function diffClass(diff) {
    const d = (diff || "").toLowerCase();
    if (d === "easy") return "tag-emerald";
    if (d === "medium") return "tag-amber";
    return "tag-coral";
  }

  /* ---------------- HOME PAGE ---------------- */
  function renderHome() {
    const catOptions = window.DSA_CATEGORIES.map(c =>
      `<option value="category/${c.id}">${escHtml(c.id)}. ${escHtml(c.name)} (${c.items.length})</option>`
    ).join("");

    const catColorClasses = {
      A: "badge-cobalt",
      B: "badge-emerald",
      C: "badge-coral",
      D: "badge-cobalt",
      E: "badge-emerald",
      F: "badge-coral"
    };

    const cats = window.DSA_CATEGORIES.map(c => `
      <div class="list-card">
        <div class="list-card-icon ${catColorClasses[c.id] || "badge-cobalt"}">${escHtml(c.id)}</div>
        <div class="list-card-body">
          <div class="list-card-head">
            <h3 class="list-card-title"><a href="#category/${c.id}">${escHtml(c.name)}</a></h3>
            <span class="tag-chip tag-emerald">${c.items.length} topics</span>
            <span class="tag-chip tag-cobalt">#${c.items[0].num}–#${c.items[c.items.length - 1].num}</span>
          </div>
          <p class="list-card-desc">${escHtml(c.desc)}</p>
          <div class="list-card-preview">
            ${c.items.slice(0, 4).map(it => `<a href="#ds/${it.id}" class="mini-link">${escHtml(it.title)}</a>`).join("")}
            ${c.items.length > 4 ? `<span class="mini-more">+${c.items.length - 4} more</span>` : ""}
          </div>
        </div>
        <div class="list-card-action">
          <a href="#category/${c.id}" class="btn-coral">Explore →</a>
        </div>
      </div>`).join("");

    return `
      <section class="hero-card">
        <h1 class="hero-title">Data Structures Reference</h1>
        <p class="hero-sub">
          A simple C++17 quick reference covering all 61 data structures — each with an introduction, associated algorithms, clean C++17 code, and practice problems.
        </p>

        <form id="homeSearchForm" class="home-search-bar" role="search">
          <div class="home-search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="homeSearchInput" type="search" placeholder="Search data structure or algorithm..." autocomplete="off" />
          </div>
          <div class="home-search-select-wrap">
            <select id="homeCategorySelect" aria-label="Jump to category">
              <option value="">All Categories (61)</option>
              ${catOptions}
            </select>
          </div>
          <button type="submit" class="btn-coral btn-search">Search</button>
        </form>
      </section>

      <section class="results-section">
        <div class="results-header">
          <div class="results-header-left">
            <h2>All Categories</h2>
            <span class="count-box">61 data structures</span>
          </div>
          <a href="#ds/arrays" class="mini-cta">Start with #1 Arrays →</a>
        </div>
        <div class="list-stack">${cats}</div>
      </section>
    `;
  }

  /* ---------------- CATEGORY OVERVIEW ---------------- */
  function renderCategory(catId) {
    const cat = window.DSA_CATEGORIES.find(c => c.id === catId);
    if (!cat) return `<div class="empty-state">Category not found.</div>`;

    const cards = cat.items.map(it => {
      const data = window.DSA_DATA.ds[it.id];
      const algCount = data && data.algorithms ? data.algorithms.length : 0;
      const probCount = data && data.problems ? data.problems.length : 0;
      return `
        <div class="list-card">
          <div class="list-card-icon badge-sand">#${it.num}</div>
          <div class="list-card-body">
            <div class="list-card-head">
              <h3 class="list-card-title"><a href="#ds/${it.id}">${escHtml(it.title)}</a></h3>
              <span class="tag-chip tag-cobalt">${algCount} algorithms</span>
              <span class="tag-chip tag-emerald">${probCount} problems</span>
            </div>
            <p class="list-card-desc">${escHtml(data ? data.shortDesc : "")}</p>
          </div>
          <div class="list-card-action">
            <a href="#ds/${it.id}" class="btn-coral">Open →</a>
          </div>
        </div>`;
    }).join("");

    return `
      <div class="page-hero">
        <div class="breadcrumb"><a href="#home">Home</a><span>/</span><span>${escHtml(cat.name)}</span></div>
        <div class="page-title-row">
          <span class="page-num-badge">${escHtml(cat.id)}</span>
          <h1 class="page-title">${escHtml(cat.name)}</h1>
          <span class="count-box">${cat.items.length} structures</span>
        </div>
        <p class="page-short-desc">${escHtml(cat.desc)}</p>
      </div>
      <div class="list-stack">${cards}</div>`;
  }

  /* ---------------- DATA STRUCTURE PAGE (EXACTLY 4 SECTIONS) ---------------- */
  function renderDsPage(id) {
    const d = window.DSA_DATA.ds[id];
    if (!d) return `<div class="section-frame empty-state"><h2>Data structure "${escHtml(id)}" not found.</h2></div>`;

    const cat = window.DSA_CATEGORIES.find(c => c.id === d.category);
    const flat = getFlatDsOrder();
    const idx = flat.findIndex(x => x.id === id);
    const prev = idx > 0 ? { href: "#ds/" + flat[idx - 1].id, title: `#${flat[idx - 1].num} ${flat[idx - 1].title}` } : null;
    const next = idx >= 0 && idx < flat.length - 1 ? { href: "#ds/" + flat[idx + 1].id, title: `#${flat[idx + 1].num} ${flat[idx + 1].title}` } : null;

    // 1. Introduction characteristics
    const charsHtml = (d.intro.characteristics || []).length
      ? `<ul>${d.intro.characteristics.map(x => `<li>${formatInline(x)}</li>`).join("")}</ul>`
      : "";

    // 2. Associated Algorithms
    const algsHtml = (d.algorithms || []).map((a, i) => `
      <div class="algo-item">
        <div class="algo-head">
          <h3>${i + 1}. ${escHtml(a.name)}</h3>
          <div class="algo-meta">
            <span class="cx-badge">Time: ${escHtml(a.timeComplexity)}</span>
            <span class="cx-badge cx-space">Space: ${escHtml(a.spaceComplexity)}</span>
          </div>
        </div>
        <p>${formatInline(a.explanation)}</p>
        ${a.pseudocode ? `<div class="pseudo-box"><div class="pseudo-label">Pseudocode</div><pre>${escHtml(a.pseudocode)}</pre></div>` : ""}
      </div>`).join("");

    // 3. C++17 Implementation (one clean block per algorithm)
    const implsHtml = (d.implementations || []).map((im, i) => `
      <div class="impl-item">
        <h3 class="impl-title">${i + 1}. ${escHtml(im.name)}</h3>
        ${renderCodeBlock({
          title: `${d.id}_${i + 1}.cpp`,
          lang: "C++17",
          code: im.code,
          output: im.output || ""
        })}
      </div>`).join("");

    // 4. Related Problems
    const probsHtml = (d.problems || []).map(p => `
      <div class="problem-row">
        <div class="problem-body">
          <div class="problem-head">
            <a href="${escHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="problem-name">${escHtml(p.name)} ↗</a>
            <span class="tag-chip ${diffClass(p.difficulty)}">${escHtml(p.difficulty)}</span>
            <span class="platform-chip">${escHtml(p.platform)}</span>
          </div>
          <p class="problem-desc">${formatInline(p.description)}</p>
        </div>
        <a href="${escHtml(p.url)}" target="_blank" rel="noopener noreferrer" class="btn-outline problem-btn">Solve ↗</a>
      </div>`).join("");

    return `
      <article class="ds-article">
        <header class="page-hero">
          <div class="breadcrumb">
            <a href="#home">Home</a><span>/</span>
            <a href="#category/${escHtml(d.category)}">${escHtml(cat ? cat.name : d.category)}</a><span>/</span>
            <span>${escHtml(d.title)}</span>
          </div>
          <div class="page-title-row">
            <span class="page-num-badge">#${d.num}</span>
            <h1 class="page-title">${escHtml(d.title)}</h1>
          </div>
          <p class="page-short-desc" style="margin-bottom:0">${escHtml(d.shortDesc)}</p>
        </header>

        <nav class="jump-bar" aria-label="Page sections">
          <button class="jump-pill" data-jump="sec-intro">1. Introduction</button>
          <button class="jump-pill" data-jump="sec-algorithms">2. Associated Algorithms</button>
          <button class="jump-pill" data-jump="sec-code">3. C++17 Implementation</button>
          <button class="jump-pill" data-jump="sec-problems">4. Related Problems</button>
        </nav>

        <!-- 1. Introduction -->
        <section id="sec-intro" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">01</span>
            <h2>Introduction</h2>
          </div>
          <p>${formatInline(d.intro.what)}</p>
          <h3>How It Works</h3>
          <p>${formatInline(d.intro.howItWorks)}</p>
          ${charsHtml ? `<h3>Key Characteristics</h3>${charsHtml}` : ""}
          <h3>When &amp; Why to Use It</h3>
          <p>${formatInline(d.intro.whenUsed)}</p>
        </section>

        <!-- 2. Associated Algorithms -->
        <section id="sec-algorithms" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">02</span>
            <h2>Associated Algorithms</h2>
          </div>
          <div class="algo-list">${algsHtml}</div>
        </section>

        <!-- 3. C++17 Implementation -->
        <section id="sec-code" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">03</span>
            <h2>C++17 Implementation</h2>
          </div>
          ${implsHtml}
        </section>

        <!-- 4. Related Problems -->
        <section id="sec-problems" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">04</span>
            <h2>Related Problems</h2>
          </div>
          <div class="problem-list">${probsHtml}</div>
        </section>

        ${renderPagination(prev, next)}
      </article>`;
  }

  window.DSA_RENDER = {
    renderHome,
    renderCategory,
    renderDsPage
  };
})();
