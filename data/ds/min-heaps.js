window.DSA_REGISTER_DS({
  "id": "min-heaps",
  "num": 32,
  "category": "C",
  "title": "Min Heaps",
  "shortDesc": "A complete binary tree where every parent is less than or equal to its children, placing the global minimum at the root for O(1) peek and O(log n) extraction.",
  "intro": {
    "what": "A **Min Heap** is a binary heap enforcing the min-heap invariant: for every node `i` (except the root), `heap[parent(i)] <= heap[i]`. Consequently, the smallest element in the entire structure always resides at `heap[0]`.",
    "howItWorks": "Stored in a 0-indexed array with `parent(i) = (i - 1) / 2`, `left(i) = 2*i + 1`, and `right(i) = 2*i + 2`. Insertion appends the new value at the end of the array and calls `siftUp` until its parent is smaller or equal. Extracting the minimum swaps `heap[0]` with the last element, pops the back, and calls `siftDown` from index `0` to restore order.",
    "characteristics": [
      "**Global minimum at root:** Reading the minimum (`peek`) takes `O(1)` time.",
      "**Logarithmic updates:** Both `insert` and `extractMin` take `O(log n)` worst-case time.",
      "**Complete binary tree:** Always fits tightly in a flat array with no wasted slots or pointers.",
      "**Top-K largest trick:** A min-heap bounded to size `k` retains the `k` largest elements seen in a stream, exposing the `k`-th largest at the root.",
      "**Ascending extraction:** Repeatedly popping from a min-heap yields elements in sorted ascending order."
    ],
    "whenUsed": "Use a min-heap whenever you need rapid access to the smallest key or earliest timestamp: Dijkstra's shortest path, Prim's MST, Huffman coding, earliest-deadline task scheduling, merging `k` sorted streams, and tracking the `k`-th largest element in a growing data stream."
  },
  "algorithms": [
    {
      "name": "Insert & Extract Min",
      "explanation": "To insert a key, push it to the end of the array to preserve completeness and bubble it upward (`siftUp`) while it is smaller than its parent. To extract the minimum, save `heap[0]`, move the last element to index `0`, remove the last slot, and push the new root downward (`siftDown`) by swapping with its smaller child until the min-heap property holds.",
      "pseudocode": "function insert(val):\n  heap.push_back(val)\n  i = heap.size() - 1\n  while i > 0 and heap[i] < heap[(i-1)/2]:\n    swap(heap[i], heap[(i-1)/2])\n    i = (i - 1) / 2\n\nfunction extractMin():\n  minVal = heap[0]\n  heap[0] = heap.back()\n  heap.pop_back()\n  siftDown(0)\n  return minVal",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Kth Largest Element Stream (simple min-heap)",
      "explanation": "Maintain a min-heap of size at most `k`. For each incoming number `val`: if the heap has fewer than `k` elements, insert `val`. Otherwise, if `val` is greater than `heap[0]` (the current `k`-th largest), replace `heap[0]` with `val` and call `siftDown(0)`. Because every smaller value is evicted immediately, `heap[0]` is always the `k`-th largest element seen so far.",
      "pseudocode": "function add(val):\n  if heap.size() < k:\n    insert(val)\n  else if val > heap[0]:\n    heap[0] = val\n    siftDown(0)\n  return heap[0]",
      "timeComplexity": "O(log k)",
      "spaceComplexity": "O(k)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Extract Min",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid siftUp(vector<int>& heap, int i) {\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[i] >= heap[parent]) break;\n        swap(heap[i], heap[parent]);\n        i = parent;\n    }\n}\n\nvoid siftDown(vector<int>& heap, int i) {\n    int n = static_cast<int>(heap.size());\n    while (true) {\n        int smallest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n\n        if (left < n && heap[left] < heap[smallest]) smallest = left;\n        if (right < n && heap[right] < heap[smallest]) smallest = right;\n\n        if (smallest == i) break;\n        swap(heap[i], heap[smallest]);\n        i = smallest;\n    }\n}\n\nvoid insertKey(vector<int>& heap, int val) {\n    heap.push_back(val);\n    siftUp(heap, static_cast<int>(heap.size()) - 1);\n}\n\nint extractMin(vector<int>& heap) {\n    int minVal = heap[0];\n    heap[0] = heap.back();\n    heap.pop_back();\n    if (!heap.empty()) siftDown(heap, 0);\n    return minVal;\n}\n\nint main() {\n    vector<int> heap;\n    vector<int> inputs = {30, 10, 50, 5, 20, 15};\n\n    for (int i = 0; i < static_cast<int>(inputs.size()); ++i) {\n        insertKey(heap, inputs[i]);\n    }\n\n    cout << \"Min-heap array: \";\n    for (int i = 0; i < static_cast<int>(heap.size()); ++i) {\n        if (i > 0) cout << \" \";\n        cout << heap[i];\n    }\n    cout << endl;\n\n    cout << \"Peek min: \" << heap[0] << endl;\n    cout << \"Extracting in order: \";\n    while (!heap.empty()) {\n        cout << extractMin(heap);\n        if (!heap.empty()) cout << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
      "output": "Min-heap array: 5 10 15 30 20 50\nPeek min: 5\nExtracting in order: 5 10 15 20 30 50"
    },
    {
      "name": "Kth Largest Element Stream (simple min-heap)",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid siftUp(vector<int>& heap, int i) {\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[i] >= heap[parent]) break;\n        swap(heap[i], heap[parent]);\n        i = parent;\n    }\n}\n\nvoid siftDown(vector<int>& heap, int i) {\n    int n = static_cast<int>(heap.size());\n    while (true) {\n        int smallest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n\n        if (left < n && heap[left] < heap[smallest]) smallest = left;\n        if (right < n && heap[right] < heap[smallest]) smallest = right;\n\n        if (smallest == i) break;\n        swap(heap[i], heap[smallest]);\n        i = smallest;\n    }\n}\n\nint addToStream(vector<int>& heap, int k, int val) {\n    if (static_cast<int>(heap.size()) < k) {\n        heap.push_back(val);\n        siftUp(heap, static_cast<int>(heap.size()) - 1);\n    } else if (val > heap[0]) {\n        heap[0] = val;\n        siftDown(heap, 0);\n    }\n    return heap[0];\n}\n\nint main() {\n    int k = 3;\n    vector<int> minHeap;\n    vector<int> initial = {4, 5, 8, 2};\n    vector<int> incoming = {3, 5, 10, 9, 4};\n\n    for (int i = 0; i < static_cast<int>(initial.size()); ++i) {\n        addToStream(minHeap, k, initial[i]);\n    }\n\n    cout << \"k = \" << k << \", initial kth largest: \" << minHeap[0] << endl;\n    for (int i = 0; i < static_cast<int>(incoming.size()); ++i) {\n        int res = addToStream(minHeap, k, incoming[i]);\n        cout << \"add(\" << incoming[i] << \") -> kth largest = \" << res << endl;\n    }\n    return 0;\n}",
      "output": "k = 3, initial kth largest: 4\nadd(3) -> kth largest = 4\nadd(5) -> kth largest = 5\nadd(10) -> kth largest = 5\nadd(9) -> kth largest = 8\nadd(4) -> kth largest = 8"
    }
  ],
  "problems": [
    {
      "name": "Kth Largest Element in a Stream",
      "description": "Design a stream class that returns the k-th largest value after every insertion using a size-k min-heap.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/kth-largest-element-in-a-stream/"
    },
    {
      "name": "Merge k Sorted Lists",
      "description": "Always pop the smallest current head across k sorted lists with a min-heap.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/merge-k-sorted-lists/"
    },
    {
      "name": "Network Delay Time",
      "description": "Compute shortest-path travel times from a source node using Dijkstra's algorithm backed by a min-heap.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/network-delay-time/"
    },
    {
      "name": "Minimum Cost of Ropes",
      "description": "Repeatedly join the two shortest ropes using a min-heap to minimize total connection cost.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/minimum-cost-of-ropes-1587115620/1"
    }
  ]
});
