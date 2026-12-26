/* ==========================================================
   Page Renderers: Home, Category, DS Page, STL Page, Comparisons
   ========================================================== */
(function () {
  const { escHtml, renderCodeBlock } = window.DSA_HIGHLIGHT;

  function listItems(arr) {
    if (!arr || !arr.length) return "<p>—</p>";
    return "<ul>" + arr.map(x => `<li>${formatInline(x)}</li>`).join("") + "</ul>";
  }

  function formatInline(text) {
    return escHtml(text || "")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function renderCodeGuide(guide, codeOpts) {
    if (!guide) {
      return renderCodeBlock(codeOpts);
    }
    const approachHtml = (guide.approach || []).length
      ? `<ol class="cg-steps">${guide.approach.map(x => `<li>${formatInline(x)}</li>`).join("")}</ol>`
      : "";
    const expHtml = (guide.explanation || []).length
      ? `<div class="walkthrough-list">${guide.explanation.map(x => `
          <div class="walkthrough-item">
            <strong><code>${escHtml(x.line || "")}</code></strong>
            <span>${formatInline(x.note || "")}</span>
          </div>`).join("")}</div>`
      : "";
    const dryHtml = (guide.dryRun || []).length
      ? `<div class="table-wrap"><table>
          <thead><tr><th>Step</th><th>What Happens</th></tr></thead>
          <tbody>${guide.dryRun.map(r => `<tr><td><strong>${escHtml(r.step)}</strong></td><td>${formatInline(r.detail)}</td></tr>`).join("")}</tbody>
        </table></div>`
      : "";

    return `
      <div class="code-guide">
        <div class="info-grid" style="margin-top:0">
          <div class="info-card">
            <h4>1. Problem</h4>
            <p>${formatInline(guide.problem)}</p>
          </div>
          <div class="info-card amber">
            <h4>2. Approach</h4>
            ${approachHtml}
          </div>
        </div>
        <h4 class="cg-subhead">3. Easy C++ Code</h4>
        ${renderCodeBlock(codeOpts)}
        ${expHtml ? `<h4 class="cg-subhead">4. Explanation</h4>${expHtml}` : ""}
        ${dryHtml ? `<h4 class="cg-subhead">6. Dry Run</h4>${dryHtml}` : ""}
        ${guide.timeComplexity ? `<div class="callout" style="margin-top:12px"><strong>7. Time Complexity:</strong> ${formatInline(guide.timeComplexity)}</div>` : ""}
      </div>`;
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

    const stlPreview = window.DSA_STL_LIST.map(s =>
      `<a href="#stl/${s.id}" class="tag-link">${escHtml(s.title)}</a>`
    ).join("");

    const compPreview = window.DSA_COMP_LIST.slice(0, 6).map(c =>
      `<div class="list-card list-card-compact">
        <div class="list-card-icon badge-sand">VS</div>
        <div class="list-card-body">
          <h3 class="list-card-title"><a href="#comp/${c.id}">${escHtml(c.title)}</a></h3>
          <p class="list-card-desc">Side-by-side differences, complexities, and when to choose each.</p>
        </div>
        <div class="list-card-action">
          <a href="#comp/${c.id}" class="btn-outline">Compare →</a>
        </div>
      </div>`
    ).join("");

    return `
      <section class="hero-card">
        <h1 class="hero-title">Master Every Data Structure</h1>
        <p class="hero-sub">
          Simple C++17 educational reference covering all 61 data structures, 18 STL containers, and 13 comparisons — with explanations, CRUD operations, dry runs, and easy code.
        </p>

        <form id="homeSearchForm" class="home-search-bar" role="search">
          <div class="home-search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>
            <input id="homeSearchInput" type="search" placeholder="Search data structure (e.g. Linked List, AVL, Trie, LRU)..." autocomplete="off" />
          </div>
          <div class="home-search-select-wrap">
            <select id="homeCategorySelect" aria-label="Jump to category">
              <option value="">All Categories (61)</option>
              ${catOptions}
              <option value="stl-overview">C++17 STL Mastery (18)</option>
              <option value="comparisons-overview">Comparisons (13)</option>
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
            <span class="count-box">18 STL</span>
            <span class="count-box">13 comparisons</span>
          </div>
          <a href="#ds/arrays" class="mini-cta">Start with #1 Arrays →</a>
        </div>
        <div class="list-stack">${cats}</div>
      </section>

      <section class="section-frame">
        <div class="section-frame-head">
          <div class="results-header-left">
            <h2>C++17 STL Mastery</h2>
            <span class="count-box">18 containers</span>
          </div>
          <a href="#stl-overview" class="btn-outline">View all 18 →</a>
        </div>
        <p class="section-lead">Easy examples, CRUD operations, iterators, traversal, member functions, and complexities.</p>
        <div class="tag-row">${stlPreview}</div>
      </section>

      <section class="results-section">
        <div class="results-header">
          <div class="results-header-left">
            <h2>Key Comparisons</h2>
            <span class="count-box">13 comparisons</span>
          </div>
          <a href="#comparisons-overview" class="btn-outline">View all 13 →</a>
        </div>
        <div class="list-stack">${compPreview}</div>
      </section>
    `;
  }

  /* ---------------- CATEGORY OVERVIEW ---------------- */
  function renderCategory(catId) {
    const cat = window.DSA_CATEGORIES.find(c => c.id === catId);
    if (!cat) return `<div class="empty-state">Category not found.</div>`;
    const cards = cat.items.map(it => {
      const data = window.DSA_DATA.ds[it.id];
      const hasStl = data && data.implementation && data.implementation.stlApplicable;
      return `
        <div class="list-card">
          <div class="list-card-icon badge-sand">#${it.num}</div>
          <div class="list-card-body">
            <div class="list-card-head">
              <h3 class="list-card-title"><a href="#ds/${it.id}">${escHtml(it.title)}</a></h3>
              <span class="tag-chip tag-emerald">From Scratch</span>
              ${hasStl ? `<span class="tag-chip tag-cobalt">STL</span>` : ""}
            </div>
            <p class="list-card-desc">${escHtml(data ? data.shortDesc : "Detailed guide, CRUD dry run, and easy C++ implementation.")}</p>
          </div>
          <div class="list-card-action">
            <a href="#ds/${it.id}" class="btn-coral">Study →</a>
          </div>
        </div>`;
    }).join("");

    return `
      <div class="page-hero">
        <div class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Category ${escHtml(cat.id)}</span></div>
        <div class="page-title-row">
          <span class="page-num-badge">${escHtml(cat.id)}</span>
          <h1 class="page-title">${escHtml(cat.name)}</h1>
          <span class="count-box">${cat.items.length} structures</span>
        </div>
        <p class="page-short-desc">${escHtml(cat.desc)}</p>
      </div>
      <div class="list-stack">${cards}</div>`;
  }

  /* ---------------- STL OVERVIEW ---------------- */
  function renderStlOverview() {
    const cards = window.DSA_STL_LIST.map((s, i) => {
      const d = window.DSA_DATA.stl[s.id];
      return `
        <a href="#stl/${s.id}" class="topic-card">
          <div class="topic-card-top">
            <span class="nav-num">S${i + 1}</span>
            <span class="pill pill-soft">${escHtml(d ? d.header : "<stl>")}</span>
          </div>
          <h3><code>${escHtml(s.title)}</code></h3>
          <p>${escHtml(d ? d.shortDesc : "C++17 STL container reference and CRUD code.")}</p>
        </a>`;
    }).join("");

    return `
      <div class="page-hero">
        <div class="breadcrumb"><a href="#home">Home</a><span>/</span><span>C++17 STL Mastery</span></div>
        <div class="page-title-row">
          <span class="page-num-badge">STL</span>
          <h1 class="page-title">C++17 STL Containers Mastery</h1>
        </div>
        <p class="page-short-desc">Complete guide to all 18 core C++17 STL containers: initialization, CRUD operations, iterators, traversal, key member functions, complexities, interview use cases, and when to prefer STL vs building from scratch.</p>
      </div>
      <div class="section-frame">
        <div class="topic-grid">${cards}</div>
      </div>`;
  }

  /* ---------------- COMPARISONS OVERVIEW ---------------- */
  function renderCompOverview() {
    const cards = window.DSA_COMP_LIST.map((c, i) => {
      const d = window.DSA_DATA.comparisons[c.id];
      return `
        <a href="#comp/${c.id}" class="topic-card">
          <div class="topic-card-top">
            <span class="nav-num">C${i + 1}</span>
            <span class="pill pill-amber">VS</span>
          </div>
          <h3>${escHtml(c.title)}</h3>
          <p>${escHtml(d ? d.summary : "Detailed comparison of differences, complexities, and CRUD operations.")}</p>
        </a>`;
    }).join("");

    return `
      <div class="page-hero">
        <div class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Comparisons</span></div>
        <div class="page-title-row">
          <span class="page-num-badge">VS</span>
          <h1 class="page-title">Related Data Structure Comparisons</h1>
        </div>
        <p class="page-short-desc">13 essential side-by-side comparisons clarifying performance trade-offs, memory layouts, CRUD behavior, and practical decision rules.</p>
      </div>
      <div class="section-frame">
        <div class="topic-grid">${cards}</div>
      </div>`;
  }

  /* ---------------- DATA STRUCTURE PAGE ---------------- */
  function renderDsPage(id) {
    const d = window.DSA_DATA.ds[id];
    if (!d) return `<div class="section-frame empty-state"><h2>Data structure "${escHtml(id)}" not loaded.</h2></div>`;

    const cat = window.DSA_CATEGORIES.find(c => c.id === d.category);
    const flat = getFlatDsOrder();
    const idx = flat.findIndex(x => x.id === id);
    const prev = idx > 0 ? { href: "#ds/" + flat[idx - 1].id, title: `#${flat[idx - 1].num} ${flat[idx - 1].title}` } : null;
    const next = idx >= 0 && idx < flat.length - 1 ? { href: "#ds/" + flat[idx + 1].id, title: `#${flat[idx + 1].num} ${flat[idx + 1].title}` } : { href: "#stl-overview", title: "C++17 STL Mastery" };

    const dryRows = (d.crud.dryRun || []).map(r => `
      <tr>
        <td><strong>${escHtml(r.step)}</strong></td>
        <td><code>${escHtml(r.operation)}</code></td>
        <td><code style="color:var(--text)">${escHtml(r.state)}</code></td>
      </tr>`).join("");

    const limitations = (d.crud.specialCases && d.crud.specialCases.limitations || []).map(l => `
      <div class="limitation-item">
        <div class="limitation-item-head">
          <span>${escHtml(l.title)}</span>
          <span class="cx-badge">${escHtml(l.complexity)}</span>
        </div>
        <p style="margin:0 0 4px;font-size:.85rem">${formatInline(l.explanation)}</p>
        <p style="margin:0;font-size:.84rem;color:var(--text)"><strong>How to handle:</strong> ${formatInline(l.workaround)}</p>
      </div>`).join("");

    const walkthrough = (d.implementation.codeSections || []).map(s => `
      <div class="walkthrough-item">
        <strong>${escHtml(s.title)}</strong>
        <span>${formatInline(s.explanation)}</span>
      </div>`).join("");

    const stlSection = d.implementation.stlApplicable && d.implementation.stlCode
      ? `
        <h3>Equivalent C++ STL Example: <code>${escHtml(d.implementation.stlName || "STL")}</code></h3>
        <p>${formatInline(d.implementation.stlNote || "")}</p>
        ${renderCodeGuide(d.implementation.stlGuide, {
          title: `${d.id}_stl.cpp`,
          lang: "Easy C++ STL",
          code: d.implementation.stlCode,
          output: d.implementation.stlOutput || ""
        })}
        ${d.implementation.stlHighlights && d.implementation.stlHighlights.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>STL Aspect</th><th>Usage &amp; Behavior</th></tr></thead>
              <tbody>
                ${d.implementation.stlHighlights.map(h => `<tr><td><strong>${escHtml(h.aspect)}</strong></td><td>${formatInline(h.detail)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>` : ""}`
      : `<div class="callout"><strong>No Direct Single STL Equivalent:</strong> ${formatInline(d.implementation.stlNote || "This structure is typically implemented from scratch in C++ or composed from simple containers.")}</div>`;

    const cxRows = (d.complexity.rows || []).map(r => `
      <tr>
        <td><strong>${escHtml(r.op)}</strong></td>
        <td><span class="cx-badge">${escHtml(r.best)}</span></td>
        <td><span class="cx-badge">${escHtml(r.avg)}</span></td>
        <td><span class="cx-badge">${escHtml(r.worst)}</span></td>
        <td><span class="cx-badge">${escHtml(r.space)}</span></td>
        <td>${formatInline(r.why)}</td>
      </tr>`).join("");

    return `
      <article class="ds-article">
        <header class="page-hero">
          <div class="breadcrumb">
            <a href="#home">Home</a><span>/</span>
            <a href="#category/${escHtml(d.category)}">${escHtml(d.category)}. ${escHtml(cat ? cat.name : "")}</a><span>/</span>
            <span>${escHtml(d.title)}</span>
          </div>
          <div class="page-title-row">
            <span class="page-num-badge">#${d.num}</span>
            <h1 class="page-title">${escHtml(d.title)}</h1>
          </div>
          <p class="page-short-desc">${escHtml(d.shortDesc)}</p>
          <div class="relationship-box">
            <strong>Family &amp; Relationship:</strong>
            <span>${formatInline(d.parentRelationship)}</span>
          </div>
          <div class="tag-row">
            ${(d.tags || []).map(t => `<span class="pill pill-soft">${escHtml(t)}</span>`).join("")}
            <span class="pill pill-amber">CRUD + Complete C++17</span>
          </div>
        </header>

        <nav class="jump-bar" aria-label="Section shortcuts">
          <button class="jump-pill" data-jump="sec-intro">3.1 Introduction</button>
          <button class="jump-pill" data-jump="sec-working">3.2 Internal Working</button>
          <button class="jump-pill" data-jump="sec-crud">3.3 CRUD &amp; Dry Run</button>
          <button class="jump-pill" data-jump="sec-impl">3.4 C++17 Implementation</button>
          <button class="jump-pill" data-jump="sec-complexity">3.5 Complexity</button>
          <button class="jump-pill" data-jump="sec-uses">3.6 Practical Uses</button>
        </nav>

        <!-- 3.1 Introduction -->
        <section id="sec-intro" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.1</span>
            <h2>Introduction</h2>
          </div>
          <h3>What is ${escHtml(d.title)}?</h3>
          <p>${formatInline(d.intro.what)}</p>
          <div class="info-grid">
            <div class="info-card"><h4>Purpose</h4><p>${formatInline(d.intro.purpose)}</p></div>
            <div class="info-card"><h4>Why It Was Developed</h4><p>${formatInline(d.intro.whyDeveloped)}</p></div>
            <div class="info-card"><h4>Problem It Solves</h4><p>${formatInline(d.intro.problemSolved)}</p></div>
          </div>
          <div class="info-grid">
            <div class="info-card"><h4>Where It Is Used</h4>${listItems(d.intro.whereUsed)}</div>
            <div class="info-card good"><h4>✓ When to Use</h4>${listItems(d.intro.whenToUse)}</div>
            <div class="info-card bad"><h4>✕ When to Avoid</h4>${listItems(d.intro.whenToAvoid)}</div>
          </div>
        </section>

        <!-- 3.2 Internal Working -->
        <section id="sec-working" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.2</span>
            <h2>Internal Working</h2>
          </div>
          <p>${formatInline(d.internalWorking.overview)}</p>
          <div class="info-grid">
            <div class="info-card"><h4>Memory Layout</h4><p>${formatInline(d.internalWorking.memoryLayout)}</p></div>
            <div class="info-card"><h4>Organization</h4><p>${formatInline(d.internalWorking.organization)}</p></div>
            <div class="info-card"><h4>Access Mechanism</h4><p>${formatInline(d.internalWorking.accessMechanism)}</p></div>
            <div class="info-card"><h4>Memory Allocation</h4><p>${formatInline(d.internalWorking.allocation)}</p></div>
          </div>
          ${d.internalWorking.pointersRefs ? `<div class="info-card amber" style="margin-top:12px"><h4>Pointers &amp; References</h4><p>${formatInline(d.internalWorking.pointersRefs)}</p></div>` : ""}
          <h3>Key Properties &amp; Rules</h3>
          ${listItems(d.internalWorking.properties)}
          <div class="ascii-box">
            <div class="ascii-label">Visual Memory &amp; Structure Diagram</div>
            <pre>${escHtml(d.internalWorking.diagram)}</pre>
          </div>
        </section>

        <!-- 3.3 Mandatory CRUD Operations -->
        <section id="sec-crud" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.3</span>
            <h2>Mandatory CRUD Operations</h2>
          </div>
          <div class="crud-grid">
            <div class="crud-card">
              <span class="crud-badge crud-c">C · CREATE</span>
              <p>${formatInline(d.crud.create.summary)}</p>
              ${listItems(d.crud.create.details)}
            </div>
            <div class="crud-card">
              <span class="crud-badge crud-r">R · READ</span>
              <p>${formatInline(d.crud.read.summary)}</p>
              ${listItems(d.crud.read.details)}
            </div>
            <div class="crud-card">
              <span class="crud-badge crud-u">U · UPDATE</span>
              <p>${formatInline(d.crud.update.summary)}</p>
              ${listItems(d.crud.update.details)}
            </div>
            <div class="crud-card">
              <span class="crud-badge crud-d">D · DELETE</span>
              <p>${formatInline(d.crud.deleteOp.summary)}</p>
              ${listItems(d.crud.deleteOp.details)}
            </div>
          </div>

          <h3>E. Step-by-Step CRUD Dry Run (10, 20, 30, 40, 50 → Read → Update 30→35 → Delete 20)</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Step</th><th>Operation</th><th>Intermediate State</th></tr></thead>
              <tbody>${dryRows}</tbody>
            </table>
          </div>

          <h3>F. Complete Executable CRUD C++17 Program</h3>
          <p>The full compilable class implementing <code>create</code> / <code>insert</code> / <code>read</code> / <code>search</code> / <code>update</code> / <code>deleteElement</code> / <code>display</code> with edge-case checks, proper memory cleanup, and <code>main()</code> demonstration is right below in <a href="#sec-impl" data-jump="sec-impl"><strong>Section 3.4 Complete C++17 Implementation</strong></a>.</p>

          <h3>G. Special Cases &amp; Limitations</h3>
          <div class="callout"><strong>Important:</strong> ${formatInline(d.crud.specialCases.summary)}</div>
          ${limitations}
        </section>

        <!-- 3.4 Complete C++17 Implementation -->
        <section id="sec-impl" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.4</span>
            <h2>Easy C++ Implementation</h2>
          </div>
          <h3>Beginner-Friendly From-Scratch C++ Code</h3>
          ${renderCodeGuide(d.implementation.codeGuide, {
            title: `${d.id}.cpp`,
            lang: "Easy C++",
            code: d.implementation.scratchCode,
            output: d.implementation.scratchOutput || ""
          })}

          ${walkthrough ? `<h3>Quick Section Overview</h3><div class="walkthrough-list">${walkthrough}</div>` : ""}

          ${stlSection}
        </section>

        <!-- 3.5 Complexity -->
        <section id="sec-complexity" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.5</span>
            <h2>Time &amp; Space Complexity</h2>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Operation</th><th>Best Case</th><th>Average Case</th><th>Worst Case</th><th>Space</th><th>Why?</th>
                </tr>
              </thead>
              <tbody>${cxRows}</tbody>
            </table>
          </div>
          ${d.complexity.note ? `<div class="callout"><strong>Note:</strong> ${formatInline(d.complexity.note)}</div>` : ""}
        </section>

        <!-- 3.6 Practical Uses -->
        <section id="sec-uses" class="doc-section">
          <div class="doc-section-header">
            <span class="sec-num">3.6</span>
            <h2>Practical Uses &amp; Applications</h2>
          </div>
          <div class="info-grid">
            <div class="info-card"><h4>Real-World Applications</h4>${listItems(d.practicalUses.realWorld)}</div>
            <div class="info-card"><h4>Programming Applications</h4>${listItems(d.practicalUses.programming)}</div>
            <div class="info-card"><h4>Competitive Programming</h4>${listItems(d.practicalUses.competitive)}</div>
            <div class="info-card"><h4>Technical Interviews</h4>${listItems(d.practicalUses.interviews)}</div>
            <div class="info-card"><h4>Key Algorithms</h4>${listItems(d.practicalUses.algorithms)}</div>
            <div class="info-card amber"><h4>Classic Practice Problems</h4>${listItems(d.practicalUses.problems)}</div>
          </div>
        </section>

        ${renderPagination(prev, next)}
      </article>`;
  }

  /* ---------------- STL CONTAINER PAGE ---------------- */
  function renderStlPage(id) {
    const s = window.DSA_DATA.stl[id];
    if (!s) return `<div class="section-frame empty-state"><h2>STL container "${escHtml(id)}" not loaded.</h2></div>`;

    const idx = window.DSA_STL_LIST.findIndex(x => x.id === id);
    const prev = idx > 0 ? { href: "#stl/" + window.DSA_STL_LIST[idx - 1].id, title: window.DSA_STL_LIST[idx - 1].title } : { href: "#ds/lfu-cache", title: "#61 LFU Cache" };
    const next = idx < window.DSA_STL_LIST.length - 1 ? { href: "#stl/" + window.DSA_STL_LIST[idx + 1].id, title: window.DSA_STL_LIST[idx + 1].title } : { href: "#comparisons-overview", title: "Comparisons" };

    const methodRows = (s.methods || []).map(m => `
      <tr>
        <td><code>${escHtml(m.name)}</code></td>
        <td>${formatInline(m.purpose)}</td>
        <td><span class="cx-badge">${escHtml(m.complexity)}</span></td>
      </tr>`).join("");

    const cxRows = (s.complexities || []).map(r => `
      <tr>
        <td><strong>${escHtml(r.op)}</strong></td>
        <td><span class="cx-badge">${escHtml(r.time)}</span></td>
        <td>${formatInline(r.note)}</td>
      </tr>`).join("");

    return `
      <article class="ds-article">
        <header class="page-hero">
          <div class="breadcrumb">
            <a href="#home">Home</a><span>/</span>
            <a href="#stl-overview">STL Mastery</a><span>/</span>
            <span>${escHtml(s.title)}</span>
          </div>
          <div class="page-title-row">
            <span class="page-num-badge">STL</span>
            <h1 class="page-title"><code>${escHtml(s.title)}</code></h1>
          </div>
          <p class="page-short-desc">${escHtml(s.shortDesc)}</p>
          <div class="tag-row">
            <span class="pill pill-purple">Header: ${escHtml(s.header)}</span>
            <span class="pill pill-soft">${escHtml(s.underlying)}</span>
            <span class="pill pill-amber">C++17 Complete</span>
          </div>
        </header>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">01</span><h2>Declaration, Initialization &amp; Underlying Structure</h2></div>
          <p>${formatInline(s.overview)}</p>
          <div class="callout"><strong>From Scratch vs STL:</strong> ${formatInline(s.scratchVsStl)}</div>
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">02</span><h2>CRUD Operations &amp; Iterators</h2></div>
          <div class="crud-grid">
            <div class="crud-card"><span class="crud-badge crud-c">C · CREATE</span><p>${formatInline(s.crud.create)}</p></div>
            <div class="crud-card"><span class="crud-badge crud-r">R · READ</span><p>${formatInline(s.crud.read)}</p></div>
            <div class="crud-card"><span class="crud-badge crud-u">U · UPDATE</span><p>${formatInline(s.crud.update)}</p></div>
            <div class="crud-card"><span class="crud-badge crud-d">D · DELETE</span><p>${formatInline(s.crud.deleteOp)}</p></div>
          </div>
          <div class="info-grid">
            <div class="info-card"><h4>Iterators</h4><p>${formatInline(s.iterators)}</p></div>
            <div class="info-card"><h4>Traversal</h4><p>${formatInline(s.traversal)}</p></div>
          </div>
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">03</span><h2>Easy C++ STL Example</h2></div>
          ${renderCodeGuide(s.codeGuide, {
            title: `${s.id}.cpp`,
            lang: "Easy C++ STL",
            code: s.code,
            output: s.output || ""
          })}
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">04</span><h2>Important Member Functions &amp; Complexities</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Member Function</th><th>Purpose</th><th>Complexity</th></tr></thead>
              <tbody>${methodRows}</tbody>
            </table>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Operation</th><th>Time Complexity</th><th>Notes</th></tr></thead>
              <tbody>${cxRows}</tbody>
            </table>
          </div>
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">05</span><h2>Interview Use Cases</h2></div>
          ${listItems(s.interviewUses)}
        </section>

        ${renderPagination(prev, next)}
      </article>`;
  }

  /* ---------------- COMPARISON PAGE ---------------- */
  function renderCompPage(id) {
    const c = window.DSA_DATA.comparisons[id];
    if (!c) return `<div class="section-frame empty-state"><h2>Comparison "${escHtml(id)}" not loaded.</h2></div>`;

    const idx = window.DSA_COMP_LIST.findIndex(x => x.id === id);
    const prev = idx > 0 ? { href: "#comp/" + window.DSA_COMP_LIST[idx - 1].id, title: window.DSA_COMP_LIST[idx - 1].title } : { href: "#stl-overview", title: "STL Mastery" };
    const next = idx < window.DSA_COMP_LIST.length - 1 ? { href: "#comp/" + window.DSA_COMP_LIST[idx + 1].id, title: window.DSA_COMP_LIST[idx + 1].title } : null;

    const rows = (c.table || []).map(r => `
      <tr>
        <td><strong>${escHtml(r.aspect)}</strong></td>
        <td>${formatInline(r.left)}</td>
        <td>${formatInline(r.right)}</td>
      </tr>`).join("");

    return `
      <article class="ds-article">
        <header class="page-hero">
          <div class="breadcrumb">
            <a href="#home">Home</a><span>/</span>
            <a href="#comparisons-overview">Comparisons</a><span>/</span>
            <span>${escHtml(c.title)}</span>
          </div>
          <h1 class="page-title">${escHtml(c.title)}</h1>
          <p class="page-short-desc">${escHtml(c.summary)}</p>
          <div class="vs-header">
            <div class="vs-pill-card">${escHtml(c.leftName)}</div>
            <div class="vs-badge">VS</div>
            <div class="vs-pill-card">${escHtml(c.rightName)}</div>
          </div>
        </header>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">01</span><h2>Side-by-Side Comparison</h2></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Aspect</th><th>${escHtml(c.leftName)}</th><th>${escHtml(c.rightName)}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">02</span><h2>Advantages &amp; Disadvantages</h2></div>
          <div class="info-grid">
            <div class="info-card good"><h4>${escHtml(c.leftName)} — Pros</h4>${listItems(c.leftPros)}</div>
            <div class="info-card bad"><h4>${escHtml(c.leftName)} — Cons</h4>${listItems(c.leftCons)}</div>
            <div class="info-card good"><h4>${escHtml(c.rightName)} — Pros</h4>${listItems(c.rightPros)}</div>
            <div class="info-card bad"><h4>${escHtml(c.rightName)} — Cons</h4>${listItems(c.rightCons)}</div>
          </div>
        </section>

        <section class="doc-section">
          <div class="doc-section-header"><span class="sec-num">03</span><h2>When to Choose Each</h2></div>
          <div class="info-grid">
            <div class="info-card amber"><h4>Choose ${escHtml(c.leftName)} When…</h4>${listItems(c.chooseLeft)}</div>
            <div class="info-card"><h4>Choose ${escHtml(c.rightName)} When…</h4>${listItems(c.chooseRight)}</div>
          </div>
          ${c.practicalNote ? `<div class="callout" style="margin-top:14px"><strong>Practical Takeaway:</strong> ${formatInline(c.practicalNote)}</div>` : ""}
        </section>

        ${renderPagination(prev, next)}
      </article>`;
  }

  window.DSA_RENDER = {
    renderHome,
    renderCategory,
    renderStlOverview,
    renderCompOverview,
    renderDsPage,
    renderStlPage,
    renderCompPage
  };
})();
