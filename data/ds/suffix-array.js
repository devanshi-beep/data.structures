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
    "scratchCode": "#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstring text;\nvector<int> sa;   // suffix starting indices in sorted order\nvector<int> lcp;  // longest common prefix of adjacent suffixes\n\nbool cmpSuffix(int a, int b) {\n    return text.compare(a, text.size() - a, text, b, text.size() - b) < 0;\n}\n\nvoid buildSuffixArray(string s) {\n    text = s;\n    int n = (int)text.size();\n    sa.resize(n);\n    for (int i = 0; i < n; i++) sa[i] = i;\n    sort(sa.begin(), sa.end(), cmpSuffix);\n\n    // Kasai's O(n) LCP construction\n    vector<int> rankPos(n);\n    for (int i = 0; i < n; i++) rankPos[sa[i]] = i;\n\n    lcp.assign(n, 0);\n    int k = 0;\n    for (int i = 0; i < n; i++) {\n        if (rankPos[i] == n - 1) {\n            k = 0;\n            continue;\n        }\n        int j = sa[rankPos[i] + 1];\n        while (i + k < n && j + k < n && text[i + k] == text[j + k]) k++;\n        lcp[rankPos[i] + 1] = k;\n        if (k > 0) k--;\n    }\n}\n\nint searchPattern(string pat) {\n    int lo = 0, hi = (int)sa.size() - 1;\n    int m = (int)pat.size();\n    while (lo <= hi) {\n        int mid = (lo + hi) / 2;\n        int cmp = text.compare(sa[mid], m, pat);\n        if (cmp == 0) return sa[mid];\n        if (cmp < 0) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    return -1;\n}\n\nint countDistinctSubstrings() {\n    int n = (int)text.size();\n    int total = n * (n + 1) / 2;\n    for (int x : lcp) total -= x;\n    return total;\n}\n\nvoid printTable() {\n    cout << \"Text: \\\"\" << text << \"\\\"\\n\";\n    cout << \"idx  SA  LCP  suffix\\n\";\n    for (int i = 0; i < (int)sa.size(); i++) {\n        cout << \" \" << i << \"    \" << sa[i] << \"    \" << lcp[i]\n             << \"    \" << text.substr(sa[i]) << \"\\n\";\n    }\n}\n\nint main() {\n    buildSuffixArray(\"banana\");\n    printTable();\n    cout << \"search(\\\"nan\\\") = index \" << searchPattern(\"nan\") << \"\\n\";\n    cout << \"search(\\\"xyz\\\") = index \" << searchPattern(\"xyz\") << \"\\n\";\n    cout << \"Distinct substrings = \" << countDistinctSubstrings() << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "Text: \"banana\"\nidx  SA  LCP  suffix\n 0    5    0    a\n 1    3    1    ana\n 2    1    3    anana\n 3    0    0    banana\n 4    4    0    na\n 5    2    2    nana\nsearch(\"nan\") = index 2\nsearch(\"xyz\") = index -1\nDistinct substrings = 15",
    "codeSections": [
      {
        "title": "cmpSuffix & buildSuffixArray",
        "explanation": "Sorts suffix starting indices `[0..n-1]` lexicographically using a plain comparator function (no lambdas)."
      },
      {
        "title": "Kasai's LCP array",
        "explanation": "Computes the longest common prefix between every pair of adjacent sorted suffixes in `O(n)`."
      },
      {
        "title": "searchPattern(pat)",
        "explanation": "Binary searches the sorted suffix array to locate any substring in `O(m log n)`."
      },
      {
        "title": "countDistinctSubstrings",
        "explanation": "Subtracts the sum of `lcp[]` (duplicate prefixes) from `n * (n + 1) / 2` total substrings."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no Suffix Array container. `std::string::find` performs a single search in `O(n·m)` worst case without building an index.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Index all suffixes of a string in sorted order so substring search and distinct-substring counting are fast using a tiny array.",
      "approach": [
        "Fill `sa[i] = i` for all starting indices `0..n-1` and sort with `cmpSuffix`.",
        "Build inverse rank array `rankPos[sa[i]] = i` and run Kasai's loop to compute `lcp[]` in `O(n)`.",
        "Binary search `sa[]` comparing the pattern against the first `m` characters at `sa[mid]`.",
        "Count distinct substrings as `n*(n+1)/2 - sum(lcp)`."
      ],
      "explanation": [
        {
          "line": "text.compare(a, text.size()-a, text, b, text.size()-b) < 0",
          "note": "Compares two suffixes directly without allocating temporary `substr` copies."
        },
        {
          "line": "if (k > 0) k--;",
          "note": "Key insight of Kasai's algorithm: moving to the next text position drops LCP by at most 1."
        },
        {
          "line": "text.compare(sa[mid], m, pat)",
          "note": "Checks only the first `m` characters of the suffix at `sa[mid]` during binary search."
        },
        {
          "line": "int total = n * (n + 1) / 2; for (int x : lcp) total -= x;",
          "note": "Every LCP entry counts prefixes already seen in the previous sorted suffix."
        }
      ],
      "dryRun": [
        {
          "step": "sort suffixes of \"banana\"",
          "detail": "`SA = [5, 3, 1, 0, 4, 2]` corresponding to `a, ana, anana, banana, na, nana`."
        },
        {
          "step": "Kasai LCP",
          "detail": "`LCP = [0, 1, 3, 0, 0, 2]` (sum = `6`)."
        },
        {
          "step": "search(\"nan\")",
          "detail": "Binary search matches suffix at `sa[5] = 2` (`\"nana\"`)."
        },
        {
          "step": "distinct substrings",
          "detail": "`6*7/2 - 6 = 21 - 6 = 15`."
        }
      ],
      "timeComplexity": "Build (simple sort): `O(n^2 log n)` | LCP (Kasai): `O(n)` | Pattern Search: `O(m log n)` | Space: `O(n)`"
    }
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
