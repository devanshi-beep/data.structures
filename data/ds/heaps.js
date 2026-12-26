window.DSA_REGISTER_DS({
  "id": "heaps",
  "num": 31,
  "category": "C",
  "title": "Heaps",
  "shortDesc": "A complete binary tree stored compactly in an array where every parent satisfies a heap-order property relative to its children (either min-heap or max-heap).",
  "parentRelationship": "Specialized Complete Binary Tree with an ordering invariant. Forms the backbone of Priority Queues (#14), Heap Sort, Min Heaps (#32), and Max Heaps (#33).",
  "tags": [
    "Trees",
    "Complete Binary Tree",
    "Array-Backed",
    "O(log n)",
    "Priority"
  ],
  "intro": {
    "what": "A **Heap** (specifically a *binary heap*) is a **complete binary tree** that satisfies the **heap-order property**: every parent has higher priority than (or equal priority to) its children. In a **Min-Heap**, parents are `<=` children; in a **Max-Heap**, parents are `>=` children.",
    "purpose": "To provide `O(1)` access to the highest-priority element (minimum or maximum) alongside `O(log n)` insertion and extraction, using cache-friendly contiguous array memory.",
    "whyDeveloped": "J. W. J. Williams introduced the binary heap in 1964 for **Heapsort**—an in-place `O(n log n)` sorting algorithm—and it quickly became the standard implementation of priority queues.",
    "problemSolved": "Avoids the `O(n)` scan of unsorted arrays and the `O(n)` shifting of sorted arrays when repeatedly inserting items and extracting the current extreme.",
    "whereUsed": [
      "OS CPU/process schedulers and event-driven simulations",
      "Graph algorithms (Dijkstra, Prim) and A* pathfinding",
      "Heapsort, Top-K streaming problems, and median maintenance",
      "Timer wheels and priority message queues"
    ],
    "whenToUse": [
      "You repeatedly need the minimum or maximum element in a dynamic collection",
      "You need `O(n)` batch construction (`buildHeap`) from an existing array",
      "Memory efficiency and cache locality matter (zero child pointers!)"
    ],
    "whenToAvoid": [
      "You need fast arbitrary search by value (`O(n)` scan in a heap)",
      "You need full sorted traversal without destroying the heap",
      "You need predecessor/successor or range queries (use a balanced BST)"
    ]
  },
  "internalWorking": {
    "overview": "Because a binary heap is always a **complete binary tree** (every level full except possibly the last, filled left-to-right), it requires **no pointers**. Parent and child links are computed directly using index arithmetic inside a flat `std::vector<int>`.",
    "memoryLayout": "Contiguous dynamic array (`std::vector<int>`). For 0-based index `i`: parent is `(i - 1) / 2`, left child is `2*i + 1`, right child is `2*i + 2`. Excellent CPU cache locality with zero pointer overhead.",
    "organization": "Partial order only: parent dominates both children, while **no ordering is guaranteed between siblings or cousins**. Only `data[0]` is guaranteed to be the global extreme.",
    "accessMechanism": "Direct `O(1)` access to the top (`data[0]`). Arbitrary value lookup requires linear scanning (`O(n)`). Restoring the invariant uses `siftUp` (bubble up) and `siftDown` (heapify down).",
    "properties": [
      "**Structural property:** Always a complete binary tree -> height is strictly `floor(log2(n))`.",
      "**Heap-order property:** `hasHigherPriority(child, parent)` must be `false` everywhere.",
      "**Floyd's O(n) build-heap:** Running `siftDown` from index `n/2 - 1` down to `0` builds a heap in linear time.",
      "**Implicit indexing:** No `left`/`right`/`parent` pointers stored in memory.",
      "**Comparator flexibility:** One class handles Min-Heap or Max-Heap simply by flipping the comparator."
    ],
    "allocation": "All elements live inside one `std::vector<int>` buffer, doubling capacity automatically with amortized `O(1)` push growth and automatic RAII cleanup.",
    "pointersRefs": "Zero node pointers! Array indices replace pointers completely. Note that arbitrary updates/deletes change indices as elements swap during `siftUp`/`siftDown`.",
    "diagram": "Array representation (0-indexed, Min-Heap):\nIndex:  [  0 |  1 |  2 |  3 |  4 ]\nValue:  [ 10 | 20 | 30 | 40 | 50 ]\n\nLogical Complete Binary Tree:\n             10 (idx 0)\n            /          \\\n       20 (idx 1)    30 (idx 2)\n       /        \\\n  40 (idx 3)  50 (idx 4)\n\nFormulas: parent(i) = (i-1)/2 | left(i) = 2i+1 | right(i) = 2i+2"
  },
  "crud": {
    "create": {
      "summary": "Build from an unsorted array in `O(n)` using bottom-up `siftDown`, or insert elements one at a time via `push_back` + `siftUp` in `O(log n)`.",
      "details": [
        "Leaves (indices `n/2` to `n-1`) are already valid 1-element heaps, so `buildHeap` starts at `n/2 - 1`.",
        "`insert(val)` appends at the end (preserving completeness) and bubbles up while violating heap order."
      ]
    },
    "read": {
      "summary": "Top element is readable in `O(1)` via `peek()`; arbitrary search scans the array in `O(n)`.",
      "details": [
        "`peek()` throws `std::out_of_range` on an empty heap.",
        "`findIndex(val)` cannot prune subtrees reliably in general because siblings are unordered."
      ]
    },
    "update": {
      "summary": "Overwrite `data[idx] = newVal` and call `reheapify(idx)` (`siftUp` then `siftDown`) to restore the invariant in `O(log n)`.",
      "details": [
        "Increasing priority moves the element upward; decreasing priority moves it downward.",
        "Calling `updateByValue()` costs `O(n)` for search plus `O(log n)` for re-heapify."
      ]
    },
    "deleteOp": {
      "summary": "`extractTop()` swaps root with the last element, pops the back, and calls `siftDown(0)`. Arbitrary deletion replaces `data[idx]` with `data.back()`, pops, and calls `reheapify(idx)`.",
      "details": [
        "Deleting the last index simply pops it with zero sifting.",
        "Replacing an interior node with `data.back()` may require either `siftUp` OR `siftDown`, depending on how `data.back()` compares to the old parent."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty BinaryHeap (min mode)",
        "state": "data = [] | empty"
      },
      {
        "step": "2",
        "operation": "buildHeap({40, 20, 50, 10, 30})",
        "state": "data = [10, 20, 50, 40, 30] | top=10, valid=true"
      },
      {
        "step": "3",
        "operation": "findIndex(30), peek()",
        "state": "findIndex(30) = 4 (O(n) scan), peek() = 10 (O(1))"
      },
      {
        "step": "4",
        "operation": "updateByValue(30, 35)",
        "state": "data[4]=35, reheapify(4) -> [10, 20, 50, 40, 35] | valid=true"
      },
      {
        "step": "5",
        "operation": "deleteByValue(20)",
        "state": "idx=1 <- back(35), pop -> [10, 35, 50, 40], reheapify(1) -> valid=true"
      },
      {
        "step": "6",
        "operation": "extractTop() -> 10",
        "state": "data = [35, 40, 50] | top=35, valid=true"
      }
    ],
    "specialCases": {
      "summary": "Binary heaps excel at extrema extraction, but arbitrary lookup/updates and stability need explicit handling.",
      "limitations": [
        {
          "title": "Slow Arbitrary Search / Delete by Value",
          "explanation": "Heaps are only partially ordered, so locating an arbitrary value requires an `O(n)` linear scan.",
          "workaround": "Maintain a companion hash map `value -> index` (updated on swaps) for `O(log n)` decrease-key/delete, or use lazy deletion.",
          "complexity": "O(n) scan / O(log n) with map"
        },
        {
          "title": "Not Stable for Equal Priorities",
          "explanation": "Swaps during `siftUp`/`siftDown` do not preserve FIFO insertion order among ties.",
          "workaround": "Pair each key with a monotonically increasing insertion sequence number `(key, seq)`.",
          "complexity": "O(1) extra key field"
        },
        {
          "title": "Not Fully Sorted in Memory",
          "explanation": "Iterating `data` yields level-order heap layout, not sorted order.",
          "workaround": "Repeatedly call `extractTop()` (heapsort) for `O(n log n)` sorted output.",
          "complexity": "O(n log n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\nclass BinaryHeap {\nprivate:\n    std::vector<int> data;\n    bool minMode;\n\n    // Returns true if child value should sit ABOVE parent value\n    bool hasHigherPriority(int childVal, int parentVal) const {\n        return minMode ? (childVal < parentVal) : (childVal > parentVal);\n    }\n\n    int parent(int i) const { return (i - 1) / 2; }\n    int leftChild(int i) const { return 2 * i + 1; }\n    int rightChild(int i) const { return 2 * i + 2; }\n\n    void siftUp(int idx) {\n        while (idx > 0 && hasHigherPriority(data[idx], data[parent(idx)])) {\n            std::swap(data[idx], data[parent(idx)]);\n            idx = parent(idx);\n        }\n    }\n\n    void siftDown(int idx) {\n        int n = static_cast<int>(data.size());\n        while (true) {\n            int best = idx;\n            int l = leftChild(idx);\n            int r = rightChild(idx);\n            if (l < n && hasHigherPriority(data[l], data[best])) best = l;\n            if (r < n && hasHigherPriority(data[r], data[best])) best = r;\n            if (best == idx) break;\n            std::swap(data[idx], data[best]);\n            idx = best;\n        }\n    }\n\n    void reheapify(int idx) {\n        if (idx < 0 || idx >= static_cast<int>(data.size())) return;\n        siftUp(idx);\n        siftDown(idx);\n    }\n\npublic:\n    explicit BinaryHeap(bool isMinHeap = true) : minMode(isMinHeap) {}\n\n    // Floyd's bottom-up O(n) build-heap\n    void buildHeap(const std::vector<int>& values) {\n        data = values;\n        int n = static_cast<int>(data.size());\n        for (int i = n / 2 - 1; i >= 0; --i) {\n            siftDown(i);\n        }\n    }\n\n    void insert(int val) {\n        data.push_back(val);\n        siftUp(static_cast<int>(data.size()) - 1);\n    }\n\n    bool empty() const { return data.empty(); }\n    size_t size() const { return data.size(); }\n\n    int peek() const {\n        if (data.empty()) throw std::out_of_range(\"Heap is empty\");\n        return data[0];\n    }\n\n    int findIndex(int val) const {\n        for (size_t i = 0; i < data.size(); ++i) {\n            if (data[i] == val) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    int extractTop() {\n        if (data.empty()) throw std::out_of_range(\"Heap is empty\");\n        int topVal = data[0];\n        data[0] = data.back();\n        data.pop_back();\n        if (!data.empty()) siftDown(0);\n        return topVal;\n    }\n\n    bool updateByIndex(int idx, int newVal) {\n        if (idx < 0 || idx >= static_cast<int>(data.size())) return false;\n        data[idx] = newVal;\n        reheapify(idx);\n        return true;\n    }\n\n    bool updateByValue(int oldVal, int newVal) {\n        int idx = findIndex(oldVal);\n        if (idx == -1) return false;\n        return updateByIndex(idx, newVal);\n    }\n\n    bool deleteByIndex(int idx) {\n        int n = static_cast<int>(data.size());\n        if (idx < 0 || idx >= n) return false;\n        if (idx == n - 1) {\n            data.pop_back();\n            return true;\n        }\n        data[idx] = data.back();\n        data.pop_back();\n        reheapify(idx);\n        return true;\n    }\n\n    bool deleteByValue(int val) {\n        int idx = findIndex(val);\n        if (idx == -1) return false;\n        return deleteByIndex(idx);\n    }\n\n    bool isValid() const {\n        int n = static_cast<int>(data.size());\n        for (int i = 0; i < n; ++i) {\n            int l = leftChild(i);\n            int r = rightChild(i);\n            if (l < n && hasHigherPriority(data[l], data[i])) return false;\n            if (r < n && hasHigherPriority(data[r], data[i])) return false;\n        }\n        return true;\n    }\n\n    void display(const char* label) const {\n        std::cout << label << \" [\" << (minMode ? \"MIN\" : \"MAX\") << \"]: \";\n        if (data.empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        for (size_t i = 0; i < data.size(); ++i) {\n            if (i > 0) std::cout << \" \";\n            std::cout << data[i];\n        }\n        std::cout << \" | top=\" << data[0]\n                  << \" | valid=\" << (isValid() ? \"true\" : \"false\") << \"\\n\";\n    }\n};\n\nint main() {\n    std::cout << \"=== Min-Heap Mode ===\\n\";\n    BinaryHeap minH(true);\n    minH.display(\"1. Empty\");\n    minH.buildHeap({40, 20, 50, 10, 30});\n    minH.display(\"2. After buildHeap(40,20,50,10,30)\");\n    std::cout << \"3. findIndex(30) = \" << minH.findIndex(30) << \", peek = \" << minH.peek() << \"\\n\";\n    minH.updateByValue(30, 35);\n    minH.display(\"4. After update 30->35\");\n    minH.deleteByValue(20);\n    minH.display(\"5. After delete 20\");\n    std::cout << \"6. extractTop = \" << minH.extractTop() << \"\\n\";\n    minH.display(\"   Remaining\");\n\n    std::cout << \"\\n=== Max-Heap Mode ===\\n\";\n    BinaryHeap maxH(false);\n    maxH.buildHeap({10, 20, 30, 40, 50});\n    maxH.display(\"Build(10..50)\");\n    maxH.updateByValue(30, 35);\n    maxH.display(\"Update 30->35\");\n    maxH.deleteByValue(20);\n    maxH.display(\"Delete 20\");\n    std::cout << \"extractTop = \" << maxH.extractTop() << \"\\n\";\n    maxH.display(\"Remaining\");\n    return 0;\n}\n",
    "scratchOutput": "=== Min-Heap Mode ===\n1. Empty [MIN]: [empty]\n2. After buildHeap(40,20,50,10,30) [MIN]: 10 20 50 40 30 | top=10 | valid=true\n3. findIndex(30) = 4, peek = 10\n4. After update 30->35 [MIN]: 10 20 50 40 35 | top=10 | valid=true\n5. After delete 20 [MIN]: 10 35 50 40 | top=10 | valid=true\n6. extractTop = 10\n   Remaining [MIN]: 35 40 50 | top=35 | valid=true\n\n=== Max-Heap Mode ===\nBuild(10..50) [MAX]: 50 40 30 10 20 | top=50 | valid=true\nUpdate 30->35 [MAX]: 50 40 35 10 20 | top=50 | valid=true\nDelete 20 [MAX]: 50 40 35 10 | top=50 | valid=true\nextractTop = 50\nRemaining [MAX]: 40 10 35 | top=40 | valid=true",
    "codeSections": [
      {
        "title": "Comparator Flag & Index Arithmetic",
        "explanation": "`hasHigherPriority()` toggles between Min-Heap and Max-Heap cleanly while `parent`, `leftChild`, `rightChild` avoid all pointer overhead."
      },
      {
        "title": "siftUp() & siftDown()",
        "explanation": "`siftUp` bubbles newly added or promoted keys toward index `0`; `siftDown` sinks displaced keys toward the leaves."
      },
      {
        "title": "Floyd's buildHeap()",
        "explanation": "Runs `siftDown` backward from the last internal node `n/2 - 1` down to `0` for `O(n)` construction."
      },
      {
        "title": "Arbitrary Update & Delete",
        "explanation": "`reheapify(idx)` runs both `siftUp` and `siftDown` so any replaced element safely settles at its valid level."
      }
    ],
    "stlApplicable": true,
    "stlName": "<algorithm> make_heap / push_heap / pop_heap",
    "stlNote": "While `std::priority_queue` is the high-level adapter, `<algorithm>` provides raw heap operations directly on any random-access container like `std::vector`—giving you full visibility and custom comparator support.",
    "stlCode": "#include <algorithm>\n#include <functional>\n#include <iostream>\n#include <vector>\n\nvoid printVec(const char* label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    std::vector<int> v = {10, 20, 30, 40, 50};\n    // Default comparator makes a Max-Heap in O(n)\n    std::make_heap(v.begin(), v.end());\n    printVec(\"Max-heap after make_heap\", v);\n\n    // Insert 60\n    v.push_back(60);\n    std::push_heap(v.begin(), v.end());\n    printVec(\"After push_heap(60)\", v);\n\n    // Extract max\n    std::pop_heap(v.begin(), v.end());\n    int mx = v.back();\n    v.pop_back();\n    std::cout << \"Popped max: \" << mx << \"\\n\";\n    printVec(\"After pop_heap\", v);\n\n    // Min-heap mode with std::greater<int>()\n    std::make_heap(v.begin(), v.end(), std::greater<int>());\n    printVec(\"Min-heap after make_heap\", v);\n    std::cout << \"Min top: \" << v.front() << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Max-heap after make_heap: 50 40 30 10 20\nAfter push_heap(60): 60 40 50 10 20 30\nPopped max: 60\nAfter pop_heap: 50 40 30 10 20\nMin-heap after make_heap: 10 20 30 40 50\nMin top: 10",
    "stlHighlights": [
      {
        "aspect": "std::make_heap",
        "detail": "Builds a heap in-place in `O(n)` using Floyd's algorithm."
      },
      {
        "aspect": "std::push_heap",
        "detail": "Assumes `[begin, end-1)` is already a heap and sifts `back()` upward in `O(log n)`."
      },
      {
        "aspect": "std::pop_heap",
        "detail": "Moves `front()` to `back()` and restores the heap on `[begin, end-1)` in `O(log n)`."
      },
      {
        "aspect": "Comparator Mode",
        "detail": "Default `<` builds a Max-Heap; passing `std::greater<int>()` builds a Min-Heap."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Floyd's bottom-up build-heap takes linear time (convergent series sum)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) / O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Most inserts terminate near the bottom; worst case sifts to the root."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Partial order provides no guarantee for arbitrary value location."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Top extreme sits permanently at `data[0]`."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "O(log n) by known index; O(n) by value due to linear search."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "extractTop is O(log n); delete by value adds O(n) linear scan."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Direct loop over `data` yields level-order in O(n); sorted drain is O(n log n)."
      }
    ],
    "note": "In real workloads where `n` fits in L1/L2 cache, an array-backed binary heap often beats pointer-based balanced trees by a large constant factor."
  },
  "practicalUses": {
    "realWorld": [
      "CPU scheduling and interrupt priority queues",
      "Network packet QoS scheduling",
      "Discrete-event simulation engines (next earliest timestamp)"
    ],
    "programming": [
      "Implementing `std::priority_queue` and in-place `heapsort`",
      "K-way merge of sorted files or database streams",
      "Bandwidth throttling and timeout managers"
    ],
    "competitive": [
      "Dijkstra's shortest path and Prim's MST",
      "Top-K largest/smallest elements and running median",
      "Greedy scheduling problems (task scheduler, meeting rooms)"
    ],
    "interviews": [
      "Why `buildHeap` is `O(n)` instead of `O(n log n)`",
      "Array index formulas for 0-based vs 1-based heaps",
      "Difference between a binary heap and a binary search tree"
    ],
    "algorithms": [
      "Heapsort",
      "Dijkstra's Algorithm & A* Search",
      "Prim's MST",
      "Huffman Coding"
    ],
    "problems": [
      "Kth Largest Element in an Array (LeetCode 215)",
      "Merge k Sorted Lists (LeetCode 23)",
      "Top K Frequent Elements (LeetCode 347)",
      "Find Median from Data Stream (LeetCode 295)"
    ]
  }
});
