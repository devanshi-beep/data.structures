window.DSA_REGISTER_DS({
  "id": "suffix-array",
  "num": 58,
  "category": "F",
  "title": "Suffix Array",
  "shortDesc": "Sorted array of all suffix starting indices paired with Kasai's LCP array for compact O(|P| log n) substring search.",
  "parentRelationship": "Space-saving array alternative to **Suffix Tree** (#59). Uses `5×–10×` less memory and dramatically better cache locality while supporting nearly all string-index tasks.",
  "tags": [
    "Strings",
    "LCP Array",
    "Kasai",
    "Binary Search",
    "Bioinformatics"
  ],
  "intro": {
    "what": "A **Suffix Array (`SA`)** for a string `S` of length `n` is a permutation of `{0, 1, ..., n - 1}` ordered lexicographically by the corresponding suffix `S[i..n-1]`. Paired with Kasai's **LCP (Longest Common Prefix) array**, it powers fast substring search, distinct-substring counting, and repeat detection.",
    "purpose": "To provide full-text substring indexing in compact contiguous arrays instead of pointer-heavy suffix trees.",
    "whyDeveloped": "Introduced by Udi Manber and Gene Myers in 1990 specifically to replace memory-hungry suffix trees when indexing large genomes and documents.",
    "problemSolved": "Answers arbitrary substring existence and occurrence queries in `O(|P| log n)` using only `O(n)` integer memory (`4n` bytes for `SA` + `4n` bytes for `LCP`).",
    "whereUsed": [
      "Burrows–Wheeler Transform (bzip2) and FM-Index genome aligners (Bowtie, BWA)",
      "Full-text search engines and plagiarism detectors",
      "Competitive programming string problems (distinct substrings, LCS, repeated substrings)"
    ],
    "whenToUse": [
      "Text is mostly static and you will run many substring queries",
      "Memory is too tight for a full Suffix Tree",
      "You need distinct substring counts or longest repeated substring via LCP"
    ],
    "whenToAvoid": [
      "Text changes character-by-character frequently (rebuild costs `O(n log^2 n)` or `O(n log n)`)",
      "Single substring search on a one-off string (use KMP / Z-algorithm in `O(n + m)`)",
      "Strict `O(|P|)` query time without the `log n` factor is mandatory (use a Suffix Tree)"
    ]
  },
  "internalWorking": {
    "overview": "**Prefix-doubling** sorts suffixes iteratively by prefixes of length `1, 2, 4, ..., 2^k`. At each round, suffix `i` is ranked by the pair `(rank[i], rank[i + step])`. Once `SA` is built, **Kasai's algorithm** computes `lcp[inv[i]]` in `O(n)` total time by observing that advancing from text position `i` to `i + 1` decreases the LCP by at most `1`.",
    "memoryLayout": "Three contiguous structures: the original `std::string text`, `std::vector<int> sa` (size `n`), and `std::vector<int> lcp` (size `n`).",
    "organization": "Every substring of `text` is a prefix of at least one suffix, so all occurrences of a pattern `P` occupy one **contiguous range** inside `SA`.",
    "accessMechanism": "Binary search `SA` comparing `pattern` against `text.substr(sa[mid])` without ever allocating substrings during comparisons.",
    "properties": [
      "All occurrences of any pattern `P` lie in a contiguous slice `[start, end)` of `SA`",
      "Distinct substrings = `n(n+1)/2 - sum(lcp)`",
      "Longest repeated substring = `max(lcp)`",
      "Kasai's LCP runs strictly in **O(n)** because `k` increments at most `2n` times total",
      "Static structure: any text mutation requires rebuilding `SA` and `LCP`"
    ],
    "allocation": "Flat `std::vector<int>` allocations; zero per-character nodes or pointers.",
    "pointersRefs": "Pure integer indices into `text` and `sa`.",
    "diagram": "text = \"banana\"  (n = 6)\n\n  i   SA[i]   LCP[i]   Suffix\n  ---------------------------\n  0     5       0      \"a\"\n  1     3       1      \"ana\"\n  2     1       3      \"anana\"\n  3     0       0      \"banana\"\n  4     4       0      \"na\"\n  5     2       2      \"nana\"\n\nDistinct substrings = 6*7/2 - (0+1+3+0+0+2) = 21 - 6 = 15"
  },
  "crud": {
    "create": {
      "summary": "Build `SA` via prefix doubling in `O(n log^2 n)` (or `O(n log n)` with radix sort) and `LCP` via Kasai's algorithm in `O(n)`.",
      "details": [
        "Initial rank is each byte's unsigned value; exits early once all ranks are distinct (`rank[sa[n-1]] == n - 1`)",
        "Kasai builds inverse rank array `inv[sa[i]] = i` to step through suffixes in text order"
      ]
    },
    "read": {
      "summary": "Binary search `SA` for existence (`contains`) or all occurrences (`findAll`) in `O(|P| log n + occ)`.",
      "details": [
        "`comparePrefix` uses `std::string::compare` directly in place — zero temporary substring allocations",
        "`countDistinctSubstrings` sums `lcp` in `O(n)`"
      ]
    },
    "update": {
      "summary": "Mutating the text invalidates suffix ordering; `replaceFirst` edits `text` and triggers a full rebuild.",
      "details": [
        "`append(extra)` similarly concatenates and rebuilds `SA` + `LCP`"
      ]
    },
    "deleteOp": {
      "summary": "`deleteFirst(sub)` erases the substring from `text` and rebuilds `SA` + `LCP`.",
      "details": [
        "Returns `false` immediately if `sub` is not present"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "SuffixArray sa;",
        "state": "text=\"\", sa=[], lcp=[]"
      },
      {
        "step": "2",
        "operation": "sa.build(\"banana\")",
        "state": "SA=[5,3,1,0,4,2], LCP=[0,1,3,0,0,2], distinct=15"
      },
      {
        "step": "3",
        "operation": "contains(\"nan\"), findAll(\"ana\")",
        "state": "nan: yes, ana: [1, 3]"
      },
      {
        "step": "4",
        "operation": "replaceFirst(\"ana\", \"ona\")",
        "state": "text=\"bona\"+\"na\"=\"bonana\", rebuilt SA/LCP"
      },
      {
        "step": "5",
        "operation": "deleteFirst(\"na\")",
        "state": "text=\"bona\", SA=[3,0,2,1], LCP=[0,0,0,0]"
      },
      {
        "step": "6",
        "operation": "countDistinctSubstrings()",
        "state": "4*5/2 - 0 = 10 distinct substrings"
      }
    ],
    "specialCases": {
      "summary": "Static full-text index with high preprocessing cost compared to single-pattern linear matchers.",
      "limitations": [
        {
          "title": "Expensive dynamic edits",
          "explanation": "Changing one character alters the lexicographic order of every suffix starting before it.",
          "workaround": "Batch edits together before calling `rebuild()`, or use dynamic compressed indexes if edits dominate.",
          "complexity": "O(n log^2 n)"
        },
        {
          "title": "Signed char ordering bug",
          "explanation": "Casting `char` directly to `int` yields negative ranks for non-ASCII bytes on platforms with signed `char`.",
          "workaround": "Always cast with `static_cast<unsigned char>(text[i])` during initial ranking.",
          "complexity": "O(1)"
        },
        {
          "title": "Slow `std::sort` vs radix sort on huge `n`",
          "explanation": "Prefix doubling with `std::sort` is `O(n log^2 n)` (fast up to ~`10^5` chars); `SA-IS` reaches `O(n)`.",
          "workaround": "Swap `std::sort` for two-pass counting/radix sort (`O(n log n)`) or `SA-IS` (`O(n)`).",
          "complexity": "O(n log n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <numeric>\n#include <string>\n#include <vector>\n\nclass SuffixArray {\nprivate:\n    std::string text;\n    std::vector<int> sa;  // sorted starting indices of all suffixes\n    std::vector<int> lcp; // lcp[i] = LCP(sa[i], sa[i-1]), lcp[0] = 0\n\n    // Prefix-doubling construction in O(n log^2 n)\n    void buildSA() {\n        int n = static_cast<int>(text.size());\n        sa.resize(n);\n        if (n == 0) {\n            lcp.clear();\n            return;\n        }\n        std::vector<int> rank(n), tmp(n);\n        for (int i = 0; i < n; ++i) {\n            sa[i] = i;\n            rank[i] = static_cast<unsigned char>(text[i]);\n        }\n\n        for (int step = 1; step < n; step <<= 1) {\n            auto cmp = [&](int a, int b) {\n                if (rank[a] != rank[b]) return rank[a] < rank[b];\n                int ra = (a + step < n) ? rank[a + step] : -1;\n                int rb = (b + step < n) ? rank[b + step] : -1;\n                return ra < rb;\n            };\n            std::sort(sa.begin(), sa.end(), cmp);\n\n            tmp[sa[0]] = 0;\n            for (int i = 1; i < n; ++i) {\n                tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) ? 1 : 0);\n            }\n            rank = tmp;\n            if (rank[sa[n - 1]] == n - 1) break; // all ranks unique\n        }\n    }\n\n    // Kasai's algorithm for LCP array in O(n)\n    void buildLCP() {\n        int n = static_cast<int>(text.size());\n        lcp.assign(n, 0);\n        if (n == 0) return;\n\n        std::vector<int> inv(n, 0);\n        for (int i = 0; i < n; ++i) {\n            inv[sa[i]] = i;\n        }\n\n        int k = 0;\n        for (int i = 0; i < n; ++i) {\n            if (inv[i] == 0) {\n                k = 0;\n                continue;\n            }\n            int j = sa[inv[i] - 1];\n            while (i + k < n && j + k < n && text[i + k] == text[j + k]) {\n                ++k;\n            }\n            lcp[inv[i]] = k;\n            if (k > 0) --k;\n        }\n    }\n\n    void rebuild() {\n        buildSA();\n        buildLCP();\n    }\n\n    int comparePrefix(int suffixPos, const std::string& pattern) const {\n        int n = static_cast<int>(text.size());\n        int m = static_cast<int>(pattern.size());\n        int len = std::min(n - suffixPos, m);\n        int cmp = text.compare(suffixPos, len, pattern, 0, len);\n        if (cmp != 0) return cmp;\n        if (len < m) return -1; // suffix shorter than pattern\n        return 0;               // suffix starts with pattern\n    }\n\npublic:\n    SuffixArray() = default;\n\n    explicit SuffixArray(const std::string& s) : text(s) {\n        rebuild();\n    }\n\n    // CREATE / SET text and rebuild SA + LCP\n    void build(const std::string& s) {\n        text = s;\n        rebuild();\n    }\n\n    // READ: binary search substring existence in O(|P| log n)\n    bool contains(const std::string& pattern) const {\n        if (pattern.empty()) return true;\n        int lo = 0, hi = static_cast<int>(sa.size()) - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            int cmp = comparePrefix(sa[mid], pattern);\n            if (cmp == 0) return true;\n            if (cmp < 0) lo = mid + 1;\n            else hi = mid - 1;\n        }\n        return false;\n    }\n\n    // READ: all occurrence positions (sorted by text index)\n    std::vector<int> findAll(const std::string& pattern) const {\n        std::vector<int> hits;\n        if (pattern.empty() || sa.empty()) return hits;\n\n        // Lower bound\n        int lo = 0, hi = static_cast<int>(sa.size());\n        while (lo < hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (comparePrefix(sa[mid], pattern) < 0) lo = mid + 1;\n            else hi = mid;\n        }\n        int start = lo;\n\n        // Upper bound\n        lo = start;\n        hi = static_cast<int>(sa.size());\n        while (lo < hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (comparePrefix(sa[mid], pattern) <= 0) lo = mid + 1;\n            else hi = mid;\n        }\n        for (int i = start; i < lo; ++i) {\n            hits.push_back(sa[i]);\n        }\n        std::sort(hits.begin(), hits.end());\n        return hits;\n    }\n\n    long long countDistinctSubstrings() const {\n        long long n = static_cast<long long>(text.size());\n        long long total = n * (n + 1) / 2;\n        long long dup = 0;\n        for (int v : lcp) dup += v;\n        return total - dup;\n    }\n\n    // UPDATE: replace first occurrence of oldSub with newSub and rebuild\n    bool replaceFirst(const std::string& oldSub, const std::string& newSub) {\n        size_t pos = text.find(oldSub);\n        if (pos == std::string::npos) return false;\n        text.replace(pos, oldSub.size(), newSub);\n        rebuild();\n        return true;\n    }\n\n    // INSERT: append text and rebuild\n    void append(const std::string& extra) {\n        text += extra;\n        rebuild();\n    }\n\n    // DELETE: remove first occurrence of sub and rebuild\n    bool deleteFirst(const std::string& sub) {\n        size_t pos = text.find(sub);\n        if (pos == std::string::npos) return false;\n        text.erase(pos, sub.size());\n        rebuild();\n        return true;\n    }\n\n    void display() const {\n        std::cout << \"Text: \\\"\" << text << \"\\\" (n=\" << text.size() << \")\\n\";\n        std::cout << \"  idx  SA[i]  LCP[i]  suffix\\n\";\n        for (size_t i = 0; i < sa.size(); ++i) {\n            std::cout << \"   \" << i << \"     \" << sa[i]\n                      << \"      \" << lcp[i]\n                      << \"      \" << text.substr(sa[i]) << \"\\n\";\n        }\n        std::cout << \"  Distinct substrings: \" << countDistinctSubstrings() << \"\\n\";\n    }\n};\n\nint main() {\n    SuffixArray sa(\"banana\");\n    sa.display();\n\n    std::cout << \"contains(\\\"nan\\\"): \" << (sa.contains(\"nan\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"contains(\\\"xyz\\\"): \" << (sa.contains(\"xyz\") ? \"yes\" : \"no\") << \"\\n\";\n\n    std::vector<int> pos = sa.findAll(\"ana\");\n    std::cout << \"findAll(\\\"ana\\\"): [\";\n    for (size_t i = 0; i < pos.size(); ++i) {\n        std::cout << pos[i] << (i + 1 < pos.size() ? \", \" : \"\");\n    }\n    std::cout << \"]\\n\";\n\n    // Update: \"ana\" -> \"ona\"\n    sa.replaceFirst(\"ana\", \"ona\");\n    std::cout << \"\\nAfter replaceFirst(\\\"ana\\\", \\\"ona\\\"):\\n\";\n    std::cout << \"contains(\\\"bona\\\"): \" << (sa.contains(\"bona\") ? \"yes\" : \"no\") << \"\\n\";\n    std::cout << \"contains(\\\"bon\\\"): \" << (sa.contains(\"bon\") ? \"yes\" : \"no\") << \"\\n\";\n\n    // Delete first \"na\"\n    sa.deleteFirst(\"na\");\n    std::cout << \"After deleteFirst(\\\"na\\\"):\\n\";\n    sa.display();\n\n    return 0;\n}\n",
    "scratchOutput": "Text: \"banana\" (n=6)\n  idx  SA[i]  LCP[i]  suffix\n   0     5      0      a\n   1     3      1      ana\n   2     1      3      anana\n   3     0      0      banana\n   4     4      0      na\n   5     2      2      nana\n  Distinct substrings: 15\ncontains(\"nan\"): yes\ncontains(\"xyz\"): no\nfindAll(\"ana\"): [1, 3]\n\nAfter replaceFirst(\"ana\", \"ona\"):\ncontains(\"bona\"): yes\ncontains(\"bon\"): yes\nAfter deleteFirst(\"na\"):\nText: \"bona\" (n=4)\n  idx  SA[i]  LCP[i]  suffix\n   0     3      0      a\n   1     0      0      bona\n   2     2      0      na\n   3     1      0      ona\n  Distinct substrings: 10",
    "codeSections": [
      {
        "title": "buildSA()",
        "explanation": "Prefix-doubling sort using `(rank[i], rank[i + step])` with early exit when all ranks become unique."
      },
      {
        "title": "buildLCP() (Kasai)",
        "explanation": "Iterates in text order while decrementing `k` by at most `1` per step to compute all adjacent LCP values in `O(n)`."
      },
      {
        "title": "contains & findAll",
        "explanation": "Lower-bound and upper-bound binary search over `SA` using zero-allocation `comparePrefix`."
      },
      {
        "title": "replaceFirst / append / deleteFirst",
        "explanation": "Applies text mutations and cleanly rebuilds `SA` and `LCP`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no Suffix Array container. `std::string::find` performs a single search in `O(n·m)` worst case without building an index.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log^2 n)",
        "worst": "O(n log^2 n)",
        "space": "O(n)",
        "why": "Prefix doubling with `std::sort`; drops to `O(n log n)` with radix sort or `O(n)` with SA-IS."
      },
      {
        "op": "Insertion",
        "best": "O(n log^2 n)",
        "avg": "O(n log^2 n)",
        "worst": "O(n log^2 n)",
        "space": "O(n)",
        "why": "Appending text requires rebuilding `SA` and `LCP`."
      },
      {
        "op": "Searching",
        "best": "O(|P|)",
        "avg": "O(|P| log n)",
        "worst": "O(|P| log n)",
        "space": "O(1)",
        "why": "Binary search over `SA` (improvable to `O(|P| + log n)` using LCP-LR array)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct lookup of `sa[i]` and `lcp[i]`."
      },
      {
        "op": "Updating",
        "best": "O(n log^2 n)",
        "avg": "O(n log^2 n)",
        "worst": "O(n log^2 n)",
        "space": "O(n)",
        "why": "Replacing a substring invalidates sorted suffix order and rebuilds."
      },
      {
        "op": "Deletion",
        "best": "O(n log^2 n)",
        "avg": "O(n log^2 n)",
        "worst": "O(n log^2 n)",
        "space": "O(n)",
        "why": "Erasing a substring triggers a full rebuild."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Scans `SA` and `LCP` sequentially."
      }
    ],
    "note": "Kasai's LCP construction runs strictly in **O(n)** time and **O(n)** space. Together with a **Sparse Table** (#53) on `lcp`, the LCP of any two arbitrary suffixes is answered in **O(1)**."
  },
  "practicalUses": {
    "realWorld": [
      "Bioinformatics DNA/protein alignment (BWA, Bowtie, MUMmer)",
      "bzip2 / Burrows–Wheeler Transform data compression",
      "Full-text search indexing in static document archives"
    ],
    "programming": [
      "Counting distinct substrings in `O(n log n)`",
      "Longest repeated substring and longest common substring across multiple texts",
      "Space-efficient replacement for Suffix Trees"
    ],
    "competitive": [
      "Distinct substrings count",
      "Longest Common Substring of two strings using sentinel `#`",
      "Lexicographically k-th substring"
    ],
    "interviews": [
      "Why Suffix Arrays beat Suffix Trees in memory and cache locality",
      "Explaining prefix doubling and Kasai's `k--` invariant",
      "Deriving `n(n+1)/2 - sum(lcp)`"
    ],
    "algorithms": [
      "Manber–Myers prefix doubling",
      "Kasai's linear-time LCP algorithm",
      "SA-IS linear-time induced sorting"
    ],
    "problems": [
      "LeetCode 1044: Longest Duplicate Substring",
      "LeetCode 1698: Number of Distinct Substrings in a String",
      "CSES: Repeating Substring / Distinct Substrings"
    ]
  }
});
