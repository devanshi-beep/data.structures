window.DSA_REGISTER_DS({
  "id": "fenwick-tree",
  "num": 52,
  "category": "F",
  "title": "Fenwick Tree (Binary Indexed Tree)",
  "shortDesc": "Compact 1-based array structure supporting O(log n) point updates and prefix/range sums using bit tricks (i & -i).",
  "parentRelationship": "Lightweight alternative to **Segment Tree** (#35) for invertible associative prefix operations such as sum and XOR. Stores implicit tree responsibilities inside a single 1-based contiguous array.",
  "tags": [
    "Range Queries",
    "Prefix Sum",
    "Bit Manipulation",
    "O(log n)",
    "Competitive Programming"
  ],
  "intro": {
    "what": "A **Fenwick Tree**, also called a **Binary Indexed Tree (BIT)**, is a compact 1-based array data structure that maintains cumulative prefix aggregates (most commonly sums) while allowing single-element updates in `O(log n)` time.",
    "purpose": "To answer prefix and range sum queries and perform point updates simultaneously in logarithmic time using only `n + 1` words of memory and roughly 10 lines of code.",
    "whyDeveloped": "Introduced by Peter Fenwick in 1994 for adaptive arithmetic coding, where cumulative symbol frequencies change after every processed character and naive prefix arrays require `O(n)` rebuilding per update.",
    "problemSolved": "Bridges the gap between a static prefix-sum array (`O(1)` query, `O(n)` update) and a plain array (`O(1)` update, `O(n)` query), offering `O(log n)` for both with half the memory and lower constant factor than a Segment Tree.",
    "whereUsed": [
      "Arithmetic and entropy coding frequency tables",
      "Order-statistics and inversion counting in sorting problems",
      "Online cumulative analytics and telemetry buckets",
      "Competitive programming range-sum and coordinate-compression tasks"
    ],
    "whenToUse": [
      "You need fast point updates and prefix/range sums (or XORs)",
      "Memory budget is tight (`n + 1` ints vs `4n` for Segment Tree)",
      "You want minimal implementation overhead and high cache locality"
    ],
    "whenToAvoid": [
      "You need non-invertible range queries like `min`, `max`, or `gcd` with updates (use a Segment Tree)",
      "Frequent arbitrary middle insertions/deletions must shift indices (use an ordered statistic tree/Treap)",
      "The array is completely static and needs `O(1)` range queries (use a Prefix Sum Array or Sparse Table)"
    ]
  },
  "internalWorking": {
    "overview": "Each 1-based index `i` in `bit[]` stores the sum of a contiguous block ending at `i` whose length equals `lowbit(i) = i & -i` (the value of the least significant set bit of `i`). Walking upward (`i += lowbit(i)`) visits all buckets containing index `i`; walking downward (`i -= lowbit(i)`) partitions `[1..i]` into disjoint power-of-two blocks.",
    "memoryLayout": "Two contiguous 1-based `std::vector<int>` arrays (`arr` and `bit`) of length `n + 1`. Index `0` is a dummy sentinel unused by bit arithmetic.",
    "organization": "Implicit forest where parent of `i` is `i + (i & -i)` for updates and query-predecessor of `i` is `i - (i & -i)` for prefix sums. Every odd index covers length `1`; multiples of `2` cover `2`; multiples of `4` cover `4`, and so on.",
    "accessMechanism": "Prefix query subtracts `lowbit(i)` repeatedly until `i == 0` (at most `⌊log2 n⌋ + 1` steps). Point update adds `lowbit(i)` repeatedly until `i > n`. Range sum `[l, r]` is computed via `prefixSum(r) - prefixSum(l - 1)`.",
    "properties": [
      "`lowbit(i) = i & -i` exploits two's-complement arithmetic to isolate the lowest set bit in `O(1)`",
      "Responsibility range of `bit[i]` is `(i - lowbit(i), i]`, which always has length `lowbit(i)`",
      "1-based indexing is mandatory because `lowbit(0) == 0` would cause an infinite loop",
      "O(n) build propagates each `bit[i]` strictly to its immediate parent `i + lowbit(i)` once",
      "Only supports **invertible** operations (`+`, `^`) for general `[l, r]` subtraction queries"
    ],
    "allocation": "Dynamic heap storage managed by `std::vector<int>`. Zero per-node pointers or heap fragmentation.",
    "pointersRefs": "No explicit pointers. Navigation between implicit tree nodes uses pure integer bit arithmetic.",
    "diagram": "1-based array: arr = [_, 10, 20, 30, 40, 50]\n\nindex i   binary   lowbit(i)   covers range   bit[i]\n-----------------------------------------------------\n  1        001         1          [1..1]        10\n  2        010         2          [1..2]        30\n  3        011         1          [3..3]        30\n  4        100         4          [1..4]       100\n  5        101         1          [5..5]        50\n\nPrefix Sum(5): bit[5] (50) -> 5-1=4 -> bit[4] (100) -> 4-4=0  ==> 150\nPoint Add(3, +5): i=3 (+1) -> i=4 (+4) -> i=8 > 5 stop"
  },
  "crud": {
    "create": {
      "summary": "Construct in `O(n)` via parent propagation, or append elements at the end in `O(log n)` each.",
      "details": [
        "`build(values)` copies elements into 1-based `arr` and adds each `bit[i]` into `bit[i + lowbit(i)]` in a single linear pass",
        "`pushBack(value)` extends `arr` and sums the `O(log n)` prior disjoint blocks covering the new index's `lowbit` span"
      ]
    },
    "read": {
      "summary": "Compute prefix sums and arbitrary range sums in `O(log n)`; single-element lookup is `O(1)` via backing `arr`.",
      "details": [
        "`prefixSum(idx)` accumulates `bit[idx]` while stripping `lowbit(idx)` down to `0`",
        "`rangeSum(l, r)` returns `prefixSum(r) - prefixSum(l - 1)`",
        "`search(target)` performs an `O(n)` linear scan over `arr` unless sorted (then binary lifting / binary search applies)"
      ]
    },
    "update": {
      "summary": "Add a delta or assign a new value at index `idx` in `O(log n)`.",
      "details": [
        "`pointAdd(idx, delta)` updates `arr[idx]` and adds `delta` to all ancestors `i += lowbit(i)`",
        "`pointSet(idx, newValue)` computes `delta = newValue - arr[idx]` and delegates to `pointAdd`"
      ]
    },
    "deleteOp": {
      "summary": "Logical deletion zeroes an element in `O(log n)`; physical deletion removes it and rebuilds in `O(n)`.",
      "details": [
        "`logicalDelete(idx)` calls `pointSet(idx, 0)` so all subsequent indices remain valid",
        "`deleteAndRebuild(idx)` erases `arr[idx]`, shifts later indices left, and runs the `O(n)` rebuild"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "FenwickTree ft;",
        "state": "arr=[], bit=[] (empty)"
      },
      {
        "step": "2",
        "operation": "ft.build({10, 20, 30, 40, 50})",
        "state": "arr=[10,20,30,40,50], bit=[10,30,30,100,50]"
      },
      {
        "step": "3",
        "operation": "prefixSum(3), rangeSum(2,4)",
        "state": "prefixSum(3)=60, rangeSum(2,4)=90, search(30)=3"
      },
      {
        "step": "4",
        "operation": "ft.pointSet(3, 35) (delta=+5)",
        "state": "arr=[10,20,35,40,50], bit=[10,30,35,105,50]"
      },
      {
        "step": "5",
        "operation": "pushBack(60), logicalDelete(2), deleteAndRebuild(2)",
        "state": "logical: [10,0,35,40,50,60]; physical: [10,35,40,50,60], bit=[10,45,40,135,60]"
      },
      {
        "step": "6",
        "operation": "rangeSum(1, 3)",
        "state": "10 + 35 + 40 = 85"
      }
    ],
    "specialCases": {
      "summary": "BIT indices are strictly 1-based and fixed in shape; careless 0-indexing causes infinite loops.",
      "limitations": [
        {
          "title": "0-based indexing infinite loop",
          "explanation": "If `i = 0` enters `i += (i & -i)`, then `lowbit(0) == 0` loops forever.",
          "workaround": "Always shift external 0-based indices by `+1` and guard `if (idx < 1 || idx > n)`.",
          "complexity": "O(1)"
        },
        {
          "title": "Non-invertible range queries (min/max/gcd)",
          "explanation": "`rangeMin(l, r)` cannot be recovered from `prefixMin(r)` and `prefixMin(l - 1)`.",
          "workaround": "Use a Segment Tree for dynamic range min/max/gcd, or a Sparse Table for static data.",
          "complexity": "O(log n)"
        },
        {
          "title": "Physical deletion shifts indices",
          "explanation": "Removing an interior index changes the `lowbit` responsibility ranges of all later indices.",
          "workaround": "Prefer `logicalDelete` (set to 0) when index stability matters, or rebuild in `O(n)`.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nconst int MAXN = 100;\nint n = 0;\nint arr[MAXN];  // 1-based original values\nint bit[MAXN];  // 1-based Binary Indexed Tree\n\nvoid add(int i, int delta) {\n    while (i <= n) {\n        bit[i] += delta;\n        i += i & -i;  // move to parent\n    }\n}\n\nvoid build(vector<int> vals) {\n    n = (int)vals.size();\n    for (int i = 0; i <= n; i++) {\n        arr[i] = 0;\n        bit[i] = 0;\n    }\n    for (int i = 1; i <= n; i++) {\n        arr[i] = vals[i - 1];\n        add(i, arr[i]);\n    }\n}\n\nint prefixSum(int i) {\n    int sum = 0;\n    while (i > 0) {\n        sum += bit[i];\n        i -= i & -i;  // move to previous range\n    }\n    return sum;\n}\n\nint rangeSum(int l, int r) {\n    return prefixSum(r) - prefixSum(l - 1);\n}\n\nvoid update(int i, int newVal) {\n    int delta = newVal - arr[i];\n    arr[i] = newVal;\n    add(i, delta);\n}\n\nint search(int target) {\n    for (int i = 1; i <= n; i++)\n        if (arr[i] == target) return i;\n    return -1;\n}\n\n// Removing an element shifts indices, so rebuild the BIT\nvoid removeAt(int idx) {\n    vector<int> next;\n    for (int i = 1; i <= n; i++)\n        if (i != idx) next.push_back(arr[i]);\n    build(next);\n}\n\nvoid printState() {\n    cout << \"arr[1..\" << n << \"]: \";\n    for (int i = 1; i <= n; i++) cout << arr[i] << \" \";\n    cout << \"\\nbit[1..\" << n << \"]: \";\n    for (int i = 1; i <= n; i++) cout << bit[i] << \" \";\n    cout << \"\\n\";\n}\n\nint main() {\n    build({10, 20, 30, 40, 50});\n    printState();\n    cout << \"prefixSum(3) = \" << prefixSum(3) << \"\\n\";\n    cout << \"rangeSum(2, 4) = \" << rangeSum(2, 4) << \"\\n\";\n    cout << \"search(30) index = \" << search(30) << \"\\n\";\n\n    update(3, 35);\n    cout << \"\\nAfter update(3, 35):\\n\";\n    printState();\n    cout << \"rangeSum(2, 4) = \" << rangeSum(2, 4) << \"\\n\";\n\n    removeAt(2);\n    cout << \"\\nAfter removeAt(2) (rebuilt):\\n\";\n    printState();\n    cout << \"prefixSum(4) = \" << prefixSum(4) << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "arr[1..5]: 10 20 30 40 50 \nbit[1..5]: 10 30 30 100 50 \nprefixSum(3) = 60\nrangeSum(2, 4) = 90\nsearch(30) index = 3\n\nAfter update(3, 35):\narr[1..5]: 10 20 35 40 50 \nbit[1..5]: 10 30 35 105 50 \nrangeSum(2, 4) = 95\n\nAfter removeAt(2) (rebuilt):\narr[1..4]: 10 35 40 50 \nbit[1..4]: 10 45 40 135 \nprefixSum(4) = 135",
    "codeSections": [
      {
        "title": "add(i, delta)",
        "explanation": "Walks upward using `i += i & -i` to update every range bucket that includes index `i`."
      },
      {
        "title": "prefixSum & rangeSum",
        "explanation": "Walks downward using `i -= i & -i` to sum disjoint power-of-two blocks in `O(log n)`."
      },
      {
        "title": "update(i, newVal)",
        "explanation": "Computes `delta = newVal - arr[i]`, updates `arr[i]`, and calls `add(i, delta)`."
      },
      {
        "title": "removeAt(idx)",
        "explanation": "Because deleting shifts array indices, it rebuilds the BIT from the remaining elements in `O(n log n)`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL has no built-in Fenwick Tree container. `std::partial_sum` builds a static prefix array in `O(n)`, but point updates still take `O(n)` unless you wrap `std::vector` with the `lowbit` logic shown above.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Support fast point updates and range sum queries (`sum(l..r)`) on an array without recomputing sums from scratch each time.",
      "approach": [
        "Use 1-based arrays `arr[]` (actual values) and `bit[]` (partial sums).",
        "Notice `i & -i` isolates the lowest set bit of `i`, which is the size of the range stored at `bit[i]`.",
        "To add a delta, jump forward by `i += i & -i` until `i > n`.",
        "To compute prefix sum, jump backward by `i -= i & -i` until `i == 0`."
      ],
      "explanation": [
        {
          "line": "i += i & -i;",
          "note": "Moves to the next parent bucket covering index `i`."
        },
        {
          "line": "i -= i & -i;",
          "note": "Drops the lowest set bit to jump to the previous non-overlapping block."
        },
        {
          "line": "prefixSum(r) - prefixSum(l - 1)",
          "note": "Cancels out elements before `l`, leaving the exact sum on `[l..r]`."
        },
        {
          "line": "removeAt(idx)",
          "note": "A BIT has fixed positions, so removing an element rebuilds `bit[]` from scratch."
        }
      ],
      "dryRun": [
        {
          "step": "build({10,20,30,40,50})",
          "detail": "`bit[1..5]` becomes `[10, 30, 30, 100, 50]`."
        },
        {
          "step": "prefixSum(3)",
          "detail": "Reads `bit[3] (30) + bit[2] (30) = 60`."
        },
        {
          "step": "rangeSum(2, 4)",
          "detail": "`prefixSum(4) - prefixSum(1) = 100 - 10 = 90`."
        },
        {
          "step": "update(3, 35)",
          "detail": "Adds `delta = +5` to `bit[3]` (35) and `bit[4]` (105)."
        },
        {
          "step": "removeAt(2)",
          "detail": "Drops `20` and rebuilds `arr = [10, 35, 40, 50]`, `prefixSum(4) = 135`."
        }
      ],
      "timeComplexity": "Build: `O(n log n)` | Update / Prefix Sum / Range Sum: `O(log n)` | Search: `O(n)` | Remove (rebuild): `O(n log n)` | Space: `O(n)`"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Each index propagates once to its immediate parent `i + lowbit(i)`."
      },
      {
        "op": "Insertion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1) amort",
        "why": "`pushBack` sums at most `log2 n` disjoint blocks; middle insert needs `O(n)` rebuild."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Unordered backing array requires linear scan (binary lifting is `O(log n)` on non-negative prefix sums)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct lookup in `arr[idx]`; without `arr`, `rangeSum(idx, idx)` is `O(log n)`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Walks upward via `i += lowbit(i)` at most `⌊log2 n⌋ + 1` times (best at `i == n`)."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Logical deletion is `O(log n)` via `pointSet(idx, 0)`; physical removal rebuilds in `O(n)`."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear pass over `arr[1..n]` or `bit[1..n]`."
      }
    ],
    "note": "Range sum queries run in **O(log n)** worst case. A Fenwick Tree can also handle **range updates + point queries** using a difference array, or **range updates + range queries** using two BITs."
  },
  "practicalUses": {
    "realWorld": [
      "Adaptive arithmetic coding symbol frequency tables",
      "Real-time financial order-book cumulative volume tracking",
      "Leaderboard cumulative score bucket updates"
    ],
    "programming": [
      "Dynamic prefix sums with minimal code footprint",
      "Difference-array range-add + point-query engines",
      "2D BIT for dynamic submatrix sum queries in `O(log n · log m)`"
    ],
    "competitive": [
      "Inversion count in an array with coordinate compression",
      "Range sum queries with point updates (CSES / LeetCode)",
      "Finding the k-th active element via binary lifting on BIT"
    ],
    "interviews": [
      "Range Sum Query - Mutable (comparing BIT vs Segment Tree)",
      "Count of Smaller Numbers After Self",
      "Explaining why `i & -i` works in two's complement"
    ],
    "algorithms": [
      "Offline sweep-line interval counting",
      "Coordinate compression + frequency BIT",
      "K-th order statistic via binary lifting"
    ],
    "problems": [
      "LeetCode 307: Range Sum Query - Mutable",
      "LeetCode 315: Count of Smaller Numbers After Self",
      "LeetCode 493: Reverse Pairs",
      "CSES: Dynamic Range Sum Queries"
    ]
  }
});
