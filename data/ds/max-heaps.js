window.DSA_REGISTER_DS({
  "id": "max-heaps",
  "num": 33,
  "category": "C",
  "title": "Max Heaps",
  "shortDesc": "A complete binary tree where every parent is greater than or equal to its children, keeping the global maximum at the root for O(1) lookup and O(log n) extraction.",
  "intro": {
    "what": "A **Max Heap** is a binary heap enforcing the max-heap invariant: for every node `i` (except the root), `heap[parent(i)] >= heap[i]`. The largest element in the entire collection is always stored at `heap[0]`.",
    "howItWorks": "Using the same implicit complete-binary-tree array layout (`parent = (i - 1) / 2`, `left = 2*i + 1`, `right = 2*i + 2`), insertion appends at the end and bubbles upward (`siftUp`) whenever a child exceeds its parent. Extracting the maximum removes `heap[0]`, replaces it with the final element, and sinks it downward (`siftDown`) toward the larger child until the invariant is restored.",
    "characteristics": [
      "**Global maximum at root:** `peekMax()` runs in `O(1)` time.",
      "**Logarithmic insert & extract:** Both operations complete in `O(log n)` worst-case time.",
      "**Default STL priority queue:** C++ `std::priority_queue<int>` is implemented as a max-heap.",
      "**In-place ascending Heap Sort:** Repeatedly moving the max root to the unsorted suffix sorts an array ascending in `O(1)` extra space.",
      "**Top-K smallest trick:** Bounding a max-heap to size `k` retains the `k` smallest items encountered so far."
    ],
    "whenUsed": "Use a max-heap when you always need the highest-priority or largest item next: urgency-based scheduling, real-time leaderboards, in-place Heap Sort (and Introsort's worst-case fallback), maintaining the lower half of a running median, or finding the `k` smallest elements."
  },
  "algorithms": [
    {
      "name": "Insert & Extract Max",
      "explanation": "Insertion appends the new value to the end of the array and swaps it with its parent (`siftUp`) while it is strictly greater. Extracting the maximum records `heap[0]`, moves the last element to index `0`, shrinks the array, and restores the invariant by repeatedly swapping the node with its larger child (`siftDown`).",
      "pseudocode": "function insert(val):\n  heap.push_back(val)\n  i = heap.size() - 1\n  while i > 0 and heap[i] > heap[(i-1)/2]:\n    swap(heap[i], heap[(i-1)/2])\n    i = (i - 1) / 2\n\nfunction extractMax():\n  maxVal = heap[0]\n  heap[0] = heap.back()\n  heap.pop_back()\n  siftDown(0)\n  return maxVal",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Heap Sort (Descending/Ascending)",
      "explanation": "Building a max-heap puts the maximum element at `arr[0]`. Swapping `arr[0]` to the back of the unsorted prefix (`end`) and calling `siftDown(arr, end, 0)` places elements from largest to smallest at the end—producing an **ascending** array in place. Reversing the final order (or placing elements from a min-heap using the exact same loop) produces a **descending** sort in `O(n log n)` time and `O(1)` auxiliary space.",
      "pseudocode": "function heapSort(arr, n, ascending):\n  for i = n/2 - 1 down to 0:\n    siftDown(arr, n, i, isMaxHeap = ascending)\n  for end = n - 1 down to 1:\n    swap(arr[0], arr[end])\n    siftDown(arr, end, 0, isMaxHeap = ascending)",
      "timeComplexity": "O(n log n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Extract Max",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid siftUp(vector<int>& heap, int i) {\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[i] <= heap[parent]) break;\n        swap(heap[i], heap[parent]);\n        i = parent;\n    }\n}\n\nvoid siftDown(vector<int>& heap, int i) {\n    int n = static_cast<int>(heap.size());\n    while (true) {\n        int largest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n\n        if (left < n && heap[left] > heap[largest]) largest = left;\n        if (right < n && heap[right] > heap[largest]) largest = right;\n\n        if (largest == i) break;\n        swap(heap[i], heap[largest]);\n        i = largest;\n    }\n}\n\nvoid insertKey(vector<int>& heap, int val) {\n    heap.push_back(val);\n    siftUp(heap, static_cast<int>(heap.size()) - 1);\n}\n\nint extractMax(vector<int>& heap) {\n    int maxVal = heap[0];\n    heap[0] = heap.back();\n    heap.pop_back();\n    if (!heap.empty()) siftDown(heap, 0);\n    return maxVal;\n}\n\nint main() {\n    vector<int> heap;\n    vector<int> inputs = {15, 40, 10, 50, 25, 30};\n\n    for (int i = 0; i < static_cast<int>(inputs.size()); ++i) {\n        insertKey(heap, inputs[i]);\n    }\n\n    cout << \"Max-heap array: \";\n    for (int i = 0; i < static_cast<int>(heap.size()); ++i) {\n        if (i > 0) cout << \" \";\n        cout << heap[i];\n    }\n    cout << endl;\n\n    cout << \"Peek max: \" << heap[0] << endl;\n    cout << \"Extracting in order: \";\n    while (!heap.empty()) {\n        cout << extractMax(heap);\n        if (!heap.empty()) cout << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
      "output": "Max-heap array: 50 40 30 15 25 10\nPeek max: 50\nExtracting in order: 50 40 30 25 15 10"
    },
    {
      "name": "Heap Sort (Descending/Ascending)",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid siftDown(vector<int>& arr, int n, int i, bool maxHeap) {\n    while (true) {\n        int best = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n\n        if (left < n && (maxHeap ? arr[left] > arr[best] : arr[left] < arr[best])) {\n            best = left;\n        }\n        if (right < n && (maxHeap ? arr[right] > arr[best] : arr[right] < arr[best])) {\n            best = right;\n        }\n        if (best == i) break;\n        swap(arr[i], arr[best]);\n        i = best;\n    }\n}\n\nvoid heapSort(vector<int>& arr, bool ascending) {\n    int n = static_cast<int>(arr.size());\n    for (int i = n / 2 - 1; i >= 0; --i) {\n        siftDown(arr, n, i, ascending);\n    }\n    for (int end = n - 1; end > 0; --end) {\n        swap(arr[0], arr[end]);\n        siftDown(arr, end, 0, ascending);\n    }\n}\n\nvoid printArray(const vector<int>& arr) {\n    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {\n        if (i > 0) cout << \" \";\n        cout << arr[i];\n    }\n    cout << endl;\n}\n\nint main() {\n    vector<int> asc = {22, 7, 19, 3, 45, 11};\n    vector<int> desc = asc;\n\n    heapSort(asc, true);\n    heapSort(desc, false);\n\n    cout << \"Ascending (via max-heap):  \";\n    printArray(asc);\n    cout << \"Descending (via min-heap): \";\n    printArray(desc);\n    return 0;\n}",
      "output": "Ascending (via max-heap):  3 7 11 19 22 45\nDescending (via min-heap): 45 22 19 11 7 3"
    }
  ],
  "problems": [
    {
      "name": "Last Stone Weight",
      "description": "Repeatedly smash the two heaviest stones using a max-heap until at most one remains.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/last-stone-weight/"
    },
    {
      "name": "K Closest Points to Origin",
      "description": "Keep a max-heap of size k keyed by squared distance to evict the farthest point in `O(n log k)`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/k-closest-points-to-origin/"
    },
    {
      "name": "Task Scheduler",
      "description": "Greedily schedule the most frequent remaining task first using a max-heap with cooldown tracking.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/task-scheduler/"
    },
    {
      "name": "Find Median from Data Stream",
      "description": "Pair a max-heap (lower half) with a min-heap (upper half) to maintain the running median.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-median-from-data-stream/"
    }
  ]
});
