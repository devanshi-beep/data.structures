window.DSA_REGISTER_DS({
  "id": "suffix-array",
  "num": 58,
  "category": "F",
  "title": "Suffix Array",
  "shortDesc": "Sorted array of all suffix starting indices of a string, enabling fast substring search and LCP-based text analysis.",
  "intro": {
    "what": "A **Suffix Array (`sa[]`)** of a string `s` of length `n` is an array of integers from `0` to `n - 1` giving the starting indices of all suffixes of `s` sorted in lexicographical order.",
    "howItWorks": "Prefix doubling builds `sa[]` in `O(n log n)` (or `O(n log^2 n)` with `std::sort`) by sorting suffixes by their first `1, 2, 4, ..., 2^k` characters using previous ranks. Because every substring is a prefix of some suffix, pattern matching reduces to binary search over `sa[]`. Pairing `sa[]` with **Kasai's LCP array** (`lcp[i] = LCP(sa[i], sa[i-1])`) unlocks linear-time substring counting and repeated-substring queries.",
    "characteristics": [
      "Stores only `n` integers — far more compact and cache-friendly than a Suffix Tree",
      "Every substring of `s` is a prefix of at least one suffix in `sa[]`",
      "Binary search finds pattern `p` of length `m` in `O(m log n)` time",
      "Kasai's algorithm builds the **LCP array** in `O(n)` time",
      "Number of distinct substrings equals `n * (n + 1) / 2 - sum(lcp)`"
    ],
    "whenUsed": "Use a Suffix Array for static text indexing, DNA/genome sequence matching, finding longest repeated substrings, and counting distinct substrings when memory efficiency matters more than a Suffix Tree's theoretical `O(m)` lookup."
  },
  "algorithms": [
    {
      "name": "Build Suffix Array & Binary Search Pattern",
      "explanation": "Sorts suffix indices `0..n-1` via prefix doubling (comparing rank pairs `(rank[i], rank[i + k])` as `k` doubles each round). Once sorted, binary searches `sa[]` comparing pattern `p` against `s.substr(sa[mid], p.size())` to check existence and return a match position.",
      "pseudocode": "rank[i] = s[i]; sa[i] = i for i = 0..n-1\nfor k = 1; k < n; k *= 2:\n    sort sa by pair (rank[i], rank[i + k])\n    reassign compressed ranks into tmp[]\n    rank = tmp\n\nfunction findPattern(p):\n    binary search [lo, hi] in sa comparing s[sa[mid]..] with p\n    return matching index or -1",
      "timeComplexity": "O(n log^2 n) build, O(m log n) search",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Kasai's LCP Array & Distinct Substrings",
      "explanation": "Uses the inverse suffix array `inv[sa[i]] = i`. Processing suffixes in original text order `i = 0..n-1`, the longest common prefix with the previous suffix in `sa[]` drops by at most 1 when advancing from `i` to `i + 1`. Subtracting `sum(lcp)` from total substrings `n * (n + 1) / 2` gives exact distinct substrings.",
      "pseudocode": "for i = 0..n-1: inv[sa[i]] = i\nh = 0\nfor i = 0..n-1:\n    if inv[i] > 0:\n        j = sa[inv[i] - 1]\n        while i+h < n and j+h < n and s[i+h] == s[j+h]: h++\n        lcp[inv[i]] = h\n        if h > 0: h--\ndistinct = n * (n + 1) / 2 - sum(lcp)",
      "timeComplexity": "O(n) for LCP & distinct count",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Build Suffix Array & Binary Search Pattern",
      "code": "#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nvector<int> buildSuffixArray(const string& s) {\n    int n = (int)s.size();\n    vector<int> sa(n), rnk(n), tmp(n);\n    for (int i = 0; i < n; i++) {\n        sa[i] = i;\n        rnk[i] = (unsigned char)s[i];\n    }\n\n    for (int k = 1; k < n; k <<= 1) {\n        auto cmp = [&](int a, int b) {\n            if (rnk[a] != rnk[b]) return rnk[a] < rnk[b];\n            int ra = (a + k < n) ? rnk[a + k] : -1;\n            int rb = (b + k < n) ? rnk[b + k] : -1;\n            return ra < rb;\n        };\n        sort(sa.begin(), sa.end(), cmp);\n\n        tmp[sa[0]] = 0;\n        for (int i = 1; i < n; i++) {\n            tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) ? 1 : 0);\n        }\n        rnk = tmp;\n        if (rnk[sa[n - 1]] == n - 1) break;\n    }\n    return sa;\n}\n\nint searchPattern(const string& s, const vector<int>& sa, const string& pat) {\n    int lo = 0, hi = (int)sa.size() - 1;\n    int m = (int)pat.size();\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        int cmp = s.compare(sa[mid], m, pat);\n        if (cmp == 0) return sa[mid];\n        if (cmp < 0) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    return -1;\n}\n\nint main() {\n    string s = \"banana\";\n    vector<int> sa = buildSuffixArray(s);\n\n    cout << \"Suffix Array of \\\"\" << s << \"\\\":\" << endl;\n    for (int i = 0; i < (int)sa.size(); i++) {\n        cout << \"  sa[\" << i << \"] = \" << sa[i] << \" (\" << s.substr(sa[i]) << \")\" << endl;\n    }\n\n    vector<string> pats = {\"nan\", \"ana\", \"ban\", \"xyz\"};\n    for (int i = 0; i < (int)pats.size(); i++) {\n        int pos = searchPattern(s, sa, pats[i]);\n        cout << \"Pattern \\\"\" << pats[i] << \"\\\": \"\n             << (pos != -1 ? \"Found at \" + to_string(pos) : \"Not found\") << endl;\n    }\n    return 0;\n}",
      "output": "Suffix Array of \"banana\":\n  sa[0] = 5 (a)\n  sa[1] = 3 (ana)\n  sa[2] = 1 (anana)\n  sa[3] = 0 (banana)\n  sa[4] = 4 (na)\n  sa[5] = 2 (nana)\nPattern \"nan\": Found at 2\nPattern \"ana\": Found at 1\nPattern \"ban\": Found at 0\nPattern \"xyz\": Not found"
    },
    {
      "name": "Kasai's LCP Array & Distinct Substrings",
      "code": "#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n\nvector<int> buildSuffixArray(const string& s) {\n    int n = (int)s.size();\n    vector<int> sa(n), rnk(n), tmp(n);\n    for (int i = 0; i < n; i++) {\n        sa[i] = i;\n        rnk[i] = (unsigned char)s[i];\n    }\n\n    for (int k = 1; k < n; k <<= 1) {\n        auto cmp = [&](int a, int b) {\n            if (rnk[a] != rnk[b]) return rnk[a] < rnk[b];\n            int ra = (a + k < n) ? rnk[a + k] : -1;\n            int rb = (b + k < n) ? rnk[b + k] : -1;\n            return ra < rb;\n        };\n        sort(sa.begin(), sa.end(), cmp);\n\n        tmp[sa[0]] = 0;\n        for (int i = 1; i < n; i++) {\n            tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) ? 1 : 0);\n        }\n        rnk = tmp;\n        if (rnk[sa[n - 1]] == n - 1) break;\n    }\n    return sa;\n}\n\nvector<int> buildLCP(const string& s, const vector<int>& sa) {\n    int n = (int)s.size();\n    vector<int> inv(n, 0), lcp(n, 0);\n    for (int i = 0; i < n; i++) inv[sa[i]] = i;\n\n    int h = 0;\n    for (int i = 0; i < n; i++) {\n        if (inv[i] > 0) {\n            int j = sa[inv[i] - 1];\n            while (i + h < n && j + h < n && s[i + h] == s[j + h]) {\n                h++;\n            }\n            lcp[inv[i]] = h;\n            if (h > 0) h--;\n        }\n    }\n    return lcp;\n}\n\nint main() {\n    string s = \"ababa\";\n    vector<int> sa = buildSuffixArray(s);\n    vector<int> lcp = buildLCP(s, sa);\n\n    long long n = (long long)s.size();\n    long long lcpSum = 0;\n    cout << \"i | sa[i] | lcp[i] | suffix\" << endl;\n    for (int i = 0; i < (int)n; i++) {\n        lcpSum += lcp[i];\n        cout << i << \" |   \" << sa[i] << \"   |   \" << lcp[i] << \"    | \" << s.substr(sa[i]) << endl;\n    }\n\n    long long distinct = n * (n + 1) / 2 - lcpSum;\n    cout << \"Distinct non-empty substrings: \" << distinct << endl;\n    return 0;\n}",
      "output": "i | sa[i] | lcp[i] | suffix\n0 |   4   |   0    | a\n1 |   2   |   1    | aba\n2 |   0   |   3    | ababa\n3 |   3   |   0    | ba\n4 |   1   |   2    | baba\nDistinct non-empty substrings: 9"
    }
  ],
  "problems": [
    {
      "name": "Longest Duplicate Substring",
      "description": "Find the longest repeated substring; equals the maximum value inside the LCP array of the Suffix Array.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/longest-duplicate-substring/"
    },
    {
      "name": "Last Substring in Lexicographical Order",
      "description": "Return the lexicographically largest suffix (the final entry of the Suffix Array).",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/last-substring-in-lexicographical-order/"
    },
    {
      "name": "Count of Distinct Substrings",
      "description": "Compute total distinct substrings of a string using `n*(n+1)/2 - sum(LCP)`.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/count-of-distinct-substrings/1"
    }
  ]
});
