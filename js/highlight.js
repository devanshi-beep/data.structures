/* ==========================================================
   Lightweight Zero-Dependency C++17 Syntax Highlighter
   & Copy-to-Clipboard Helper
   ========================================================== */
(function () {
  const KEYWORDS = new Set([
    "alignas", "alignof", "and", "and_eq", "asm", "auto", "bitand", "bitor",
    "break", "case", "catch", "class", "compl", "const", "constexpr", "const_cast",
    "continue", "decltype", "default", "delete", "do", "dynamic_cast", "else",
    "enum", "explicit", "export", "extern", "false", "for", "friend", "goto",
    "if", "inline", "mutable", "namespace", "new", "noexcept", "not", "not_eq",
    "nullptr", "operator", "or", "or_eq", "private", "protected", "public",
    "reinterpret_cast", "return", "sizeof", "static", "static_assert", "static_cast",
    "struct", "switch", "template", "this", "thread_local", "throw", "true", "try",
    "typedef", "typeid", "typename", "union", "using", "virtual", "volatile", "while"
  ]);

  const TYPES = new Set([
    "bool", "char", "char16_t", "char32_t", "double", "float", "int", "long",
    "short", "signed", "unsigned", "void", "wchar_t", "size_t", "ptrdiff_t",
    "int8_t", "int16_t", "int32_t", "int64_t", "uint8_t", "uint16_t", "uint32_t",
    "uint64_t", "std", "string", "vector", "array", "deque", "list", "forward_list",
    "stack", "queue", "priority_queue", "set", "multiset", "map", "multimap",
    "unordered_set", "unordered_multiset", "unordered_map", "unordered_multimap",
    "bitset", "pair", "tuple", "unique_ptr", "shared_ptr", "weak_ptr", "function",
    "iterator", "const_iterator", "ostream", "istream", "stringstream", "greater",
    "less", "hash", "runtime_error", "out_of_range", "invalid_argument", "logic_error"
  ]);

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlightCpp(code) {
    const src = String(code || "");
    const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^\s*#[a-zA-Z_]+[^\n]*|\b0[xX][0-9a-fA-F']+\b|\b\d+(?:\.\d+)?[uUlLfF]*\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm;

    let out = "";
    let last = 0;
    let m;
    while ((m = re.exec(src)) !== null) {
      out += escHtml(src.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith("//") || tok.startsWith("/*")) {
        out += '<span class="tok-com">' + escHtml(tok) + "</span>";
      } else if (tok[0] === '"' || tok[0] === "'") {
        out += '<span class="tok-str">' + escHtml(tok) + "</span>";
      } else if (tok.trimStart()[0] === "#") {
        out += '<span class="tok-pp">' + escHtml(tok) + "</span>";
      } else if (/^\d/.test(tok)) {
        out += '<span class="tok-num">' + escHtml(tok) + "</span>";
      } else if (KEYWORDS.has(tok)) {
        out += '<span class="tok-kw">' + escHtml(tok) + "</span>";
      } else if (TYPES.has(tok)) {
        out += '<span class="tok-ty">' + escHtml(tok) + "</span>";
      } else {
        const nextChar = src[re.lastIndex];
        if (nextChar === "(") {
          out += '<span class="tok-fn">' + escHtml(tok) + "</span>";
        } else {
          out += escHtml(tok);
        }
      }
      last = re.lastIndex;
    }
    out += escHtml(src.slice(last));
    return out;
  }

  let codeIdCounter = 0;
  window.__DSA_CODE_STORE = {};

  function renderCodeBlock(opts) {
    const id = "cb_" + (++codeIdCounter);
    const title = opts.title || "solution.cpp";
    const lang = opts.lang || "C++17";
    const code = opts.code || "";
    const output = opts.output || "";
    window.__DSA_CODE_STORE[id] = code;

    const outHtml = output
      ? `<div class="code-output">
          <div class="code-output-label">5. Sample Output (Verified with g++)</div>
          <pre>${escHtml(output)}</pre>
        </div>`
      : "";

    return `
      <div class="code-block">
        <div class="code-header">
          <div class="code-title">
            <span class="code-lang">${escHtml(lang)}</span>
            <span>${escHtml(title)}</span>
          </div>
          <button class="copy-btn" data-copy-id="${id}" type="button">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy Code</span>
          </button>
        </div>
        <pre><code>${highlightCpp(code)}</code></pre>
        ${outHtml}
      </div>`;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-copy-id]");
    if (!btn) return;
    const code = window.__DSA_CODE_STORE[btn.getAttribute("data-copy-id")];
    if (code == null) return;
    copyText(code).then(function () {
      const span = btn.querySelector("span");
      btn.classList.add("copied");
      if (span) span.textContent = "Copied!";
      setTimeout(function () {
        btn.classList.remove("copied");
        if (span) span.textContent = "Copy Code";
      }, 1600);
    });
  });

  window.DSA_HIGHLIGHT = { escHtml, highlightCpp, renderCodeBlock };
})();
