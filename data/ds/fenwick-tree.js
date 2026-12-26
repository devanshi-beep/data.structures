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
    "scratchCode": "#include <iostream>\n#include <vector>\n\nclass FenwickTree {\nprivate:\n    int n;\n    std::vector<int> arr; // 1-based original values\n    std::vector<int> bit; // 1-based Binary Indexed Tree\n\n    static int lowbit(int i) {\n        return i & -i;\n    }\n\n    // O(n) construction using parent propagation\n    void buildFromArr() {\n        bit.assign(n + 1, 0);\n        for (int i = 1; i <= n; ++i) {\n            bit[i] += arr[i];\n            int parent = i + lowbit(i);\n            if (parent <= n) {\n                bit[parent] += bit[i];\n            }\n        }\n    }\n\npublic:\n    FenwickTree() : n(0), arr(1, 0), bit(1, 0) {}\n\n    explicit FenwickTree(const std::vector<int>& values) {\n        build(values);\n    }\n\n    // CREATE / BUILD in O(n)\n    void build(const std::vector<int>& values) {\n        n = static_cast<int>(values.size());\n        arr.assign(n + 1, 0);\n        for (int i = 0; i < n; ++i) {\n            arr[i + 1] = values[i];\n        }\n        buildFromArr();\n    }\n\n    int size() const { return n; }\n    bool empty() const { return n == 0; }\n\n    // INSERT at end in O(log n) without full rebuild\n    void pushBack(int value) {\n        ++n;\n        arr.push_back(value);\n        int sum = value;\n        int span = lowbit(n);\n        for (int idx = n - 1; idx > n - span; idx -= lowbit(idx)) {\n            sum += bit[idx];\n        }\n        bit.push_back(sum);\n    }\n\n    // UPDATE: add delta at 1-based index in O(log n)\n    bool pointAdd(int idx, int delta) {\n        if (idx < 1 || idx > n) return false;\n        arr[idx] += delta;\n        for (int i = idx; i <= n; i += lowbit(i)) {\n            bit[i] += delta;\n        }\n        return true;\n    }\n\n    // UPDATE: set arr[idx] = newValue in O(log n)\n    bool pointSet(int idx, int newValue) {\n        if (idx < 1 || idx > n) return false;\n        int delta = newValue - arr[idx];\n        return pointAdd(idx, delta);\n    }\n\n    // READ: prefix sum arr[1..idx] in O(log n)\n    int prefixSum(int idx) const {\n        if (idx < 1) return 0;\n        if (idx > n) idx = n;\n        int sum = 0;\n        for (int i = idx; i > 0; i -= lowbit(i)) {\n            sum += bit[i];\n        }\n        return sum;\n    }\n\n    // READ: range sum arr[l..r] in O(log n)\n    int rangeSum(int l, int r) const {\n        if (n == 0 || l > r) return 0;\n        if (l < 1) l = 1;\n        if (r > n) r = n;\n        return prefixSum(r) - prefixSum(l - 1);\n    }\n\n    // READ: access element at 1-based index in O(1) (via arr)\n    int get(int idx) const {\n        if (idx < 1 || idx > n) return 0;\n        return arr[idx];\n    }\n\n    // READ: linear search returning 1-based index or -1\n    int search(int target) const {\n        for (int i = 1; i <= n; ++i) {\n            if (arr[i] == target) return i;\n        }\n        return -1;\n    }\n\n    // DELETE (logical zeroing) in O(log n): keeps indices stable\n    bool logicalDelete(int idx) {\n        if (idx < 1 || idx > n) return false;\n        return pointSet(idx, 0);\n    }\n\n    // DELETE (physical removal + O(n) rebuild)\n    bool deleteAndRebuild(int idx) {\n        if (idx < 1 || idx > n) return false;\n        arr.erase(arr.begin() + idx);\n        --n;\n        buildFromArr();\n        return true;\n    }\n\n    void display() const {\n        std::cout << \"arr[1..\" << n << \"]: [\";\n        for (int i = 1; i <= n; ++i) {\n            std::cout << arr[i] << (i < n ? \", \" : \"\");\n        }\n        std::cout << \"] | bit[1..\" << n << \"]: [\";\n        for (int i = 1; i <= n; ++i) {\n            std::cout << bit[i] << (i < n ? \", \" : \"\");\n        }\n        std::cout << \"]\\n\";\n    }\n};\n\nint main() {\n    FenwickTree ft;\n    std::cout << \"Empty BIT? \" << (ft.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Build O(n) with 10, 20, 30, 40, 50\n    ft.build({10, 20, 30, 40, 50});\n    std::cout << \"After build: \";\n    ft.display();\n\n    // Read operations\n    std::cout << \"prefixSum(3) = \" << ft.prefixSum(3) << \"\\n\";\n    std::cout << \"rangeSum(2, 4) = \" << ft.rangeSum(2, 4) << \"\\n\";\n    std::cout << \"search(30) index = \" << ft.search(30) << \"\\n\";\n\n    // Update: 30 -> 35 (index 3)\n    ft.pointSet(3, 35);\n    std::cout << \"After pointSet(3, 35): \";\n    ft.display();\n    std::cout << \"rangeSum(2, 4) = \" << ft.rangeSum(2, 4) << \"\\n\";\n\n    // Insert at end in O(log n)\n    ft.pushBack(60);\n    std::cout << \"After pushBack(60): \";\n    ft.display();\n    std::cout << \"prefixSum(6) = \" << ft.prefixSum(6) << \"\\n\";\n\n    // Logical delete index 2 (20 -> 0)\n    ft.logicalDelete(2);\n    std::cout << \"After logicalDelete(2): \";\n    ft.display();\n    std::cout << \"rangeSum(1, 3) = \" << ft.rangeSum(1, 3) << \"\\n\";\n\n    // Physical delete index 2 + O(n) rebuild\n    ft.deleteAndRebuild(2);\n    std::cout << \"After deleteAndRebuild(2): \";\n    ft.display();\n    std::cout << \"rangeSum(1, 3) = \" << ft.rangeSum(1, 3) << \"\\n\";\n\n    return 0;\n}\n",
    "scratchOutput": "Empty BIT? yes\nAfter build: arr[1..5]: [10, 20, 30, 40, 50] | bit[1..5]: [10, 30, 30, 100, 50]\nprefixSum(3) = 60\nrangeSum(2, 4) = 90\nsearch(30) index = 3\nAfter pointSet(3, 35): arr[1..5]: [10, 20, 35, 40, 50] | bit[1..5]: [10, 30, 35, 105, 50]\nrangeSum(2, 4) = 95\nAfter pushBack(60): arr[1..6]: [10, 20, 35, 40, 50, 60] | bit[1..6]: [10, 30, 35, 105, 50, 110]\nprefixSum(6) = 215\nAfter logicalDelete(2): arr[1..6]: [10, 0, 35, 40, 50, 60] | bit[1..6]: [10, 10, 35, 85, 50, 110]\nrangeSum(1, 3) = 45\nAfter deleteAndRebuild(2): arr[1..5]: [10, 35, 40, 50, 60] | bit[1..5]: [10, 45, 40, 135, 60]\nrangeSum(1, 3) = 85",
    "codeSections": [
      {
        "title": "lowbit(i) & buildFromArr()",
        "explanation": "Uses `i & -i` and a single forward pass to propagate each node's value to `i + lowbit(i)` in `O(n)` time."
      },
      {
        "title": "pushBack(value)",
        "explanation": "Appends to `arr` and computes the new `bit[n]` by summing disjoint trailing sub-ranges inside `lowbit(n)`."
      },
      {
        "title": "pointAdd / pointSet",
        "explanation": "Maintains backing `arr` alongside `bit` so assignments compute `delta = newValue - arr[idx]` in `O(1)` before propagating."
      },
      {
        "title": "prefixSum / rangeSum",
        "explanation": "Strips `lowbit` downward to accumulate `[1..idx]`, then subtracts `prefixSum(l - 1)` for arbitrary `[l..r]` queries."
      },
      {
        "title": "logicalDelete vs deleteAndRebuild",
        "explanation": "Demonstrates both `O(log n)` zeroing (preserving indices) and `O(n)` physical removal with rebuild."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL has no built-in Fenwick Tree container. `std::partial_sum` builds a static prefix array in `O(n)`, but point updates still take `O(n)` unless you wrap `std::vector` with the `lowbit` logic shown above.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
