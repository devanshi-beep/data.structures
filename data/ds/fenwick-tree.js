window.DSA_REGISTER_DS({
  "id": "fenwick-tree",
  "num": 52,
  "category": "F",
  "title": "Fenwick Tree (BIT)",
  "shortDesc": "Compact 1-based array structure supporting O(log n) point updates and prefix/range sums using bit tricks (i & -i).",
  "intro": {
    "what": "A **Fenwick Tree**, also called a **Binary Indexed Tree (BIT)**, is a compact 1-based array structure that maintains cumulative prefix aggregates (most commonly sums) while allowing single-element updates in `O(log n)` time.",
    "howItWorks": "Each 1-based index `i` in `bit[]` stores the sum of a contiguous range ending at `i` of length `lowbit(i) = i & -i`. To query `prefixSum(i)`, repeatedly add `bit[i]` and subtract `i & -i` until `i == 0`. To update index `i` by `delta`, repeatedly add `delta` to `bit[i]` and advance `i += i & -i` until `i > n`. A range sum `[l, r]` is simply `prefixSum(r) - prefixSum(l - 1)`.",
    "characteristics": [
      "Uses **1-based indexing** because `lowbit(0) == 0` would cause an infinite loop",
      "Requires only `n + 1` integers of extra space (far smaller than a `4n` Segment Tree)",
      "Supports both point update and prefix/range query in `O(log n)` worst-case time",
      "Best suited for **invertible associative operations** such as addition and XOR",
      "Excellent cache locality and tiny constant factor due to flat contiguous array storage"
    ],
    "whenUsed": "Use a Fenwick Tree when you need frequent point updates alongside prefix or range sums (or XORs) with minimal memory and code overhead, such as in frequency tables, inversion counting, and competitive programming. Prefer a Segment Tree for non-invertible queries like range minimum or GCD with updates."
  },
  "algorithms": [
    {
      "name": "Point Update & Prefix/Range Sum",
      "explanation": "Maintains a dynamic array under single-element additions (`add`) and range sum queries (`rangeSum`). Starting from 1-based index `i`, updates walk upward through covering buckets via `i += i & -i`, while prefix queries walk downward through disjoint power-of-two blocks via `i -= i & -i`.",
      "pseudocode": "function add(i, delta):\n    while i <= n:\n        bit[i] += delta\n        i += (i & -i)\n\nfunction prefixSum(i):\n    sum = 0\n    while i > 0:\n        sum += bit[i]\n        i -= (i & -i)\n    return sum\n\nfunction rangeSum(l, r):\n    return prefixSum(r) - prefixSum(l - 1)",
      "timeComplexity": "O(log n) update & query, O(n log n) build",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Count Inversions Using BIT",
      "explanation": "Counts pairs `(i, j)` with `i < j` and `arr[i] > arr[j]`. First coordinate-compresses array values into `1..m`. Scanning left to right, for each element with rank `r`, every previously inserted element with rank strictly greater than `r` forms an inversion: `seen - prefixSum(r)`. Then insert `r` with `add(r, 1)`.",
      "pseudocode": "compress arr values into ranks 1..m\ninversions = 0\nfor each index i from 0 to n - 1:\n    r = rank(arr[i])\n    inversions += i - prefixSum(r)\n    add(r, 1)\nreturn inversions",
      "timeComplexity": "O(n log n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Point Update & Prefix/Range Sum",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass FenwickTree {\n    int n;\n    vector<int> bit;\n\npublic:\n    FenwickTree(int size) : n(size), bit(size + 1, 0) {}\n\n    void add(int i, int delta) {\n        for (; i <= n; i += i & -i) {\n            bit[i] += delta;\n        }\n    }\n\n    int prefixSum(int i) const {\n        int sum = 0;\n        for (; i > 0; i -= i & -i) {\n            sum += bit[i];\n        }\n        return sum;\n    }\n\n    int rangeSum(int l, int r) const {\n        return prefixSum(r) - prefixSum(l - 1);\n    }\n};\n\nint main() {\n    vector<int> arr = {0, 3, 2, -1, 6, 5, 4, -3, 3}; // 1-based\n    int n = (int)arr.size() - 1;\n    FenwickTree ft(n);\n\n    for (int i = 1; i <= n; i++) {\n        ft.add(i, arr[i]);\n    }\n\n    cout << \"prefixSum(4) = \" << ft.prefixSum(4) << endl;\n    cout << \"rangeSum(2, 6) = \" << ft.rangeSum(2, 6) << endl;\n\n    ft.add(3, 5); // arr[3] changes from -1 to 4\n    cout << \"After add(3, +5):\" << endl;\n    cout << \"prefixSum(4) = \" << ft.prefixSum(4) << endl;\n    cout << \"rangeSum(2, 6) = \" << ft.rangeSum(2, 6) << endl;\n    return 0;\n}",
      "output": "prefixSum(4) = 10\nrangeSum(2, 6) = 16\nAfter add(3, +5):\nprefixSum(4) = 15\nrangeSum(2, 6) = 21"
    },
    {
      "name": "Count Inversions Using BIT",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass FenwickTree {\n    int n;\n    vector<int> bit;\n\npublic:\n    FenwickTree(int size) : n(size), bit(size + 1, 0) {}\n\n    void add(int i, int delta) {\n        for (; i <= n; i += i & -i) {\n            bit[i] += delta;\n        }\n    }\n\n    int prefixSum(int i) const {\n        int sum = 0;\n        for (; i > 0; i -= i & -i) {\n            sum += bit[i];\n        }\n        return sum;\n    }\n};\n\nlong long countInversions(const vector<int>& arr) {\n    vector<int> vals = arr;\n    sort(vals.begin(), vals.end());\n    vals.erase(unique(vals.begin(), vals.end()), vals.end());\n\n    FenwickTree ft((int)vals.size());\n    long long inversions = 0;\n\n    for (int i = 0; i < (int)arr.size(); i++) {\n        int rank = (int)(lower_bound(vals.begin(), vals.end(), arr[i]) - vals.begin()) + 1;\n        inversions += (i - ft.prefixSum(rank));\n        ft.add(rank, 1);\n    }\n    return inversions;\n}\n\nint main() {\n    vector<int> arr = {8, 4, 2, 1};\n    cout << \"Array: 8 4 2 1\" << endl;\n    cout << \"Inversions: \" << countInversions(arr) << endl;\n\n    vector<int> arr2 = {3, 1, 2, 5, 4};\n    cout << \"Array: 3 1 2 5 4\" << endl;\n    cout << \"Inversions: \" << countInversions(arr2) << endl;\n    return 0;\n}",
      "output": "Array: 8 4 2 1\nInversions: 6\nArray: 3 1 2 5 4\nInversions: 3"
    }
  ],
  "problems": [
    {
      "name": "Range Sum Query - Mutable",
      "description": "Support efficient single-element updates and subarray sum queries using a Fenwick Tree.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/range-sum-query-mutable/"
    },
    {
      "name": "Count of Smaller Numbers After Self",
      "description": "For each element, count how many elements to its right are strictly smaller via coordinate compression and a BIT.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/count-of-smaller-numbers-after-self/"
    },
    {
      "name": "Reverse Pairs",
      "description": "Count index pairs `(i, j)` where `i < j` and `nums[i] > 2 * nums[j]` using a BIT or merge sort.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/reverse-pairs/"
    },
    {
      "name": "Count Inversions",
      "description": "Find the total number of inversion pairs `(i, j)` with `i < j` and `arr[i] > arr[j]`.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/inversion-of-array-1587115620/1"
    }
  ]
});
