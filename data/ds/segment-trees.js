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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nint arr[100];\nint seg[400];\nint n;\n\nvoid build(int idx, int l, int r) {\n    if (l == r) {\n        seg[idx] = arr[l];\n        return;\n    }\n    int mid = (l + r) / 2;\n    build(2 * idx, l, mid);\n    build(2 * idx + 1, mid + 1, r);\n    seg[idx] = seg[2 * idx] + seg[2 * idx + 1];\n}\n\nint query(int idx, int l, int r, int ql, int qr) {\n    if (qr < l || r < ql) return 0;        // No overlap\n    if (ql <= l && r <= qr) return seg[idx]; // Complete overlap\n    int mid = (l + r) / 2;\n    return query(2 * idx, l, mid, ql, qr)\n         + query(2 * idx + 1, mid + 1, r, ql, qr);\n}\n\nvoid update(int idx, int l, int r, int pos, int val) {\n    if (l == r) {\n        arr[pos] = val;\n        seg[idx] = val;\n        return;\n    }\n    int mid = (l + r) / 2;\n    if (pos <= mid) update(2 * idx, l, mid, pos, val);\n    else update(2 * idx + 1, mid + 1, r, pos, val);\n    seg[idx] = seg[2 * idx] + seg[2 * idx + 1];\n}\n\nvoid removeVal(int pos) {\n    // Logical delete: set element to 0 so sums skip it\n    update(1, 0, n - 1, pos, 0);\n}\n\nvoid printArr() {\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    int vals[] = {2, 4, 6, 8, 10, 12};\n    n = 6;\n    for (int i = 0; i < n; i++) arr[i] = vals[i];\n\n    build(1, 0, n - 1);\n    cout << \"Array: \"; printArr();\n    cout << \"Sum [1..4]: \" << query(1, 0, n - 1, 1, 4) << endl;\n\n    update(1, 0, n - 1, 2, 10);\n    cout << \"After update arr[2]=10, Sum [1..4]: \" << query(1, 0, n - 1, 1, 4) << endl;\n\n    removeVal(3);\n    cout << \"After logical delete idx 3: \"; printArr();\n    cout << \"Sum [1..4]: \" << query(1, 0, n - 1, 1, 4) << endl;\n    return 0;\n}\n",
    "scratchOutput": "Array: 2 4 6 8 10 12 \nSum [1..4]: 28\nAfter update arr[2]=10, Sum [1..4]: 32\nAfter logical delete idx 3: 2 4 10 0 10 12 \nSum [1..4]: 24\n",
    "codeSections": [
      {
        "title": "1-Indexed Array Storage",
        "explanation": "`seg[400]` holds up to `4 * n` nodes (safe for `n <= 100`), with children at `2 * idx` and `2 * idx + 1`."
      },
      {
        "title": "build()",
        "explanation": "Stores single elements at leaf nodes (`l == r`) and sums both children on the way back up."
      },
      {
        "title": "Range Sum query()",
        "explanation": "Handles 3 textbook cases: no overlap (return `0`), full overlap (return `seg[idx]`), or partial overlap (split and add)."
      },
      {
        "title": "update() & Logical Delete",
        "explanation": "`update()` changes one leaf and refreshes its ancestors; `removeVal()` sets an element to `0` so range sums exclude it."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in Segment Tree. `std::partial_sum` builds a static prefix-sum array in `O(n)` for `O(1)` range sums, but cannot perform `O(log n)` updates. Dynamic range queries in C++ are always written from scratch or via library templates.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Build a Segment Tree for fast range sum queries, point updates, and logical deletion of array elements.",
      "approach": [
        "Store the input in `arr[100]` and tree nodes in `seg[400]` using 1-based node indexing.",
        "Write `build(idx, l, r)` to split `[l, r]` in half until `l == r` and sum children upward.",
        "Write `query(idx, l, r, ql, qr)` handling no overlap, complete overlap, and partial overlap.",
        "Write `update(idx, l, r, pos, val)` to update one leaf and recompute parent sums; implement `removeVal(pos)` as setting `pos` to `0`."
      ],
      "explanation": [
        {
          "line": "int seg[400];",
          "note": "A segment tree over `n` elements needs at most `4 * n` array slots."
        },
        {
          "line": "if (qr < l || r < ql) return 0;",
          "note": "No overlap: contributes `0` to the range sum."
        },
        {
          "line": "if (ql <= l && r <= qr) return seg[idx];",
          "note": "Complete overlap: reuse the precomputed sum without going deeper."
        },
        {
          "line": "seg[idx] = seg[2 * idx] + seg[2 * idx + 1];",
          "note": "Merges left and right child sums after building or updating."
        },
        {
          "line": "update(1, 0, n - 1, pos, 0);",
          "note": "Logical deletion replaces the value with `0` (the identity for sum) in `O(log n)` time."
        }
      ],
      "dryRun": [
        {
          "step": "build(1, 0, 5)",
          "detail": "Array `{2,4,6,8,10,12}`; root `seg[1] = 42`."
        },
        {
          "step": "query [1..4]",
          "detail": "Adds `arr[1]+arr[2]+arr[3]+arr[4]` = `4+6+8+10 = 28`."
        },
        {
          "step": "update arr[2]=10",
          "detail": "Updates leaf for index `2` and ancestor sums; `Sum [1..4]` becomes `4+10+8+10 = 32`."
        },
        {
          "step": "removeVal(3)",
          "detail": "Sets `arr[3] = 0`; array becomes `2 4 10 0 10 12` and `Sum [1..4]` becomes `24`."
        }
      ],
      "timeComplexity": "`build` takes **O(n)** time. `query`, `update`, and `removeVal` each take **O(log n)** time. Space complexity is **O(n)** (`4n` slots)."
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
