window.DSA_REGISTER_DS({
  "id": "sparse-table",
  "num": 53,
  "category": "F",
  "title": "Sparse Table",
  "shortDesc": "Static preprocessing table storing power-of-two interval answers to serve idempotent range queries (min, max, GCD) in O(1) time.",
  "intro": {
    "what": "A **Sparse Table** is a static data structure that precomputes answers for all subarrays whose length is a power of two (`2^k`). For **idempotent** operations like `min`, `max`, and `gcd`, it answers any range query `[l, r]` in **`O(1)` time**.",
    "howItWorks": "Entry `st[k][i]` stores the aggregate of the subarray `[i, i + 2^k - 1]`. It is built via dynamic programming: `st[k][i] = combine(st[k-1][i], st[k-1][i + 2^(k-1)])`. To answer query `[l, r]` of length `len = r - l + 1`, let `k = floor(log2(len))` and combine the two overlapping blocks `[l, l + 2^k - 1]` and `[r - 2^k + 1, r]`. Because the operation is idempotent (`f(x, x) = x`), overlap does not affect the result.",
    "characteristics": [
      "**`O(1)` query time** for idempotent operations (`min`, `max`, `gcd`, bitwise `AND`/`OR`)",
      "Precomputation takes `O(n log n)` time and `O(n log n)` space",
      "**Static only**: cannot handle element updates without rebuilding the table",
      "Overlap-safe because repeating elements in idempotent functions leaves the answer unchanged",
      "Non-idempotent operations (like sum) can still be answered in `O(log n)` by decomposing length into powers of two"
    ],
    "whenUsed": "Use a Sparse Table when the input array never changes and you must answer a huge number of range minimum, maximum, or GCD queries as fast as possible (`O(1)` each). If updates occur, switch to a Segment Tree or Fenwick Tree."
  },
  "algorithms": [
    {
      "name": "Range Minimum Query (O(1) Query)",
      "explanation": "Precomputes `lg[i] = floor(log2(i))` and a 2D table `st[k][i]` containing the minimum on `[i, i + 2^k - 1]`. Each query `[l, r]` picks `k = lg[r - l + 1]` and returns `min(st[k][l], st[k][r - (1 << k) + 1])` in constant time.",
      "pseudocode": "lg[1] = 0; for i = 2..n: lg[i] = lg[i / 2] + 1\nfor i = 0..n-1: st[0][i] = arr[i]\nfor k = 1..lg[n]:\n    for i = 0..n - (1 << k):\n        st[k][i] = min(st[k-1][i], st[k-1][i + (1 << (k-1))])\n\nfunction queryMin(l, r):\n    k = lg[r - l + 1]\n    return min(st[k][l], st[k][r - (1 << k) + 1])",
      "timeComplexity": "O(n log n) build, O(1) query",
      "spaceComplexity": "O(n log n)"
    },
    {
      "name": "Range GCD Query",
      "explanation": "Because greatest common divisor is associative and idempotent (`gcd(x, x) = x`), two overlapping power-of-two intervals yield the exact GCD of `[l, r]`. Uses the same DP table construction with a `gcd` combine step.",
      "pseudocode": "for i = 0..n-1: st[0][i] = arr[i]\nfor k = 1..lg[n]:\n    for i = 0..n - (1 << k):\n        st[k][i] = gcd(st[k-1][i], st[k-1][i + (1 << (k-1))])\n\nfunction queryGCD(l, r):\n    k = lg[r - l + 1]\n    return gcd(st[k][l], st[k][r - (1 << k) + 1])",
      "timeComplexity": "O(n log n) build, O(1) query",
      "spaceComplexity": "O(n log n)"
    }
  ],
  "implementations": [
    {
      "name": "Range Minimum Query (O(1) Query)",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass SparseTableMin {\n    vector<int> lg;\n    vector<vector<int>> st;\n\npublic:\n    SparseTableMin(const vector<int>& arr) {\n        int n = (int)arr.size();\n        lg.assign(n + 1, 0);\n        for (int i = 2; i <= n; i++) {\n            lg[i] = lg[i / 2] + 1;\n        }\n\n        int K = lg[n] + 1;\n        st.assign(K, vector<int>(n));\n        for (int i = 0; i < n; i++) {\n            st[0][i] = arr[i];\n        }\n\n        for (int k = 1; k < K; k++) {\n            int len = 1 << k;\n            int half = len >> 1;\n            for (int i = 0; i + len <= n; i++) {\n                st[k][i] = min(st[k - 1][i], st[k - 1][i + half]);\n            }\n        }\n    }\n\n    int query(int l, int r) const {\n        int k = lg[r - l + 1];\n        return min(st[k][l], st[k][r - (1 << k) + 1]);\n    }\n};\n\nint main() {\n    vector<int> arr = {7, 2, 3, 0, 5, 10, 3, 12, 18};\n    SparseTableMin st(arr);\n\n    cout << \"min(0, 4) = \" << st.query(0, 4) << endl;\n    cout << \"min(4, 7) = \" << st.query(4, 7) << endl;\n    cout << \"min(7, 8) = \" << st.query(7, 8) << endl;\n    cout << \"min(1, 2) = \" << st.query(1, 2) << endl;\n    return 0;\n}",
      "output": "min(0, 4) = 0\nmin(4, 7) = 3\nmin(7, 8) = 12\nmin(1, 2) = 2"
    },
    {
      "name": "Range GCD Query",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint myGcd(int a, int b) {\n    while (b != 0) {\n        int t = a % b;\n        a = b;\n        b = t;\n    }\n    return a;\n}\n\nclass SparseTableGCD {\n    vector<int> lg;\n    vector<vector<int>> st;\n\npublic:\n    SparseTableGCD(const vector<int>& arr) {\n        int n = (int)arr.size();\n        lg.assign(n + 1, 0);\n        for (int i = 2; i <= n; i++) {\n            lg[i] = lg[i / 2] + 1;\n        }\n\n        int K = lg[n] + 1;\n        st.assign(K, vector<int>(n));\n        for (int i = 0; i < n; i++) {\n            st[0][i] = arr[i];\n        }\n\n        for (int k = 1; k < K; k++) {\n            int len = 1 << k;\n            int half = len >> 1;\n            for (int i = 0; i + len <= n; i++) {\n                st[k][i] = myGcd(st[k - 1][i], st[k - 1][i + half]);\n            }\n        }\n    }\n\n    int query(int l, int r) const {\n        int k = lg[r - l + 1];\n        return myGcd(st[k][l], st[k][r - (1 << k) + 1]);\n    }\n};\n\nint main() {\n    vector<int> arr = {2, 3, 60, 90, 50};\n    SparseTableGCD st(arr);\n\n    cout << \"gcd(0, 1) = \" << st.query(0, 1) << endl;\n    cout << \"gcd(1, 3) = \" << st.query(1, 3) << endl;\n    cout << \"gcd(2, 4) = \" << st.query(2, 4) << endl;\n    cout << \"gcd(0, 4) = \" << st.query(0, 4) << endl;\n    return 0;\n}",
      "output": "gcd(0, 1) = 1\ngcd(1, 3) = 3\ngcd(2, 4) = 10\ngcd(0, 4) = 1"
    }
  ],
  "problems": [
    {
      "name": "Range Minimum Query",
      "description": "Answer multiple static subarray minimum queries `[l, r]` efficiently.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/range-minimum-query/1"
    },
    {
      "name": "Range GCD Queries",
      "description": "Compute the greatest common divisor of elements over queried index ranges `[l, r]`.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/range-gcd-queries/1"
    },
    {
      "name": "Sliding Window Maximum",
      "description": "Find the maximum in every contiguous window of size `k`; Sparse Table answers each fixed window in `O(1)`.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/sliding-window-maximum/"
    },
    {
      "name": "Find a Value of a Mysterious Function Closest to Target",
      "description": "Minimize `|AND(l..r) - target|` across subarrays; Sparse Table supports `O(1)` static bitwise AND queries.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-a-value-of-a-mysterious-function-closest-to-target/"
    }
  ]
});
