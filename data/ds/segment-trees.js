window.DSA_REGISTER_DS({
  "id": "segment-trees",
  "num": 35,
  "category": "C",
  "title": "Segment Trees",
  "shortDesc": "A binary tree built over array intervals that answers associative range queries (sum, min, max, gcd) and supports point or lazy range updates in O(log n) time.",
  "intro": {
    "what": "A **Segment Tree** is a binary tree built over a fixed-size array where each node stores an aggregate value (such as sum, minimum, maximum, or GCD) for a contiguous subarray interval `[start, end]`. Leaves represent single elements, and internal nodes merge the results of their left and right halves.",
    "howItWorks": "Stored compactly in a flat array of size `4 * n` using 1-based indexing (`left = 2*node`, `right = 2*node + 1`), the tree recursively splits `[0, n - 1]` at `mid = (start + end) / 2`. A query visits only `O(log n)` nodes by returning immediately on total overlap, returning an identity element (`0` for sum, `INT_MAX` for min) on disjoint intervals, and recursing only on partial overlaps.",
    "characteristics": [
      "**O(n) build time:** Every element is initialized once as a leaf and merged bottom-up.",
      "**O(log n) range queries:** Works for any associative operation (sum, min, max, XOR, GCD).",
      "**O(log n) point updates:** Only the `O(log n)` ancestor nodes along a single root-to-leaf path change.",
      "**4n memory bound:** A flat array of size `4 * n` safely covers any input length `n`, even non-powers of 2.",
      "**Extensible:** Adding lazy propagation extends range updates to `O(log n)` as well."
    ],
    "whenUsed": "Use a segment tree when an array receives interleaved range queries and updates—especially for non-invertible operations like range minimum/maximum or GCD where prefix sums and basic Fenwick Trees cannot directly subtract intervals."
  },
  "algorithms": [
    {
      "name": "Build & Range Sum Query",
      "explanation": "`build` recursively splits `[start, end]` at `mid` until reaching leaves (`start == end`), storing `arr[start]`, then sets `tree[node] = tree[2*node] + tree[2*node+1]` on unwind. `querySum` checks three cases against query range `[l, r]`: disjoint (`0`), completely covered (`tree[node]`), or partial overlap (recurse on both children and add their results).",
      "pseudocode": "function build(node, start, end):\n  if start == end:\n    tree[node] = arr[start]; return\n  mid = (start + end) / 2\n  build(2*node, start, mid)\n  build(2*node + 1, mid + 1, end)\n  tree[node] = tree[2*node] + tree[2*node + 1]\n\nfunction querySum(node, start, end, l, r):\n  if r < start or end < l: return 0\n  if l <= start and end <= r: return tree[node]\n  mid = (start + end) / 2\n  return querySum(2*node, start, mid, l, r)\n       + querySum(2*node + 1, mid + 1, end, l, r)",
      "timeComplexity": "O(n) build, O(log n) query",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Point Update",
      "explanation": "To update `arr[idx] = val`, descend from the root choosing only the left child (`idx <= mid`) or right child (`idx > mid`). When reaching the leaf `start == end == idx`, overwrite `tree[node] = val`. As recursion unwinds, recompute every ancestor node from its two children so subsequent range queries immediately reflect the change.",
      "pseudocode": "function update(node, start, end, idx, val):\n  if start == end:\n    tree[node] = val; return\n  mid = (start + end) / 2\n  if idx <= mid:\n    update(2*node, start, mid, idx, val)\n  else:\n    update(2*node + 1, mid + 1, end, idx, val)\n  tree[node] = tree[2*node] + tree[2*node + 1]",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Range Minimum Query (RMQ)",
      "explanation": "Replacing the merge operator `+` with `min` and the disjoint identity element `0` with `INT_MAX` converts the segment tree into an RMQ engine. Unlike a Sparse Table (which handles static arrays only), a segment tree supports both dynamic point updates and minimum queries over any `[l, r]` interval in `O(log n)` time.",
      "pseudocode": "function queryMin(node, start, end, l, r):\n  if r < start or end < l: return +INFINITY\n  if l <= start and end <= r: return tree[node]\n  mid = (start + end) / 2\n  leftMin  = queryMin(2*node, start, mid, l, r)\n  rightMin = queryMin(2*node + 1, mid + 1, end, l, r)\n  return min(leftMin, rightMin)",
      "timeComplexity": "O(n) build, O(log n) query/update",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Build & Range Sum Query",
      "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nvoid build(const vector<int>& arr, vector<int>& tree, int node, int start, int end) {\n    if (start == end) {\n        tree[node] = arr[start];\n        return;\n    }\n    int mid = (start + end) / 2;\n    build(arr, tree, 2 * node, start, mid);\n    build(arr, tree, 2 * node + 1, mid + 1, end);\n    tree[node] = tree[2 * node] + tree[2 * node + 1];\n}\n\nint querySum(const vector<int>& tree, int node, int start, int end, int l, int r) {\n    if (r < start || end < l) return 0;\n    if (l <= start && end <= r) return tree[node];\n    int mid = (start + end) / 2;\n    return querySum(tree, 2 * node, start, mid, l, r)\n         + querySum(tree, 2 * node + 1, mid + 1, end, l, r);\n}\n\nint main() {\n    vector<int> arr = {2, 4, 5, 7, 8, 9};\n    int n = static_cast<int>(arr.size());\n    vector<int> tree(4 * n, 0);\n\n    build(arr, tree, 1, 0, n - 1);\n\n    cout << \"Sum [0, 5]: \" << querySum(tree, 1, 0, n - 1, 0, 5) << endl;\n    cout << \"Sum [1, 3]: \" << querySum(tree, 1, 0, n - 1, 1, 3) << endl;\n    cout << \"Sum [2, 4]: \" << querySum(tree, 1, 0, n - 1, 2, 4) << endl;\n    return 0;\n}",
      "output": "Sum [0, 5]: 35\nSum [1, 3]: 16\nSum [2, 4]: 20"
    },
    {
      "name": "Point Update",
      "code": "#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nvoid build(const vector<int>& arr, vector<int>& tree, int node, int start, int end) {\n    if (start == end) {\n        tree[node] = arr[start];\n        return;\n    }\n    int mid = (start + end) / 2;\n    build(arr, tree, 2 * node, start, mid);\n    build(arr, tree, 2 * node + 1, mid + 1, end);\n    tree[node] = tree[2 * node] + tree[2 * node + 1];\n}\n\nvoid update(vector<int>& tree, int node, int start, int end, int idx, int val) {\n    if (start == end) {\n        tree[node] = val;\n        return;\n    }\n    int mid = (start + end) / 2;\n    if (idx <= mid) {\n        update(tree, 2 * node, start, mid, idx, val);\n    } else {\n        update(tree, 2 * node + 1, mid + 1, end, idx, val);\n    }\n    tree[node] = tree[2 * node] + tree[2 * node + 1];\n}\n\nint querySum(const vector<int>& tree, int node, int start, int end, int l, int r) {\n    if (r < start || end < l) return 0;\n    if (l <= start && end <= r) return tree[node];\n    int mid = (start + end) / 2;\n    return querySum(tree, 2 * node, start, mid, l, r)\n         + querySum(tree, 2 * node + 1, mid + 1, end, l, r);\n}\n\nint main() {\n    vector<int> arr = {2, 4, 5, 7, 8, 9};\n    int n = static_cast<int>(arr.size());\n    vector<int> tree(4 * n, 0);\n\n    build(arr, tree, 1, 0, n - 1);\n    cout << \"Before update -> Sum [1, 4]: \" << querySum(tree, 1, 0, n - 1, 1, 4) << endl;\n\n    // Update arr[2] from 5 to 10\n    update(tree, 1, 0, n - 1, 2, 10);\n    cout << \"After arr[2]=10 -> Sum [1, 4]: \" << querySum(tree, 1, 0, n - 1, 1, 4) << endl;\n\n    // Update arr[4] from 8 to 1\n    update(tree, 1, 0, n - 1, 4, 1);\n    cout << \"After arr[4]=1  -> Sum [1, 4]: \" << querySum(tree, 1, 0, n - 1, 1, 4) << endl;\n    return 0;\n}",
      "output": "Before update -> Sum [1, 4]: 24\nAfter arr[2]=10 -> Sum [1, 4]: 29\nAfter arr[4]=1  -> Sum [1, 4]: 22"
    },
    {
      "name": "Range Minimum Query (RMQ)",
      "code": "#include <algorithm>\n#include <climits>\n#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nvoid buildMin(const vector<int>& arr, vector<int>& tree, int node, int start, int end) {\n    if (start == end) {\n        tree[node] = arr[start];\n        return;\n    }\n    int mid = (start + end) / 2;\n    buildMin(arr, tree, 2 * node, start, mid);\n    buildMin(arr, tree, 2 * node + 1, mid + 1, end);\n    tree[node] = min(tree[2 * node], tree[2 * node + 1]);\n}\n\nvoid updateMin(vector<int>& tree, int node, int start, int end, int idx, int val) {\n    if (start == end) {\n        tree[node] = val;\n        return;\n    }\n    int mid = (start + end) / 2;\n    if (idx <= mid) {\n        updateMin(tree, 2 * node, start, mid, idx, val);\n    } else {\n        updateMin(tree, 2 * node + 1, mid + 1, end, idx, val);\n    }\n    tree[node] = min(tree[2 * node], tree[2 * node + 1]);\n}\n\nint queryMin(const vector<int>& tree, int node, int start, int end, int l, int r) {\n    if (r < start || end < l) return INT_MAX;\n    if (l <= start && end <= r) return tree[node];\n    int mid = (start + end) / 2;\n    return min(\n        queryMin(tree, 2 * node, start, mid, l, r),\n        queryMin(tree, 2 * node + 1, mid + 1, end, l, r)\n    );\n}\n\nint main() {\n    vector<int> arr = {7, 2, 3, 9, 5, 1, 8};\n    int n = static_cast<int>(arr.size());\n    vector<int> tree(4 * n, INT_MAX);\n\n    buildMin(arr, tree, 1, 0, n - 1);\n\n    cout << \"Min [0, 3]: \" << queryMin(tree, 1, 0, n - 1, 0, 3) << endl;\n    cout << \"Min [2, 6]: \" << queryMin(tree, 1, 0, n - 1, 2, 6) << endl;\n\n    updateMin(tree, 1, 0, n - 1, 5, 10);\n    cout << \"After arr[5]=10 -> Min [2, 6]: \" << queryMin(tree, 1, 0, n - 1, 2, 6) << endl;\n    return 0;\n}",
      "output": "Min [0, 3]: 2\nMin [2, 6]: 1\nAfter arr[5]=10 -> Min [2, 6]: 3"
    }
  ],
  "problems": [
    {
      "name": "Range Sum Query - Mutable",
      "description": "Support interleaved single-element updates and subarray sum queries in `O(log n)` time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/range-sum-query-mutable/"
    },
    {
      "name": "Count of Smaller Numbers After Self",
      "description": "Use coordinate compression with a frequency segment tree to count smaller elements to the right.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/count-of-smaller-numbers-after-self/"
    },
    {
      "name": "Falling Squares",
      "description": "Track maximum height over horizontal intervals using range-max queries and range updates.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/falling-squares/"
    },
    {
      "name": "My Calendar III",
      "description": "Track the maximum number of overlapping intervals across arbitrary booking ranges.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/my-calendar-iii/"
    }
  ]
});
