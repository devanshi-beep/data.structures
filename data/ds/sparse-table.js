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
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nconst int MAXN = 100;\nconst int MAXL = 10;\n\nint arr[MAXN];\nint st[MAXL][MAXN];  // st[k][i] = min on arr[i .. i + 2^k - 1]\nint lg[MAXN];        // precomputed floor(log2(len))\nint n = 0;\n\nvoid build(vector<int> vals) {\n    n = (int)vals.size();\n    lg[1] = 0;\n    for (int i = 2; i <= n; i++)\n        lg[i] = lg[i / 2] + 1;\n\n    for (int i = 0; i < n; i++) {\n        arr[i] = vals[i];\n        st[0][i] = vals[i];\n    }\n\n    for (int k = 1; (1 << k) <= n; k++) {\n        for (int i = 0; i + (1 << k) <= n; i++) {\n            st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);\n        }\n    }\n}\n\n// O(1) Range Minimum Query (overlap is safe for min)\nint queryMin(int l, int r) {\n    int k = lg[r - l + 1];\n    return min(st[k][l], st[k][r - (1 << k) + 1]);\n}\n\nint search(int target) {\n    for (int i = 0; i < n; i++)\n        if (arr[i] == target) return i;\n    return -1;\n}\n\n// Sparse Table is static, so updates rebuild the table in O(n log n)\nvoid updateAt(int idx, int newVal) {\n    vector<int> vals(arr, arr + n);\n    vals[idx] = newVal;\n    build(vals);\n}\n\nvoid removeAt(int idx) {\n    vector<int> vals;\n    for (int i = 0; i < n; i++)\n        if (i != idx) vals.push_back(arr[i]);\n    build(vals);\n}\n\nvoid printArray() {\n    cout << \"arr: [\";\n    for (int i = 0; i < n; i++) {\n        cout << arr[i];\n        if (i + 1 < n) cout << \", \";\n    }\n    cout << \"]\\n\";\n}\n\nint main() {\n    build({30, 10, 50, 20, 40});\n    printArray();\n    cout << \"queryMin(0, 4) = \" << queryMin(0, 4) << \"\\n\";\n    cout << \"queryMin(2, 4) = \" << queryMin(2, 4) << \"\\n\";\n    cout << \"queryMin(0, 0) = \" << queryMin(0, 0) << \"\\n\";\n    cout << \"search(20) index = \" << search(20) << \"\\n\";\n\n    updateAt(1, 35);\n    cout << \"\\nAfter updateAt(1, 35) (rebuilt):\\n\";\n    printArray();\n    cout << \"queryMin(0, 4) = \" << queryMin(0, 4) << \"\\n\";\n\n    removeAt(3);\n    cout << \"\\nAfter removeAt(3) (rebuilt):\\n\";\n    printArray();\n    cout << \"queryMin(0, 3) = \" << queryMin(0, 3) << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "arr: [30, 10, 50, 20, 40]\nqueryMin(0, 4) = 10\nqueryMin(2, 4) = 20\nqueryMin(0, 0) = 30\nsearch(20) index = 3\n\nAfter updateAt(1, 35) (rebuilt):\narr: [30, 35, 50, 20, 40]\nqueryMin(0, 4) = 20\n\nAfter removeAt(3) (rebuilt):\narr: [30, 35, 50, 40]\nqueryMin(0, 3) = 30",
    "codeSections": [
      {
        "title": "build(vals)",
        "explanation": "Precomputes `st[k][i]` = minimum on `arr[i .. i + 2^k - 1]` and `lg[i] = floor(log2(i))`."
      },
      {
        "title": "queryMin(l, r)",
        "explanation": "Covers `[l..r]` with two overlapping power-of-two blocks of length `2^k` in `O(1)`."
      },
      {
        "title": "updateAt & removeAt",
        "explanation": "Sparse Table is a static structure, so edits copy `arr[]` and rebuild the whole table in `O(n log n)`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not include a Sparse Table. `std::min_element(v.begin()+l, v.begin()+r+1)` works without preprocessing but takes `O(r - l)` per query.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Answer Range Minimum Queries (`min(l..r)`) in `O(1)` time on a mostly static array.",
      "approach": [
        "Precompute minimums for every subarray whose length is a power of 2: `1, 2, 4, 8, ...`.",
        "Fill row `k` from row `k - 1` by taking the min of the left half and right half.",
        "For a query `[l..r]`, let `k = floor(log2(r - l + 1))`.",
        "Take the min of `[l .. l + 2^k - 1]` and `[r - 2^k + 1 .. r]`. Overlap does not affect `min`."
      ],
      "explanation": [
        {
          "line": "lg[i] = lg[i / 2] + 1;",
          "note": "Precomputes integer `log2` so queries avoid calling floating-point `log2()`."
        },
        {
          "line": "min(st[k-1][i], st[k-1][i + (1 << (k-1))])",
          "note": "Combines two adjacent blocks of size `2^(k-1)` into one block of size `2^k`."
        },
        {
          "line": "min(st[k][l], st[k][r - (1 << k) + 1])",
          "note": "Two possibly overlapping ranges of size `2^k` cover `[l..r]` completely in `O(1)`."
        },
        {
          "line": "updateAt / removeAt",
          "note": "Because entries depend on each other statically, updates rebuild the table."
        }
      ],
      "dryRun": [
        {
          "step": "build({30,10,50,20,40})",
          "detail": "Row `k=0` is `[30,10,50,20,40]`; row `k=1` is `[10,10,20,20]`; row `k=2` is `[10,10]`."
        },
        {
          "step": "queryMin(0, 4)",
          "detail": "Length = 5, `k = 2`. `min(st[2][0], st[2][1]) = min(10, 10) = 10`."
        },
        {
          "step": "queryMin(2, 4)",
          "detail": "Length = 3, `k = 1`. `min(st[1][2], st[1][3]) = min(20, 20) = 20`."
        },
        {
          "step": "updateAt(1, 35)",
          "detail": "Rebuilds table on `[30,35,50,20,40]`, so `queryMin(0, 4) = 20`."
        },
        {
          "step": "removeAt(3)",
          "detail": "Rebuilds on `[30,35,50,40]`, so `queryMin(0, 3) = 30`."
        }
      ],
      "timeComplexity": "Build / Update / Remove (rebuild): `O(n log n)` | Range Min Query: `O(1)` | Search: `O(n)` | Space: `O(n log n)`"
    }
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
