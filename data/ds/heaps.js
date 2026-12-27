window.DSA_REGISTER_DS({
  "id": "heaps",
  "num": 31,
  "category": "C",
  "title": "Heaps",
  "shortDesc": "A complete binary tree stored compactly in an array where every parent satisfies a heap-order property relative to its children (either min-heap or max-heap).",
  "intro": {
    "what": "A **Heap** (specifically a *binary heap*) is a **complete binary tree** that obeys the **heap-order property**: every parent dominates its children according to an ordering rule. In a **Min-Heap**, parents are `<=` children; in a **Max-Heap**, parents are `>=` children.",
    "howItWorks": "Because a complete binary tree fills every level left-to-right with no gaps, it maps directly onto a contiguous 0-indexed array with zero pointers: `parent(i) = (i - 1) / 2`, `left(i) = 2*i + 1`, and `right(i) = 2*i + 2`. Restoring order after mutations uses `siftUp` (swapping a node with its parent) and `siftDown`/`heapify` (swapping a node with its highest-priority child).",
    "characteristics": [
      "**Complete binary tree shape:** Height is strictly `floor(log2(n))`.",
      "**Pointer-free array layout:** Implicit index arithmetic delivers superior CPU cache locality.",
      "**O(1) extremum access:** The global minimum or maximum always sits at index `0`.",
      "**Partial ordering only:** Siblings and cousins have no guaranteed order between them.",
      "**Linear-time build:** Floyd's bottom-up `buildHeap` runs in `O(n)` time, faster than `n` repeated insertions."
    ],
    "whenUsed": "Use a heap whenever you repeatedly insert elements and extract the current minimum or maximum—such as priority queues, task schedulers, Dijkstra's shortest path, Prim's MST, K-way merges, streaming Top-K queries, and in-place `O(n log n)` Heap Sort."
  },
  "algorithms": [
    {
      "name": "Heapify (Build Heap O(n))",
      "explanation": "Floyd's bottom-up algorithm turns an arbitrary unsorted array into a valid heap in linear `O(n)` time. Leaves (indices `n/2` to `n - 1`) already satisfy the heap property, so we call `siftDown` (heapify) backwards from the last non-leaf node `n/2 - 1` down to the root `0`. Because most nodes lie near the bottom with small subtree heights, the total work sums to `O(n)`.",
      "pseudocode": "function heapifyDown(arr, n, i):\n  largest = i\n  l = 2*i + 1, r = 2*i + 2\n  if l < n and arr[l] > arr[largest]: largest = l\n  if r < n and arr[r] > arr[largest]: largest = r\n  if largest != i:\n    swap(arr[i], arr[largest])\n    heapifyDown(arr, n, largest)\n\nfunction buildHeap(arr, n):\n  for i = n/2 - 1 down to 0:\n    heapifyDown(arr, n, i)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(log n)"
    },
    {
      "name": "Heap Sort",
      "explanation": "First convert the array into a max-heap in `O(n)` time so the largest element is at index `0`. Then repeatedly swap `arr[0]` with the last unsorted element `arr[end]`, shrink the heap boundary by `1`, and call `heapifyDown(arr, end, 0)` to restore the max-heap invariant. The result is an in-place, guaranteed `O(n log n)` ascending sort.",
      "pseudocode": "function heapSort(arr, n):\n  for i = n/2 - 1 down to 0:\n    heapifyDown(arr, n, i)\n  for end = n - 1 down to 1:\n    swap(arr[0], arr[end])\n    heapifyDown(arr, end, 0)",
      "timeComplexity": "O(n log n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Heapify (Build Heap O(n))",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid heapifyDown(vector<int>& arr, int n, int i) {\n    int largest = i;\n    int left = 2 * i + 1;\n    int right = 2 * i + 2;\n\n    if (left < n && arr[left] > arr[largest]) largest = left;\n    if (right < n && arr[right] > arr[largest]) largest = right;\n\n    if (largest != i) {\n        swap(arr[i], arr[largest]);\n        heapifyDown(arr, n, largest);\n    }\n}\n\nvoid buildMaxHeap(vector<int>& arr) {\n    int n = static_cast<int>(arr.size());\n    for (int i = n / 2 - 1; i >= 0; --i) {\n        heapifyDown(arr, n, i);\n    }\n}\n\nbool isValidMaxHeap(const vector<int>& arr) {\n    int n = static_cast<int>(arr.size());\n    for (int i = 0; i <= n / 2 - 1; ++i) {\n        int l = 2 * i + 1;\n        int r = 2 * i + 2;\n        if (l < n && arr[i] < arr[l]) return false;\n        if (r < n && arr[i] < arr[r]) return false;\n    }\n    return true;\n}\n\nvoid printArray(const vector<int>& arr) {\n    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {\n        if (i > 0) cout << \" \";\n        cout << arr[i];\n    }\n    cout << endl;\n}\n\nint main() {\n    vector<int> arr = {4, 10, 3, 5, 1, 8, 7};\n\n    cout << \"Before buildHeap: \";\n    printArray(arr);\n\n    buildMaxHeap(arr);\n\n    cout << \"After buildHeap:  \";\n    printArray(arr);\n    cout << \"Root (max): \" << arr[0] << endl;\n    cout << \"Valid max-heap: \" << (isValidMaxHeap(arr) ? \"Yes\" : \"No\") << endl;\n    return 0;\n}",
      "output": "Before buildHeap: 4 10 3 5 1 8 7\nAfter buildHeap:  10 5 8 4 1 3 7\nRoot (max): 10\nValid max-heap: Yes"
    },
    {
      "name": "Heap Sort",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\n\nusing namespace std;\n\nvoid heapifyDown(vector<int>& arr, int n, int i) {\n    while (true) {\n        int largest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n\n        if (left < n && arr[left] > arr[largest]) largest = left;\n        if (right < n && arr[right] > arr[largest]) largest = right;\n\n        if (largest == i) break;\n        swap(arr[i], arr[largest]);\n        i = largest;\n    }\n}\n\nvoid heapSort(vector<int>& arr) {\n    int n = static_cast<int>(arr.size());\n    for (int i = n / 2 - 1; i >= 0; --i) {\n        heapifyDown(arr, n, i);\n    }\n    for (int end = n - 1; end > 0; --end) {\n        swap(arr[0], arr[end]);\n        heapifyDown(arr, end, 0);\n    }\n}\n\nvoid printArray(const vector<int>& arr) {\n    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {\n        if (i > 0) cout << \" \";\n        cout << arr[i];\n    }\n    cout << endl;\n}\n\nint main() {\n    vector<int> arr = {12, 11, 13, 5, 6, 7, 1};\n\n    cout << \"Original: \";\n    printArray(arr);\n\n    heapSort(arr);\n\n    cout << \"Sorted:   \";\n    printArray(arr);\n    return 0;\n}",
      "output": "Original: 12 11 13 5 6 7 1\nSorted:   1 5 6 7 11 12 13"
    }
  ],
  "problems": [
    {
      "name": "Kth Largest Element in an Array",
      "description": "Find the k-th largest value efficiently using a heap without fully sorting the input.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/kth-largest-element-in-an-array/"
    },
    {
      "name": "Merge k Sorted Lists",
      "description": "Merge k sorted linked lists in `O(N log k)` time using a binary heap of list heads.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/merge-k-sorted-lists/"
    },
    {
      "name": "Top K Frequent Elements",
      "description": "Return the k most frequent elements by ordering frequency pairs inside a heap.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/top-k-frequent-elements/"
    },
    {
      "name": "Find Median from Data Stream",
      "description": "Maintain a max-heap for the lower half and a min-heap for the upper half to query the median in `O(1)`.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-median-from-data-stream/"
    }
  ]
});
