window.DSA_REGISTER_DS({
  "id": "max-heaps",
  "num": 33,
  "category": "C",
  "title": "Max Heaps",
  "shortDesc": "A complete binary tree where every parent is greater than or equal to its children, keeping the global maximum at the root for O(1) lookup and O(log n) extraction.",
  "parentRelationship": "Concrete specialization of Heaps (#31) using the `>=` comparator. Default behavior of C++ `std::priority_queue` and the engine behind ascending in-place Heapsort.",
  "tags": [
    "Trees",
    "Max-Heap",
    "Priority Queue",
    "Heapsort",
    "O(log n)"
  ],
  "intro": {
    "what": "A **Max Heap** is a binary heap in which every parent node holds a value **greater than or equal to** both of its children (`heap[parent(i)] >= heap[i]`). As a result, the global maximum always sits at index `0` (the root).",
    "purpose": "To access and remove the highest-priority / largest element in `O(log n)` while keeping memory completely contiguous and cache-friendly.",
    "whyDeveloped": "Originally built to power **in-place ascending Heapsort**: repeatedly swapping the root maximum to the back of the array produces a sorted ascending array using `O(1)` extra memory.",
    "problemSolved": "Eliminates repeated `O(n)` scans for the maximum element in dynamic task schedulers, greedy algorithms, and K-smallest tracking.",
    "whereUsed": [
      "Ascending in-place Heapsort (`O(n log n)` worst-case, `O(1)` space)",
      "Priority task scheduling where higher score = higher urgency",
      "Tracking the **K smallest** elements in a stream (max-heap of size K)",
      "Left half of the dual-heap running median algorithm"
    ],
    "whenToUse": [
      "Repeatedly extracting the **largest** element",
      "Maintaining the **K smallest** items in `O(n log K)` time and `O(K)` space",
      "Default C++ `std::priority_queue` workflows"
    ],
    "whenToAvoid": [
      "You need the smallest element (use a Min Heap)",
      "You need fast arbitrary value lookup or ordered range queries",
      "Frequent arbitrary deletions by key without a companion index map"
    ]
  },
  "internalWorking": {
    "overview": "Stored as a 0-indexed flat `std::vector<int>`. Raising a value calls `increaseKey` (`siftUp`), while lowering a value calls `decreaseKey` (`siftDown`). `buildHeap` runs `siftDown` from `n/2 - 1` down to `0` in `O(n)`.",
    "memoryLayout": "Contiguous `std::vector<int>`. `heap[0]` always stores `max(heap)`.",
    "organization": "Every node obeys `heap[i] >= heap[2*i+1]` and `heap[i] >= heap[2*i+2]` when valid.",
    "accessMechanism": "`O(1)` peek at `heap[0]`; `O(n)` scan for arbitrary values.",
    "properties": [
      "**Maximum at root:** `heap[0]` is always the largest value.",
      "**increaseKey is upward:** Increasing a node value can only violate its parent, so `siftUp` restores order.",
      "**decreaseKey is downward:** Decreasing a node value can only violate its children, so `siftDown` restores order.",
      "**Heapsort ready:** Extracting the max into the tail position sorts ascending in-place."
    ],
    "allocation": "Single dynamic contiguous buffer via `std::vector<int>` with automatic destructor cleanup.",
    "pointersRefs": "No pointers needed; `parent=(i-1)/2`, `left=2i+1`, `right=2i+2` navigate the implicit complete tree.",
    "diagram": "Max-Heap after buildHeap({10, 20, 30, 40, 50}):\n\n              50 (idx 0)  <-- Global Maximum\n             /          \\\n        40 (idx 1)    30 (idx 2)\n        /        \\\n   10 (idx 3)  20 (idx 4)\n\nArray: [ 50 | 40 | 30 | 10 | 20 ]\nCheck: 50>=40, 50>=30, 40>=10, 40>=20  => VALID MAX-HEAP"
  },
  "crud": {
    "create": {
      "summary": "Build from an unsorted array in `O(n)` via `buildHeap()`, or insert individual keys in `O(log n)` using `siftUp`.",
      "details": [
        "`buildHeap({10,20,30,40,50})` starts sifting down at index `1` and finishes at index `0`."
      ]
    },
    "read": {
      "summary": "`getMax()` returns `heap[0]` in `O(1)`; `search(val)` scans the array in `O(n)`.",
      "details": [
        "Throws `std::out_of_range` if `getMax()` is invoked when empty."
      ]
    },
    "update": {
      "summary": "`updateByValue()` finds the element and calls `increaseKey` (`siftUp`) or `decreaseKey` (`siftDown`) as appropriate.",
      "details": [
        "Direction is opposite to Min Heap: **increase goes UP**, **decrease goes DOWN**."
      ]
    },
    "deleteOp": {
      "summary": "`extractMax()` pops `heap[0]` in `O(log n)`. Arbitrary `deleteByValue()` swaps with `back()`, pops, and calls both `siftUp` and `siftDown`.",
      "details": [
        "Draining via `extractMax()` yields strictly non-increasing (descending) order."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty MaxHeap",
        "state": "heap = [] | empty"
      },
      {
        "step": "2",
        "operation": "buildHeap({10, 20, 30, 40, 50})",
        "state": "heap = [50, 40, 30, 10, 20] | max=50, valid=true"
      },
      {
        "step": "3",
        "operation": "getMax(), search(30)",
        "state": "max = 50 (O(1)), search(30) = index 2 (O(n))"
      },
      {
        "step": "4",
        "operation": "updateByValue(30, 35)",
        "state": "increaseKey(2, 35) -> [50, 40, 35, 10, 20] | valid=true"
      },
      {
        "step": "5",
        "operation": "deleteByValue(20)",
        "state": "idx=4 is last -> pop -> [50, 40, 35, 10] | valid=true"
      },
      {
        "step": "6",
        "operation": "Final extractMax sequence",
        "state": "50, 40, 35, 10 (descending order)"
      }
    ],
    "specialCases": {
      "summary": "Max Heaps mirror Min Heaps with reversed ordering—watch out for K-smallest vs K-largest intuition.",
      "limitations": [
        {
          "title": "Common Mistake: Using Max Heap for K Largest",
          "explanation": "A Max Heap of size `K` keeps the *largest* element at the top, which you would wrongly evict.",
          "workaround": "Use a **Max Heap of size K** to find the **K smallest** (evicting the largest whenever size exceeds K).",
          "complexity": "O(n log K) time, O(K) space"
        },
        {
          "title": "Descending vs Ascending Output",
          "explanation": "Extracting from the front produces descending order; placing extracted maxima at the back of the array in-place produces ascending order.",
          "workaround": "For ascending Heapsort, swap `heap[0]` with `heap[last]` and shrink the active heap boundary.",
          "complexity": "O(n log n), O(1) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\nclass MaxHeap {\nprivate:\n    std::vector<int> heap;\n\n    int parent(int i) const { return (i - 1) / 2; }\n    int left(int i) const { return 2 * i + 1; }\n    int right(int i) const { return 2 * i + 2; }\n\n    void siftUp(int i) {\n        while (i > 0 && heap[i] > heap[parent(i)]) {\n            std::swap(heap[i], heap[parent(i)]);\n            i = parent(i);\n        }\n    }\n\n    void siftDown(int i) {\n        int n = static_cast<int>(heap.size());\n        while (true) {\n            int largest = i;\n            int l = left(i);\n            int r = right(i);\n            if (l < n && heap[l] > heap[largest]) largest = l;\n            if (r < n && heap[r] > heap[largest]) largest = r;\n            if (largest == i) break;\n            std::swap(heap[i], heap[largest]);\n            i = largest;\n        }\n    }\n\npublic:\n    MaxHeap() = default;\n\n    void buildHeap(const std::vector<int>& arr) {\n        heap = arr;\n        int n = static_cast<int>(heap.size());\n        for (int i = n / 2 - 1; i >= 0; --i) {\n            siftDown(i);\n        }\n    }\n\n    void insert(int val) {\n        heap.push_back(val);\n        siftUp(static_cast<int>(heap.size()) - 1);\n    }\n\n    int getMax() const {\n        if (heap.empty()) throw std::out_of_range(\"MaxHeap is empty\");\n        return heap[0];\n    }\n\n    int extractMax() {\n        if (heap.empty()) throw std::out_of_range(\"MaxHeap is empty\");\n        int maxVal = heap[0];\n        heap[0] = heap.back();\n        heap.pop_back();\n        if (!heap.empty()) siftDown(0);\n        return maxVal;\n    }\n\n    int search(int val) const {\n        for (size_t i = 0; i < heap.size(); ++i) {\n            if (heap[i] == val) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    bool increaseKey(int idx, int newVal) {\n        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal < heap[idx]) {\n            return false;\n        }\n        heap[idx] = newVal;\n        siftUp(idx);\n        return true;\n    }\n\n    bool decreaseKey(int idx, int newVal) {\n        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal > heap[idx]) {\n            return false;\n        }\n        heap[idx] = newVal;\n        siftDown(idx);\n        return true;\n    }\n\n    bool updateByValue(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        if (newVal > oldVal) return increaseKey(idx, newVal);\n        if (newVal < oldVal) return decreaseKey(idx, newVal);\n        return true;\n    }\n\n    bool deleteByIndex(int idx) {\n        int n = static_cast<int>(heap.size());\n        if (idx < 0 || idx >= n) return false;\n        if (idx == n - 1) {\n            heap.pop_back();\n            return true;\n        }\n        heap[idx] = heap.back();\n        heap.pop_back();\n        siftUp(idx);\n        siftDown(idx);\n        return true;\n    }\n\n    bool deleteByValue(int val) {\n        int idx = search(val);\n        if (idx == -1) return false;\n        return deleteByIndex(idx);\n    }\n\n    bool isValidMaxHeap() const {\n        int n = static_cast<int>(heap.size());\n        for (int i = 0; i < n; ++i) {\n            int l = left(i);\n            int r = right(i);\n            if (l < n && heap[l] > heap[i]) return false;\n            if (r < n && heap[r] > heap[i]) return false;\n        }\n        return true;\n    }\n\n    size_t size() const { return heap.size(); }\n    bool empty() const { return heap.empty(); }\n\n    void display(const char* label) const {\n        std::cout << label << \": \";\n        if (heap.empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        for (size_t i = 0; i < heap.size(); ++i) {\n            if (i > 0) std::cout << \" \";\n            std::cout << heap[i];\n        }\n        std::cout << \" | max=\" << heap[0]\n                  << \" | valid=\" << (isValidMaxHeap() ? \"true\" : \"false\") << \"\\n\";\n    }\n};\n\nint main() {\n    MaxHeap mh;\n    mh.display(\"1. Empty\");\n\n    mh.buildHeap({10, 20, 30, 40, 50});\n    mh.display(\"2. After buildHeap(10..50)\");\n\n    std::cout << \"3. getMax=\" << mh.getMax() << \", search(30)=\" << mh.search(30) << \"\\n\";\n\n    mh.updateByValue(30, 35);\n    mh.display(\"4. After update 30->35 (increaseKey)\");\n\n    mh.increaseKey(mh.search(10), 99);\n    mh.display(\"5. After increaseKey(10->99)\");\n\n    mh.deleteByValue(20);\n    mh.display(\"6. After delete 20\");\n\n    std::cout << \"7. extractMax order: \";\n    while (!mh.empty()) {\n        std::cout << mh.extractMax() << (mh.empty() ? \"\\n\" : \" \");\n    }\n    return 0;\n}\n",
    "scratchOutput": "1. Empty: [empty]\n2. After buildHeap(10..50): 50 40 30 10 20 | max=50 | valid=true\n3. getMax=50, search(30)=2\n4. After update 30->35 (increaseKey): 50 40 35 10 20 | max=50 | valid=true\n5. After increaseKey(10->99): 99 50 35 40 20 | max=99 | valid=true\n6. After delete 20: 99 50 35 40 | max=99 | valid=true\n7. extractMax order: 99 50 40 35",
    "codeSections": [
      {
        "title": "siftUp / siftDown (Max Invariant)",
        "explanation": "Enforces `heap[parent] >= heap[child]` so the largest value always floats to `heap[0]`."
      },
      {
        "title": "increaseKey & decreaseKey",
        "explanation": "`increaseKey` bubbles up toward the root; `decreaseKey` sinks down toward leaves."
      },
      {
        "title": "updateByValue & deleteByValue",
        "explanation": "Searches linearly, then dispatches directional re-heapify or swap-with-last removal."
      },
      {
        "title": "isValidMaxHeap()",
        "explanation": "Audits every parent-child edge to confirm max-heap ordering."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<int>",
    "stlNote": "C++ `std::priority_queue<int>` is a Max-Heap out of the box, wrapping `std::vector<int>` and `std::less<int>` with `<algorithm>` heap helpers.",
    "stlCode": "#include <iostream>\n#include <queue>\n\nvoid printMaxPQ(const char* label, std::priority_queue<int> pq) {\n    std::cout << label << \": \";\n    if (pq.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    bool first = true;\n    while (!pq.empty()) {\n        if (!first) std::cout << \" \";\n        first = false;\n        std::cout << pq.top();\n        pq.pop();\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    // std::priority_queue is a Max-Heap by default!\n    std::priority_queue<int> pq;\n    printMaxPQ(\"1. Empty\", pq);\n\n    // Create / Insert\n    for (int v : {10, 20, 30, 40, 50}) pq.push(v);\n    std::cout << \"2. After push 10..50 | top=\" << pq.top() << \"\\n\";\n\n    // Read (descending order copy)\n    printMaxPQ(\"3. Sorted drain copy\", pq);\n\n    // Update 30->35 (rebuild pattern since STL priority_queue has immutable elements)\n    std::priority_queue<int> updated;\n    bool replaced = false;\n    while (!pq.empty()) {\n        int x = pq.top();\n        pq.pop();\n        if (!replaced && x == 30) {\n            updated.push(35);\n            replaced = true;\n        } else {\n            updated.push(x);\n        }\n    }\n    pq = updated;\n    printMaxPQ(\"4. After update 30->35\", pq);\n\n    // Delete 20 via rebuild\n    std::priority_queue<int> filtered;\n    bool deleted = false;\n    while (!pq.empty()) {\n        int x = pq.top();\n        pq.pop();\n        if (!deleted && x == 20) {\n            deleted = true;\n            continue;\n        }\n        filtered.push(x);\n    }\n    pq = filtered;\n    printMaxPQ(\"5. After delete 20\", pq);\n    return 0;\n}\n",
    "stlOutput": "1. Empty: [empty]\n2. After push 10..50 | top=50\n3. Sorted drain copy: 50 40 30 20 10\n4. After update 30->35: 50 40 35 20 10\n5. After delete 20: 50 40 35 10",
    "stlHighlights": [
      {
        "aspect": "Default Type",
        "detail": "`std::priority_queue<int>` is shorthand for `std::priority_queue<int, std::vector<int>, std::less<int>>`."
      },
      {
        "aspect": "O(1) Max Peek",
        "detail": "`pq.top()` returns a `const int&` to the largest element."
      },
      {
        "aspect": "No Direct Iterators",
        "detail": "Container adapter intentionally hides iterators to prevent breaking the heap invariant."
      },
      {
        "aspect": "Custom Structs",
        "detail": "Define `operator<` or pass a comparator functor to order complex objects."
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
        "why": "Bottom-up Floyd's `buildHeap` runs in linear time."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) / O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Appends and sifts up along at most floor(log2(n)) levels."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No ordering constraint between left and right subtrees."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Global maximum is always at `heap[0]`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "O(log n) by known index; O(n) if locating by value first."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "extractMax is O(log n); delete by value adds O(n) search."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Level-order scan is O(n); draining descending order is O(n log n)."
      }
    ],
    "note": "Running median maintenance pairs a **Max Heap** (for the smaller half of numbers) with a **Min Heap** (for the larger half) to deliver `O(log n)` insert and `O(1)` median lookup."
  },
  "practicalUses": {
    "realWorld": [
      "Real-time leaderboards and top-score alert engines",
      "Urgency-based ticket triage (higher priority number served first)",
      "In-place sorting where worst-case `O(n log n)` and `O(1)` space are mandatory"
    ],
    "programming": [
      "Default C++ `std::priority_queue` tasks",
      "Heapsort fallback (used inside Introsort when Quicksort recurses too deeply)",
      "Tracking K smallest elements from unbounded streams"
    ],
    "competitive": [
      "Last Stone Weight, Task Scheduler, Reorganize String",
      "Sliding Window Maximum (via lazy deletion max-heap)",
      "Dual-heap median maintenance"
    ],
    "interviews": [
      "Implementing in-place Heapsort from scratch",
      "Finding the median from a data stream (Max Heap + Min Heap)",
      "K Closest Points to Origin using a Max Heap of size K"
    ],
    "algorithms": [
      "Heapsort (ascending)",
      "Introsort fallback phase",
      "Dual-Heap Running Median"
    ],
    "problems": [
      "Last Stone Weight (LeetCode 1046)",
      "K Closest Points to Origin (LeetCode 973)",
      "Task Scheduler (LeetCode 621)",
      "Find Median from Data Stream (LeetCode 295)"
    ]
  }
});
