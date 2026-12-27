window.DSA_REGISTER_DS({
  "id": "priority-queues",
  "num": 14,
  "category": "A",
  "title": "Priority Queues",
  "shortDesc": "A queue-like structure where the highest-priority (max or min) element is always served first.",
  "intro": {
    "what": "A **Priority Queue** is an abstract data type where every element has a priority, and `pop`/`extract` always removes the **highest-priority** element regardless of insertion order.",
    "howItWorks": "Priority queues are typically backed by a **binary heap** stored inside a contiguous array (`vector`). For node at index `i`, its parent is `(i - 1) / 2` and its children are `2*i + 1` and `2*i + 2`. Inserting appends and sifts **up**; extracting swaps the root with the last element, pops the end, and sifts **down**. In C++, `std::priority_queue<int>` is a max-heap by default.",
    "characteristics": [
      "`top` (peek max or min) runs in `O(1)` time.",
      "`push` and `pop` both run in `O(log n)` time.",
      "Not fully sorted—only the heap property (parent dominates children) is maintained.",
      "Standard binary heap is not stable for equal priorities unless a tie-breaker is added."
    ],
    "whenUsed": "Use priority queues for Dijkstra's shortest path, Prim's MST, Huffman coding, event-driven simulation, top-K / K-th largest queries, OS priority scheduling, and merging `k` sorted streams."
  },
  "algorithms": [
    {
      "name": "Binary Heap Insert & Extract-Max",
      "explanation": "Store a complete binary tree in a `vector<int>`. On `push(val)`, append `val` and sift up while `h[i] > h[parent]`. On `extractMax()`, save `h[0]`, move `h.back()` to `h[0]`, pop the back, and sift down by repeatedly swapping with the larger child until the max-heap invariant holds.",
      "pseudocode": "push(val):\n  h.append(val); i = h.size() - 1\n  while i > 0 and h[i] > h[(i - 1) / 2]:\n    swap(h[i], h[(i - 1) / 2])\n    i = (i - 1) / 2\n\nextractMax():\n  best = h[0]; h[0] = h.pop_back()\n  i = 0\n  while true:\n    big = index of max among i, 2i+1, 2i+2\n    if big == i: break\n    swap(h[i], h[big]); i = big\n  return best",
      "timeComplexity": "O(log n) push/pop, O(1) top",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Kth Largest Element",
      "explanation": "Maintain a **min-heap** of size at most `k`. Push each element of the array; whenever the heap size exceeds `k`, pop the smallest element. After processing all `n` numbers, the heap holds the `k` largest elements and its top is the `k`-th largest.",
      "pseudocode": "kthLargest(nums, k):\n  minHeap = empty min priority queue\n  for x in nums:\n    minHeap.push(x)\n    if minHeap.size() > k: minHeap.pop()\n  return minHeap.top()",
      "timeComplexity": "O(n log k)",
      "spaceComplexity": "O(k)"
    },
    {
      "name": "Merge K Sorted Arrays",
      "explanation": "Use a min-heap holding tuples `(value, arrayIdx, elemIdx)`. Initially push the first element of each non-empty array. Repeatedly pop the smallest tuple, append its value to the output, and if that array has a next element, push `(arrays[r][c + 1], r, c + 1)`.",
      "pseudocode": "mergeK(arrays):\n  minHeap = empty min priority queue\n  for r = 0 to k - 1:\n    if arrays[r] non-empty: minHeap.push(arrays[r][0], r, 0)\n  while !minHeap.empty():\n    (val, r, c) = minHeap.pop()\n    out.append(val)\n    if c + 1 < len(arrays[r]):\n      minHeap.push(arrays[r][c + 1], r, c + 1)\n  return out",
      "timeComplexity": "O(N log k)",
      "spaceComplexity": "O(k) heap + O(N) output"
    }
  ],
  "implementations": [
    {
      "name": "Binary Heap Insert & Extract-Max",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nclass MaxHeap {\n    vector<int> h;\npublic:\n    bool empty() const { return h.empty(); }\n\n    void push(int val) {\n        h.push_back(val);\n        int i = static_cast<int>(h.size()) - 1;\n        while (i > 0 && h[i] > h[(i - 1) / 2]) {\n            swap(h[i], h[(i - 1) / 2]);\n            i = (i - 1) / 2;\n        }\n    }\n\n    int extractMax() {\n        int best = h[0];\n        h[0] = h.back();\n        h.pop_back();\n        int n = static_cast<int>(h.size());\n        int i = 0;\n        while (true) {\n            int big = i, l = 2 * i + 1, r = 2 * i + 2;\n            if (l < n && h[l] > h[big]) big = l;\n            if (r < n && h[r] > h[big]) big = r;\n            if (big == i) break;\n            swap(h[i], h[big]);\n            i = big;\n        }\n        return best;\n    }\n};\n\nint main() {\n    MaxHeap pq;\n    for (int x : {15, 40, 20, 50, 10, 35}) pq.push(x);\n    cout << \"Extracted descending: \";\n    while (!pq.empty()) cout << pq.extractMax() << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Extracted descending: 50 40 35 20 15 10 "
    },
    {
      "name": "Kth Largest Element",
      "code": "#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nint kthLargest(const vector<int>& nums, int k) {\n    priority_queue<int, vector<int>, greater<int>> minPQ;\n    for (int x : nums) {\n        minPQ.push(x);\n        if (static_cast<int>(minPQ.size()) > k) {\n            minPQ.pop();\n        }\n    }\n    return minPQ.top();\n}\n\nint main() {\n    vector<int> nums = {3, 2, 3, 1, 2, 4, 5, 5, 6};\n    int k = 4;\n    cout << k << \"th largest element: \" << kthLargest(nums, k) << \"\\n\";\n    return 0;\n}",
      "output": "4th largest element: 4"
    },
    {
      "name": "Merge K Sorted Arrays",
      "code": "#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nstruct Item {\n    int val, row, col;\n    bool operator>(const Item& other) const { return val > other.val; }\n};\n\nvector<int> mergeKSorted(const vector<vector<int>>& arrays) {\n    priority_queue<Item, vector<Item>, greater<Item>> minPQ;\n    for (int r = 0; r < static_cast<int>(arrays.size()); ++r) {\n        if (!arrays[r].empty()) minPQ.push({arrays[r][0], r, 0});\n    }\n    vector<int> out;\n    while (!minPQ.empty()) {\n        Item cur = minPQ.top();\n        minPQ.pop();\n        out.push_back(cur.val);\n        int nextCol = cur.col + 1;\n        if (nextCol < static_cast<int>(arrays[cur.row].size())) {\n            minPQ.push({arrays[cur.row][nextCol], cur.row, nextCol});\n        }\n    }\n    return out;\n}\n\nint main() {\n    vector<vector<int>> arrays = {{1, 4, 7}, {2, 5, 8}, {0, 3, 6, 9}};\n    vector<int> merged = mergeKSorted(arrays);\n    cout << \"Merged: \";\n    for (int x : merged) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "Merged: 0 1 2 3 4 5 6 7 8 9 "
    }
  ],
  "problems": [
    {
      "name": "Kth Largest Element in an Array",
      "description": "Return the `k`-th largest element in an unsorted integer array without fully sorting it.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/kth-largest-element-in-an-array/"
    },
    {
      "name": "Last Stone Weight",
      "description": "Repeatedly extract and smash the two heaviest stones using a max-heap until at most one remains.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/last-stone-weight/"
    },
    {
      "name": "Merge k Sorted Arrays",
      "description": "Combine `k` sorted arrays into a single sorted output using a min priority queue.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/merge-k-sorted-arrays/1"
    },
    {
      "name": "Top K Frequent Elements",
      "description": "Count frequencies with a hash map and use a size-`k` min-heap to return the `k` most frequent values.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/top-k-frequent-elements/"
    }
  ]
});
