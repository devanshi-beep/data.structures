window.DSA_REGISTER_DS({
  "id": "segment-trees",
  "num": 35,
  "category": "C",
  "title": "Segment Trees",
  "shortDesc": "A binary tree built over array intervals that answers associative range queries (sum, min, max, gcd) and supports point or lazy range updates in O(log n) time.",
  "parentRelationship": "Complete/nearly-complete array-backed interval tree (`4n` size). More flexible than Fenwick Trees (#52) because it handles non-invertible operations like min/max and arbitrary range updates via lazy propagation.",
  "tags": [
    "Trees",
    "Range Query",
    "Lazy Propagation",
    "O(log n)",
    "CP"
  ],
  "intro": {
    "what": "A **Segment Tree** is a binary tree where each node stores an aggregate result (sum, minimum, maximum, XOR, GCD, etc.) for a contiguous sub-interval `[start, end]` of an underlying array. The root covers `[0, n - 1]`, each internal node splits its interval in half, and leaves represent single elements.",
    "purpose": "To balance fast **range queries** (`O(log n)`) with fast **point and range updates** (`O(log n)`) on mutable arrays.",
    "whyDeveloped": "Prefix sums answer range sum queries in `O(1)` but take `O(n)` to update an element. Naive arrays update in `O(1)` but take `O(n)` per range query. Segment trees achieve `O(log n)` for *both*.",
    "problemSolved": "Eliminates the `O(n)` bottleneck in dynamic range aggregation problems (sums, min/max, range-add + range-query, interval scheduling).",
    "whereUsed": [
      "Competitive programming dynamic range sum/min/max/GCD queries",
      "Database analytics and time-series rollup queries",
      "Computational geometry (rectangle union area, skyline/sweep-line)",
      "Graphics/UI interval hit-testing and scheduling calendars"
    ],
    "whenToUse": [
      "Both range queries AND updates (point or range) happen frequently",
      "The query operation is associative (sum, min, max, GCD, matrix product)",
      "Non-invertible queries (min/max) where Fenwick Tree cannot subtract prefixes"
    ],
    "whenToAvoid": [
      "The array never changes (use prefix sums for `O(1)` sum or Sparse Table for `O(1)` min/max)",
      "Only point-add + prefix-sum queries are needed (Fenwick Tree is shorter and uses `n` space instead of `4n`)",
      "Very tight memory limits where `4n` `long long` arrays exceed budget"
    ]
  },
  "internalWorking": {
    "overview": "Stored in a 1-indexed array of size `4n` (`tree` for aggregates, `lazy` for pending range additions). Each node `node` covers `[start, end]` with children `2*node` (`[start, mid]`) and `2*node+1` (`[mid+1, end]`). **Lazy propagation** defers pushing range updates down to children until a future query or update actually visits them.",
    "memoryLayout": "Two contiguous `std::vector<long long>` buffers of size `4 * n` (guarantees enough slots even when `n` is not a power of 2). Using `long long` prevents 32-bit overflow during summed range additions.",
    "organization": "Node `1` is the root covering `[0, n - 1]`. Every internal node stores `merge(leftChild, rightChild)`—for sum, `tree[2*node] + tree[2*node + 1]`.",
    "accessMechanism": "Recursive top-down interval splitting. Any query range `[l, r]` decomposes into at most `4 log2(n)` disjoint tree nodes, yielding guaranteed `O(log n)` execution.",
    "properties": [
      "**4n memory bound:** Tight upper bound for 1-indexed recursive segment tree arrays when `n` is arbitrary.",
      "**O(n) build:** Visits every tree node once (at most `2n - 1` active nodes).",
      "**Lazy invariant:** If `lazy[node] != 0`, `tree[node]` already reflects that pending update, while its descendants do *not* yet.",
      "**Identity element:** Disjoint segments return `0` for sum (`+INF` for min, `-INF` for max)."
    ],
    "allocation": "Contiguous `std::vector<long long>` arrays resized cleanly in `build()`; zero manual `new`/`delete` calls.",
    "pointersRefs": "Uses 1-based implicit indexing (`left = 2*node`, `right = 2*node+1`) rather than node pointers, keeping cache behavior strong.",
    "diagram": "Array: [10, 20, 30, 40, 50]  (n = 5)\n\n                     [0..4] sum=150 (node 1)\n                    /                        \\\n          [0..2] sum=60 (node 2)      [3..4] sum=90 (node 3)\n          /              \\            /              \\\n   [0..1] sum=30    [2..2] 30   [3..3] 40       [4..4] 50\n    /         \\\n[0..0] 10  [1..1] 20\n\nQuery [1..3] splits into: [1..1](20) + [2..2](30) + [3..3](40) = 90\nLazy rangeAdd [0..2] +5: updates node 2 (+15) & tags lazy[2]+=5, stops early!"
  },
  "crud": {
    "create": {
      "summary": "`build(arr)` constructs the entire tree in `O(n)`. `appendElement(val)` collects current leaves (with lazy updates pushed) and rebuilds in `O(n)`.",
      "details": [
        "Because segment trees store fixed-size interval partitions, growing the array requires rebuilding (unless using a dynamic/implicit segment tree)."
      ]
    },
    "read": {
      "summary": "`rangeSum(l, r)` returns the inclusive sum in `O(log n)`, pushing down pending lazy tags on partial overlaps.",
      "details": [
        "Throws `std::out_of_range` if bounds are invalid or tree is empty.",
        "Total overlap returns `tree[node]` immediately without descending."
      ]
    },
    "update": {
      "summary": "Supports both `pointUpdate(idx, newVal)` and lazy `rangeAdd(l, r, delta)` in `O(log n)` time.",
      "details": [
        "Both operations call `push()` before descending so point updates and lazy range adds never conflict.",
        "Pulls child sums back up (`tree[node] = tree[2*node] + tree[2*node+1]`) as recursion unwinds."
      ]
    },
    "deleteOp": {
      "summary": "Offers **logical delete** (`logicalDelete(idx)`, resets element to identity `0` in `O(log n)`) and **physical delete** (`physicalDelete(idx)`, shrinks array and rebuilds in `O(n)`).",
      "details": [
        "Logical deletion is the standard technique in competitive programming when array indices must remain stable."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty SegmentTree",
        "state": "n = 0, [empty]"
      },
      {
        "step": "2",
        "operation": "build({10, 20, 30, 40, 50})",
        "state": "leaves=[10,20,30,40,50], totalSum=150"
      },
      {
        "step": "3",
        "operation": "rangeSum(1, 3), rangeSum(0, 4)",
        "state": "rangeSum(1,3)=90, rangeSum(0,4)=150 (O(log n))"
      },
      {
        "step": "4",
        "operation": "pointUpdate(idx=2, 30->35)",
        "state": "leaves=[10,20,35,40,50], rangeSum(1,3)=95, totalSum=155"
      },
      {
        "step": "5",
        "operation": "rangeAdd(0..2, +5) then logicalDelete(idx=1)",
        "state": "after +5: [15,25,40,40,50]; after delete idx=1 -> [15,0,40,40,50], totalSum=145"
      },
      {
        "step": "6",
        "operation": "appendElement(60) & physicalDelete(idx=1)",
        "state": "final=[15,40,40,50,60], totalSum=205"
      }
    ],
    "specialCases": {
      "summary": "Segment trees require careful sizing, overflow protection, and consistent lazy push ordering.",
      "limitations": [
        {
          "title": "Why 4n Instead of 2n?",
          "explanation": "A recursive 1-indexed segment tree leaves gaps when `n` is not a power of 2; the deepest node index can approach `4n`.",
          "workaround": "Always allocate `4 * n` for recursive segment trees (iterative bottom-up trees use exactly `2n`).",
          "complexity": "O(n) space"
        },
        {
          "title": "Integer Overflow on Range Additions",
          "explanation": "Adding `10^9` across `10^5` elements yields sums exceeding 32-bit `int` max (`~2.1e9`).",
          "workaround": "Store `tree` and `lazy` as `long long`.",
          "complexity": "8 bytes per slot"
        },
        {
          "title": "Forgetting push() Before Partial Descend",
          "explanation": "Reading or overwriting a child without pushing pending lazy updates yields stale sums.",
          "workaround": "Call `push(node, start, end)` on every partial overlap in `queryRec`, `pointUpdateRec`, `rangeAddRec`, and `collectLeaves`.",
          "complexity": "O(1) per visited node"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <vector>\n\nclass SegmentTree {\nprivate:\n    int n;\n    std::vector<long long> tree;\n    std::vector<long long> lazy;\n\n    void buildRec(const std::vector<int>& arr, int node, int start, int end) {\n        if (start == end) {\n            tree[node] = arr[start];\n            return;\n        }\n        int mid = start + (end - start) / 2;\n        buildRec(arr, 2 * node, start, mid);\n        buildRec(arr, 2 * node + 1, mid + 1, end);\n        tree[node] = tree[2 * node] + tree[2 * node + 1];\n    }\n\n    void push(int node, int start, int end) {\n        if (lazy[node] != 0 && start != end) {\n            int mid = start + (end - start) / 2;\n            long long val = lazy[node];\n            tree[2 * node] += val * (mid - start + 1);\n            lazy[2 * node] += val;\n            tree[2 * node + 1] += val * (end - mid);\n            lazy[2 * node + 1] += val;\n            lazy[node] = 0;\n        }\n    }\n\n    long long queryRec(int node, int start, int end, int l, int r) {\n        if (r < start || end < l) return 0; // Identity for sum\n        if (l <= start && end <= r) return tree[node];\n        push(node, start, end);\n        int mid = start + (end - start) / 2;\n        return queryRec(2 * node, start, mid, l, r)\n             + queryRec(2 * node + 1, mid + 1, end, l, r);\n    }\n\n    void pointUpdateRec(int node, int start, int end, int idx, int newVal) {\n        if (start == end) {\n            tree[node] = newVal;\n            lazy[node] = 0;\n            return;\n        }\n        push(node, start, end);\n        int mid = start + (end - start) / 2;\n        if (idx <= mid) {\n            pointUpdateRec(2 * node, start, mid, idx, newVal);\n        } else {\n            pointUpdateRec(2 * node + 1, mid + 1, end, idx, newVal);\n        }\n        tree[node] = tree[2 * node] + tree[2 * node + 1];\n    }\n\n    void rangeAddRec(int node, int start, int end, int l, int r, long long delta) {\n        if (r < start || end < l) return;\n        if (l <= start && end <= r) {\n            tree[node] += delta * (end - start + 1);\n            lazy[node] += delta;\n            return;\n        }\n        push(node, start, end);\n        int mid = start + (end - start) / 2;\n        rangeAddRec(2 * node, start, mid, l, r, delta);\n        rangeAddRec(2 * node + 1, mid + 1, end, l, r, delta);\n        tree[node] = tree[2 * node] + tree[2 * node + 1];\n    }\n\n    void collectLeaves(int node, int start, int end, std::vector<long long>& out) {\n        if (start == end) {\n            out[start] = tree[node];\n            return;\n        }\n        push(node, start, end);\n        int mid = start + (end - start) / 2;\n        collectLeaves(2 * node, start, mid, out);\n        collectLeaves(2 * node + 1, mid + 1, end, out);\n    }\n\npublic:\n    SegmentTree() : n(0) {}\n\n    explicit SegmentTree(const std::vector<int>& arr) : n(0) {\n        build(arr);\n    }\n\n    // O(n) creation / rebuild\n    void build(const std::vector<int>& arr) {\n        n = static_cast<int>(arr.size());\n        if (n == 0) {\n            tree.clear();\n            lazy.clear();\n            return;\n        }\n        tree.assign(4 * n, 0);\n        lazy.assign(4 * n, 0);\n        buildRec(arr, 1, 0, n - 1);\n    }\n\n    int size() const { return n; }\n    bool empty() const { return n == 0; }\n\n    // O(log n) inclusive range sum query [l, r]\n    long long rangeSum(int l, int r) {\n        if (n == 0 || l < 0 || r >= n || l > r) {\n            throw std::out_of_range(\"Invalid range for rangeSum\");\n        }\n        return queryRec(1, 0, n - 1, l, r);\n    }\n\n    // O(log n) point update: arr[idx] = newVal\n    void pointUpdate(int idx, int newVal) {\n        if (idx < 0 || idx >= n) {\n            throw std::out_of_range(\"Index out of range for pointUpdate\");\n        }\n        pointUpdateRec(1, 0, n - 1, idx, newVal);\n    }\n\n    // O(log n) range add with lazy propagation: arr[i] += delta for i in [l, r]\n    void rangeAdd(int l, int r, long long delta) {\n        if (n == 0 || l < 0 || r >= n || l > r) {\n            throw std::out_of_range(\"Invalid range for rangeAdd\");\n        }\n        rangeAddRec(1, 0, n - 1, l, r, delta);\n    }\n\n    // Append element via rebuild: O(n)\n    void appendElement(int val) {\n        std::vector<int> vals(n + 1);\n        if (n > 0) {\n            std::vector<long long> current(n);\n            collectLeaves(1, 0, n - 1, current);\n            for (int i = 0; i < n; ++i) vals[i] = static_cast<int>(current[i]);\n        }\n        vals[n] = val;\n        build(vals);\n    }\n\n    // Logical delete: reset arr[idx] to sum identity (0) in O(log n)\n    void logicalDelete(int idx) {\n        pointUpdate(idx, 0);\n    }\n\n    // Physical delete: remove index and rebuild in O(n)\n    void physicalDelete(int idx) {\n        if (idx < 0 || idx >= n) {\n            throw std::out_of_range(\"Index out of range for physicalDelete\");\n        }\n        std::vector<long long> current(n);\n        collectLeaves(1, 0, n - 1, current);\n        std::vector<int> rebuilt;\n        for (int i = 0; i < n; ++i) {\n            if (i != idx) rebuilt.push_back(static_cast<int>(current[i]));\n        }\n        build(rebuilt);\n    }\n\n    void display(const char* label) {\n        std::cout << label << \": \";\n        if (n == 0) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        std::vector<long long> leaves(n);\n        collectLeaves(1, 0, n - 1, leaves);\n        std::cout << \"[\";\n        for (int i = 0; i < n; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << leaves[i];\n        }\n        std::cout << \"] | totalSum=\" << tree[1] << \"\\n\";\n    }\n};\n\nint main() {\n    SegmentTree st;\n    st.display(\"1. Empty\");\n\n    st.build({10, 20, 30, 40, 50});\n    st.display(\"2. Built from {10,20,30,40,50}\");\n\n    std::cout << \"3. rangeSum(1, 3) = \" << st.rangeSum(1, 3)\n              << \" | rangeSum(0, 4) = \" << st.rangeSum(0, 4) << \"\\n\";\n\n    st.pointUpdate(2, 35);\n    st.display(\"4. After pointUpdate(idx=2, 30->35)\");\n    std::cout << \"   rangeSum(1, 3) = \" << st.rangeSum(1, 3) << \"\\n\";\n\n    st.rangeAdd(0, 2, 5);\n    st.display(\"5. After lazy rangeAdd(0..2, +5)\");\n    std::cout << \"   rangeSum(0, 2) = \" << st.rangeSum(0, 2) << \"\\n\";\n\n    st.logicalDelete(1);\n    st.display(\"6. After logicalDelete(idx=1 -> 0)\");\n\n    st.appendElement(60);\n    st.display(\"7. After appendElement(60) [rebuild]\");\n\n    st.physicalDelete(1);\n    st.display(\"8. After physicalDelete(idx=1) [rebuild]\");\n    return 0;\n}\n",
    "scratchOutput": "1. Empty: [empty]\n2. Built from {10,20,30,40,50}: [10, 20, 30, 40, 50] | totalSum=150\n3. rangeSum(1, 3) = 90 | rangeSum(0, 4) = 150\n4. After pointUpdate(idx=2, 30->35): [10, 20, 35, 40, 50] | totalSum=155\n   rangeSum(1, 3) = 95\n5. After lazy rangeAdd(0..2, +5): [15, 25, 40, 40, 50] | totalSum=170\n   rangeSum(0, 2) = 80\n6. After logicalDelete(idx=1 -> 0): [15, 0, 40, 40, 50] | totalSum=145\n7. After appendElement(60) [rebuild]: [15, 0, 40, 40, 50, 60] | totalSum=205\n8. After physicalDelete(idx=1) [rebuild]: [15, 40, 40, 50, 60] | totalSum=205",
    "codeSections": [
      {
        "title": "1-Indexed 4n Storage",
        "explanation": "`tree` and `lazy` use `long long` sized to `4 * n` to guarantee safe recursive child addressing and prevent sum overflow."
      },
      {
        "title": "buildRec()",
        "explanation": "Splits `[start, end]` at `mid` down to leaf assignments, then pulls sums upward in `O(n)` total time."
      },
      {
        "title": "push() Lazy Propagation",
        "explanation": "Transfers a parent's pending `lazy[node]` delta to both children, multiplying by each child's segment length."
      },
      {
        "title": "queryRec(), pointUpdateRec(), rangeAddRec()",
        "explanation": "All three execute in `O(log n)` and interoperate seamlessly because every partial descent flushes pending lazy tags first."
      },
      {
        "title": "appendElement() & logical/physical Delete",
        "explanation": "Supports `O(log n)` logical deletion (replace with sum identity `0`) plus `O(n)` append/physical removal via `collectLeaves()` and rebuild."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in Segment Tree. `std::partial_sum` builds a static prefix-sum array in `O(n)` for `O(1)` range sums, but cannot perform `O(log n)` updates. Dynamic range queries in C++ are always written from scratch or via library templates.",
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
        "why": "Builds at most 2n-1 active nodes inside a 4n buffer."
      },
      {
        "op": "Insertion",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Appending to a static-partition segment tree rebuilds the tree."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Range query decomposes `[l, r]` into O(log n) disjoint nodes."
      },
      {
        "op": "Access",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Single-element read with lazy tags active calls `rangeSum(i, i)`."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Both point updates and lazy range adds visit O(log n) nodes."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1) / O(n)",
        "why": "Logical delete (set to identity) is O(log n); physical erase rebuilds in O(n)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n)",
        "why": "`collectLeaves()` flushes lazy tags and extracts all n values once."
      }
    ],
    "note": "Constant factor for iterative bottom-up segment trees is even smaller (`2n` memory, zero recursion), though recursive trees with lazy propagation are much easier to adapt to complex node merges."
  },
  "practicalUses": {
    "realWorld": [
      "Real-time financial/telemetry range aggregates (min, max, sum over time windows)",
      "Database OLAP window queries over mutable partitions",
      "2D/1D geometry sweep-line algorithms for CAD and map engines"
    ],
    "programming": [
      "Dynamic cumulative frequency tables (order statistics)",
      "Scheduler availability tracking (range add / min free slots)",
      "Customizable merge monoids (GCD, matrix multiplication, maximum subarray sum)"
    ],
    "competitive": [
      "Range sum / range min / range max with point & range updates",
      "Walk on segment tree (`k`-th element or first element `>= x` in `O(log n)`)",
      "Offline sweep-line + coordinate compression queries"
    ],
    "interviews": [
      "Range Sum Query - Mutable (LeetCode 307)",
      "Comparing Segment Tree vs Fenwick Tree (BIT) vs Sparse Table",
      "Explaining how lazy propagation keeps range updates at `O(log n)`"
    ],
    "algorithms": [
      "Lazy Propagation",
      "Segment Tree Walk (binary search on tree)",
      "Sweep-Line + Coordinate Compression",
      "Persistent Segment Trees (range version history)"
    ],
    "problems": [
      "Range Sum Query - Mutable (LeetCode 307)",
      "Count of Smaller Numbers After Self (LeetCode 315)",
      "Falling Squares (LeetCode 699)",
      "My Calendar III (LeetCode 732)"
    ]
  }
});
