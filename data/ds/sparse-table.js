window.DSA_REGISTER_DS({
  "id": "sparse-table",
  "num": 53,
  "category": "F",
  "title": "Sparse Table",
  "shortDesc": "Static preprocessing table answering idempotent range queries (min, max, gcd) in guaranteed O(1) time after O(n log n) build.",
  "parentRelationship": "Specialized static companion to **Segment Tree** (#35) and **Fenwick Tree** (#52). Trades mutability for true `O(1)` overlap-friendly range queries on idempotent operations.",
  "tags": [
    "RMQ",
    "O(1) Query",
    "Static Array",
    "Idempotent",
    "Dynamic Programming"
  ],
  "intro": {
    "what": "A **Sparse Table** is a 2D dynamic-programming table `st[k][i]` that precomputes the answer for every power-of-two subarray `[i, i + 2^k - 1]` so that **idempotent** range queries (`min`, `max`, `gcd`, bitwise `AND`/`OR`) finish in **O(1)** time.",
    "purpose": "To maximize read speed for massive batches of range queries over an immutable array.",
    "whyDeveloped": "When an array never changes after preprocessing (such as Euler Tour depth arrays for Lowest Common Ancestor), `O(log n)` per query in a Segment Tree leaves speed on the table. Two overlapping power-of-two blocks cover any interval `[l, r]` in constant time.",
    "problemSolved": "Eliminates logarithmic query latency for static Range Minimum/Maximum Queries (RMQ) without complex pointer structures.",
    "whereUsed": [
      "O(1) Lowest Common Ancestor (LCA) via Euler Tour + RMQ",
      "Suffix Array LCP range-minimum queries",
      "Immutable time-series analytics (min/max temperature, stock lows)",
      "Competitive programming static RMQ and range-GCD problems"
    ],
    "whenToUse": [
      "The underlying array is **static** (read-heavy, zero or rare mutations)",
      "The combine operation is **idempotent**: `f(x, x) == x` (min, max, gcd, AND, OR)",
      "Query count `Q` is very large (e.g., `Q ≥ 10^6`)"
    ],
    "whenToAvoid": [
      "Elements are frequently updated, inserted, or deleted (each change requires `O(n log n)` rebuild — use Segment Tree)",
      "You need `O(1)` range **sum** (not idempotent; use Prefix Sum Array or Fenwick Tree)",
      "Memory is constrained (`O(n log n)` table can be 16–20x larger than `arr`)"
    ]
  },
  "internalWorking": {
    "overview": "Build row `0` from the array itself (`st[0][i] = arr[i]`). Each subsequent row `k` merges two adjacent intervals of length `2^(k-1)`: `st[k][i] = min(st[k-1][i], st[k-1][i + 2^(k-1)])`. To query `[l, r]` of length `len = r - l + 1`, let `k = floor(log2(len))` and combine the left prefix `[l, l + 2^k - 1]` with the right suffix `[r - 2^k + 1, r]`.",
    "memoryLayout": "A `⌊log2 n⌋ + 1` by `n` 2D vector of integers plus a precomputed `logs[n + 1]` array and the original `arr`.",
    "organization": "Row-major table indexed by `[power][startIndex]`. Storing power `k` as the outer dimension keeps inner DP loops sequential and cache-friendly during construction.",
    "accessMechanism": "Compute `k = logs[r - l + 1]` in `O(1)`, then perform exactly two table reads and one `std::min` comparison.",
    "properties": [
      "Idempotency (`min(x, x) = x`) guarantees overlapping elements in the middle do not corrupt the answer",
      "Precomputing `logs[]` avoids floating-point rounding or slow `log2()` calls during queries",
      "Strictly **immutable**: modifying even one cell invalidates up to `O(n)` table entries in higher rows",
      "Can still answer non-idempotent associative queries (like sum) in `O(log n)` by decomposing `len` into disjoint powers of 2"
    ],
    "allocation": "Contiguous rows allocated via `std::vector<std::vector<int>>`. Total space is `O(n log n)`.",
    "pointersRefs": "No explicit node pointers; all lookups use direct index math `i + (1 << (k - 1))`.",
    "diagram": "arr = [30, 10, 50, 20, 40]   (n = 5, maxK = 3)\n\nk=0 (len 1):  30   10   50   20   40\nk=1 (len 2):  10   10   20   20    -\nk=2 (len 4):  10   10    -    -    -\n\nQuery min(0, 4): len=5, k=floor(log2(5))=2 (block len 4)\n  Left block  [0..3] -> st[2][0] = 10\n  Right block [1..4] -> st[2][1] = 10\n  Overlap [1..3] is harmless because min is idempotent ==> 10"
  },
  "crud": {
    "create": {
      "summary": "Build the entire DP table from an array in `O(n log n)` time and space.",
      "details": [
        "Precompute `logs[i] = logs[i / 2] + 1` in `O(n)`",
        "Fill `st[0][i] = arr[i]` and compute rows `k = 1..logs[n]` bottom-up"
      ]
    },
    "read": {
      "summary": "Answer RMQ `[l, r]` in **O(1)** time using two overlapping power-of-two blocks.",
      "details": [
        "`queryMin(l, r)` validates bounds, looks up `k = logs[r - l + 1]`, and returns `min(st[k][l], st[k][r - (1<<k) + 1])`",
        "`get(idx)` returns `arr[idx]` in `O(1)`; `search(target)` scans `arr` in `O(n)`"
      ]
    },
    "update": {
      "summary": "Immutability limitation: modifying `arr[idx]` forces a full `O(n log n)` table rebuild.",
      "details": [
        "`updateAt(idx, newValue)` mutates the backing array and invokes `buildInternal()`",
        "If frequent updates are required, switch to a **Segment Tree** (`O(log n)` update and query)"
      ]
    },
    "deleteOp": {
      "summary": "Immutability limitation: insertion and deletion erase/insert in `arr` and rebuild in `O(n log n)`.",
      "details": [
        "`deleteAt(idx)` and `deleteByValue(target)` remove from `arr` and call `buildInternal()`",
        "`insertAt(idx, value)` shifts elements in `arr` and rebuilds the DP table"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "SparseTable table;",
        "state": "arr=[], st=[] (empty)"
      },
      {
        "step": "2",
        "operation": "table.build({30, 10, 50, 20, 40})",
        "state": "k=0:[30,10,50,20,40], k=1:[10,10,20,20], k=2:[10,10]"
      },
      {
        "step": "3",
        "operation": "queryMin(0,4), queryMin(2,4), search(20)",
        "state": "min(0,4)=10, min(2,4)=20, search(20)=3"
      },
      {
        "step": "4",
        "operation": "table.updateAt(0, 35) [rebuild]",
        "state": "arr=[35,10,50,20,40], min(0,0)=35"
      },
      {
        "step": "5",
        "operation": "table.deleteByValue(20) [rebuild]",
        "state": "arr=[35,10,50,40], min(2,3)=40"
      },
      {
        "step": "6",
        "operation": "table.insertAt(2, 5) [rebuild]",
        "state": "arr=[35,10,5,50,40], min(0,4)=5"
      }
    ],
    "specialCases": {
      "summary": "Sparse Tables excel only for **static, idempotent** range queries.",
      "limitations": [
        {
          "title": "No efficient updates, inserts, or deletes",
          "explanation": "A single element participates in roughly `O(n)` overlapping intervals across `log n` rows.",
          "workaround": "Rebuild in `O(n log n)` only for rare batch changes; otherwise use a Segment Tree (`O(log n)` updates).",
          "complexity": "O(n log n)"
        },
        {
          "title": "Non-idempotent operations (Sum / XOR)",
          "explanation": "Overlapping the two blocks double-counts the middle segment `[r - 2^k + 1 .. l + 2^k - 1]`.",
          "workaround": "Use a Prefix Sum Array (`O(1)` static sum) or decompose `len` into disjoint powers of 2 (`O(log n)`).",
          "complexity": "O(log n)"
        },
        {
          "title": "Memory overhead O(n log n)",
          "explanation": "For `n = 10^6`, `20` rows of 4-byte ints consume ~80 MB.",
          "workaround": "Keep `k` as the outer dimension and reduce to Disjoint Sparse Table or Segment Tree (`4n`) if memory is tight.",
          "complexity": "O(n log n) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nclass SparseTable {\nprivate:\n    int n;\n    std::vector<int> arr;\n    std::vector<int> logs;\n    std::vector<std::vector<int>> st; // st[k][i] = min on [i, i + 2^k - 1]\n\n    void buildInternal() {\n        n = static_cast<int>(arr.size());\n        logs.assign(n + 1, 0);\n        for (int i = 2; i <= n; ++i) {\n            logs[i] = logs[i / 2] + 1;\n        }\n        st.clear();\n        if (n == 0) return;\n\n        int maxK = logs[n] + 1;\n        st.assign(maxK, std::vector<int>(n, 0));\n        for (int i = 0; i < n; ++i) {\n            st[0][i] = arr[i];\n        }\n        for (int k = 1; k < maxK; ++k) {\n            int half = 1 << (k - 1);\n            int limit = n - (1 << k) + 1;\n            for (int i = 0; i < limit; ++i) {\n                st[k][i] = std::min(st[k - 1][i], st[k - 1][i + half]);\n            }\n        }\n    }\n\npublic:\n    SparseTable() : n(0) {}\n\n    explicit SparseTable(const std::vector<int>& values) {\n        build(values);\n    }\n\n    // CREATE / BUILD in O(n log n)\n    void build(const std::vector<int>& values) {\n        arr = values;\n        buildInternal();\n    }\n\n    int size() const { return n; }\n    bool empty() const { return n == 0; }\n\n    // READ: Range Minimum Query on [l, r] (0-based, inclusive) in O(1)\n    bool queryMin(int l, int r, int& result) const {\n        if (n == 0 || l < 0 || r >= n || l > r) return false;\n        int k = logs[r - l + 1];\n        int rightStart = r - (1 << k) + 1;\n        result = std::min(st[k][l], st[k][rightStart]);\n        return true;\n    }\n\n    // READ: direct access O(1)\n    bool get(int idx, int& value) const {\n        if (idx < 0 || idx >= n) return false;\n        value = arr[idx];\n        return true;\n    }\n\n    // READ: linear search returning 0-based index or -1\n    int search(int target) const {\n        for (int i = 0; i < n; ++i) {\n            if (arr[i] == target) return i;\n        }\n        return -1;\n    }\n\n    // INSERT: Sparse Table is immutable -> rebuild in O(n log n)\n    void insertAt(int idx, int value) {\n        if (idx < 0) idx = 0;\n        if (idx > n) idx = n;\n        arr.insert(arr.begin() + idx, value);\n        buildInternal();\n    }\n\n    // UPDATE: Sparse Table is immutable -> rebuild in O(n log n)\n    bool updateAt(int idx, int newValue) {\n        if (idx < 0 || idx >= n) return false;\n        arr[idx] = newValue;\n        buildInternal();\n        return true;\n    }\n\n    // DELETE: Sparse Table is immutable -> rebuild in O(n log n)\n    bool deleteAt(int idx) {\n        if (idx < 0 || idx >= n) return false;\n        arr.erase(arr.begin() + idx);\n        buildInternal();\n        return true;\n    }\n\n    bool deleteByValue(int target) {\n        int idx = search(target);\n        if (idx == -1) return false;\n        return deleteAt(idx);\n    }\n\n    void display() const {\n        std::cout << \"arr: [\";\n        for (int i = 0; i < n; ++i) {\n            std::cout << arr[i] << (i + 1 < n ? \", \" : \"\");\n        }\n        std::cout << \"] (levels=\" << st.size() << \")\\n\";\n    }\n};\n\nint main() {\n    SparseTable table;\n    std::cout << \"Empty table? \" << (table.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Build with 30, 10, 50, 20, 40\n    table.build({30, 10, 50, 20, 40});\n    std::cout << \"After build: \";\n    table.display();\n\n    int ans = 0;\n    if (table.queryMin(0, 4, ans)) std::cout << \"queryMin(0, 4) = \" << ans << \"\\n\";\n    if (table.queryMin(2, 4, ans)) std::cout << \"queryMin(2, 4) = \" << ans << \"\\n\";\n    if (table.queryMin(0, 0, ans)) std::cout << \"queryMin(0, 0) = \" << ans << \"\\n\";\n    std::cout << \"search(20) index = \" << table.search(20) << \"\\n\";\n\n    // Update 30 -> 35 (triggers O(n log n) rebuild)\n    table.updateAt(0, 35);\n    std::cout << \"After updateAt(0, 35): \";\n    table.display();\n    if (table.queryMin(0, 0, ans)) std::cout << \"queryMin(0, 0) = \" << ans << \"\\n\";\n\n    // Delete value 20 (triggers O(n log n) rebuild)\n    table.deleteByValue(20);\n    std::cout << \"After deleteByValue(20): \";\n    table.display();\n    if (table.queryMin(2, 3, ans)) std::cout << \"queryMin(2, 3) = \" << ans << \"\\n\";\n\n    // Insert 5 at index 2 (triggers O(n log n) rebuild)\n    table.insertAt(2, 5);\n    std::cout << \"After insertAt(2, 5): \";\n    table.display();\n    if (table.queryMin(0, 4, ans)) std::cout << \"queryMin(0, 4) = \" << ans << \"\\n\";\n\n    return 0;\n}\n",
    "scratchOutput": "Empty table? yes\nAfter build: arr: [30, 10, 50, 20, 40] (levels=3)\nqueryMin(0, 4) = 10\nqueryMin(2, 4) = 20\nqueryMin(0, 0) = 30\nsearch(20) index = 3\nAfter updateAt(0, 35): arr: [35, 10, 50, 20, 40] (levels=3)\nqueryMin(0, 0) = 35\nAfter deleteByValue(20): arr: [35, 10, 50, 40] (levels=3)\nqueryMin(2, 3) = 40\nAfter insertAt(2, 5): arr: [35, 10, 5, 50, 40] (levels=3)\nqueryMin(0, 4) = 5",
    "codeSections": [
      {
        "title": "buildInternal()",
        "explanation": "Precomputes integer base-2 logarithms and builds each row `k` by combining two halves of size `2^(k-1)`."
      },
      {
        "title": "queryMin(l, r)",
        "explanation": "Validates bounds and merges the left prefix block and right suffix block of length `2^k` in constant time."
      },
      {
        "title": "insertAt / updateAt / deleteAt",
        "explanation": "Honest handling of immutability: mutates the backing `arr` and calls `buildInternal()` in `O(n log n)`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not include a Sparse Table. `std::min_element(v.begin()+l, v.begin()+r+1)` works without preprocessing but takes `O(r - l)` per query.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n log n)",
        "why": "Computes `log n` rows with up to `n` entries each."
      },
      {
        "op": "Insertion",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n log n)",
        "why": "Structure is immutable; inserting requires rebuilding the entire table."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Unsorted backing array requires linear scan."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct lookup in `arr[idx]` or `st[0][idx]`."
      },
      {
        "op": "Updating",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n log n)",
        "why": "Changing one value invalidates dependent intervals and triggers full rebuild."
      },
      {
        "op": "Deletion",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n log n)",
        "why": "Deleting shifts indices and requires full rebuild."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Iterates across `arr[0..n-1]`."
      }
    ],
    "note": "Idempotent range queries (`queryMin`, `queryMax`, `queryGCD`) are strictly **O(1)** worst case with zero recursion overhead."
  },
  "practicalUses": {
    "realWorld": [
      "Fast read-only analytics over historical time-series logs",
      "Genomics and bioinformatics LCP queries on static reference genomes",
      "Static game-world heightmap minimum/maximum elevation checks"
    ],
    "programming": [
      "Replacing Segment Trees when the input array never mutates",
      "Subroutine inside `O(1)` Lowest Common Ancestor (LCA) engines",
      "2D Sparse Table for static submatrix min/max in `O(1)`"
    ],
    "competitive": [
      "Static Range Minimum Queries (CSES)",
      "Range GCD / bitwise AND / OR queries",
      "Binary search paired with `O(1)` RMQ"
    ],
    "interviews": [
      "Explaining why idempotency enables `O(1)` RMQ while range sum does not",
      "Comparing Sparse Table vs Segment Tree trade-offs",
      "LCA reduction to RMQ"
    ],
    "algorithms": [
      "Bender–Farach-Colton LCA via Euler Tour + RMQ",
      "Longest Common Prefix (LCP) queries on Suffix Arrays",
      "RMQ-based Cartesian Tree construction"
    ],
    "problems": [
      "CSES: Static Range Minimum Queries",
      "Codeforces: Ant Colony (Range GCD + Min)",
      "SPOJ: RMQSQ - Range Minimum Query",
      "LeetCode 1438 (static variant) / Sliding Window Minimum"
    ]
  }
});
