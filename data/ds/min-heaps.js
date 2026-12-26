window.DSA_REGISTER_DS({
  "id": "min-heaps",
  "num": 32,
  "category": "C",
  "title": "Min Heaps",
  "shortDesc": "A complete binary tree where every parent is less than or equal to its children, placing the global minimum at the root for O(1) peek and O(log n) extraction.",
  "parentRelationship": "Concrete specialization of Heaps (#31) using the `<=` comparator. Counterpart to Max Heaps (#33) and the default engine for Dijkstra's shortest path and timer queues.",
  "tags": [
    "Trees",
    "Min-Heap",
    "Priority Queue",
    "Dijkstra",
    "O(log n)"
  ],
  "intro": {
    "what": "A **Min Heap** is a binary heap in which every parent node holds a value **less than or equal to** both of its children (`heap[parent(i)] <= heap[i]`). Consequently, the smallest element is always located at index `0` (the root).",
    "purpose": "To extract the smallest key rapidly while accepting new keys dynamically in `O(log n)` time.",
    "whyDeveloped": "Whenever algorithms process the *least costly*, *earliest deadline*, or *nearest vertex* first, a Min Heap cuts selection overhead from `O(n)` to `O(log n)`.",
    "problemSolved": "Powers greedy algorithms (Dijkstra, Prim, Huffman) and streaming K-largest tracking without repeatedly sorting the entire dataset.",
    "whereUsed": [
      "Dijkstra's shortest path and A* search (closest unvisited node)",
      "Huffman coding (merging two smallest frequency trees)",
      "K-th largest element in a stream (keep min-heap of size K)",
      "OS timer queues (next expiring timeout)"
    ],
    "whenToUse": [
      "Repeatedly needing the **minimum** value or earliest deadline",
      "Tracking the **top K largest** items in `O(n log K)` time and `O(K)` space",
      "Implementing `decreaseKey` priority promotions"
    ],
    "whenToAvoid": [
      "You repeatedly need the maximum (use a Max Heap)",
      "You need fast arbitrary search by value or full sorted iteration",
      "Keys are immutable and drawn from a tiny bounded integer range (bucket/counting queue can be faster)"
    ]
  },
  "internalWorking": {
    "overview": "Stored in a 0-indexed `std::vector<int>` representing a complete binary tree. `decreaseKey` moves a smaller value upward via `siftUp`, while `increaseKey` pushes a larger value downward via `siftDown`.",
    "memoryLayout": "Flat contiguous `std::vector<int>`. Root is `heap[0]`, always holding `min(heap)`.",
    "organization": "Every node satisfies `heap[i] <= heap[2*i+1]` and `heap[i] <= heap[2*i+2]` when those children exist.",
    "accessMechanism": "`O(1)` minimum retrieval at `heap[0]`; `O(n)` linear scan for arbitrary values.",
    "properties": [
      "**Minimum at root:** `heap[0]` is always the global minimum.",
      "**decreaseKey is upward:** Lowering a value can only violate the parent constraint, so only `siftUp` is needed.",
      "**increaseKey is downward:** Raising a value can only violate child constraints, so only `siftDown` is needed.",
      "**Linear buildHeap:** Bottom-up heapify constructs a valid Min Heap in `O(n)`."
    ],
    "allocation": "Contiguous heap buffer managed automatically by `std::vector<int>`.",
    "pointersRefs": "No node pointers; indices `parent=(i-1)/2`, `left=2i+1`, `right=2i+2` navigate the implicit tree.",
    "diagram": "Min-Heap after buildHeap({50, 30, 40, 10, 20}):\n\n              10 (idx 0)  <-- Global Minimum\n             /          \\\n        20 (idx 1)    40 (idx 2)\n        /        \\\n   30 (idx 3)  50 (idx 4)\n\nArray: [ 10 | 20 | 40 | 30 | 50 ]\nCheck: 10<=20, 10<=40, 20<=30, 20<=50  => VALID MIN-HEAP"
  },
  "crud": {
    "create": {
      "summary": "Use `buildHeap()` in `O(n)` for batch creation or `insert()` in `O(log n)` per element.",
      "details": [
        "`insert(val)` pushes to the back and calls `siftUp` while `heap[i] < heap[parent(i)]`."
      ]
    },
    "read": {
      "summary": "`getMin()` returns `heap[0]` in `O(1)`; `search(val)` performs an `O(n)` scan.",
      "details": [
        "Throws `std::out_of_range` if `getMin()` is called on an empty heap."
      ]
    },
    "update": {
      "summary": "Dispatches `decreaseKey` (`siftUp`) when `newVal < oldVal` and `increaseKey` (`siftDown`) when `newVal > oldVal`.",
      "details": [
        "`decreaseKey` strictly rejects `newVal > heap[idx]`; `increaseKey` rejects `newVal < heap[idx]`.",
        "In Dijkstra's algorithm, `decreaseKey` promotes a relaxed vertex closer to the root."
      ]
    },
    "deleteOp": {
      "summary": "`extractMin()` removes and returns `heap[0]` in `O(log n)`; `deleteByValue()` swaps with `back()`, pops, and calls both `siftUp` and `siftDown`.",
      "details": [
        "Sifting both ways handles cases where the replacement leaf is either smaller than the parent or larger than the children."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty MinHeap",
        "state": "heap = [] | empty"
      },
      {
        "step": "2",
        "operation": "buildHeap({50, 30, 40, 10, 20})",
        "state": "heap = [10, 20, 40, 30, 50] | min=10, valid=true"
      },
      {
        "step": "3",
        "operation": "getMin(), search(30)",
        "state": "min = 10 (O(1)), search(30) = index 3 (O(n))"
      },
      {
        "step": "4",
        "operation": "updateByValue(30, 35)",
        "state": "increaseKey(3, 35) -> [10, 20, 40, 35, 50] | valid=true"
      },
      {
        "step": "5",
        "operation": "deleteByValue(20)",
        "state": "swap with 50, pop, siftDown -> [10, 35, 40, 50] | valid=true"
      },
      {
        "step": "6",
        "operation": "Final extractMin sequence",
        "state": "10, 35, 40, 50 (ascending order)"
      }
    ],
    "specialCases": {
      "summary": "Min Heaps are lightweight and fast, with a classic C++ STL gotcha regarding the comparator.",
      "limitations": [
        {
          "title": "std::priority_queue Defaults to Max-Heap!",
          "explanation": "Unlike Java's `PriorityQueue` (which is a Min-Heap), C++ `std::priority_queue<int>` is a **Max-Heap** by default.",
          "workaround": "Explicitly specify `std::priority_queue<int, std::vector<int>, std::greater<int>>` for a Min-Heap.",
          "complexity": "O(1) compile-time"
        },
        {
          "title": "No Built-In decreaseKey in STL",
          "explanation": "`std::priority_queue` does not expose internal indices or `decreaseKey`.",
          "workaround": "Use **lazy deletion** (push duplicate `(newDist, node)` and skip stale popped entries) or build a custom indexed heap.",
          "complexity": "O(log n) amortized"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\nclass MinHeap {\nprivate:\n    std::vector<int> heap;\n\n    int parent(int i) const { return (i - 1) / 2; }\n    int left(int i) const { return 2 * i + 1; }\n    int right(int i) const { return 2 * i + 2; }\n\n    void siftUp(int i) {\n        while (i > 0 && heap[i] < heap[parent(i)]) {\n            std::swap(heap[i], heap[parent(i)]);\n            i = parent(i);\n        }\n    }\n\n    void siftDown(int i) {\n        int n = static_cast<int>(heap.size());\n        while (true) {\n            int smallest = i;\n            int l = left(i);\n            int r = right(i);\n            if (l < n && heap[l] < heap[smallest]) smallest = l;\n            if (r < n && heap[r] < heap[smallest]) smallest = r;\n            if (smallest == i) break;\n            std::swap(heap[i], heap[smallest]);\n            i = smallest;\n        }\n    }\n\npublic:\n    MinHeap() = default;\n\n    void buildHeap(const std::vector<int>& arr) {\n        heap = arr;\n        int n = static_cast<int>(heap.size());\n        for (int i = n / 2 - 1; i >= 0; --i) {\n            siftDown(i);\n        }\n    }\n\n    void insert(int val) {\n        heap.push_back(val);\n        siftUp(static_cast<int>(heap.size()) - 1);\n    }\n\n    int getMin() const {\n        if (heap.empty()) throw std::out_of_range(\"MinHeap is empty\");\n        return heap[0];\n    }\n\n    int extractMin() {\n        if (heap.empty()) throw std::out_of_range(\"MinHeap is empty\");\n        int minVal = heap[0];\n        heap[0] = heap.back();\n        heap.pop_back();\n        if (!heap.empty()) siftDown(0);\n        return minVal;\n    }\n\n    int search(int val) const {\n        for (size_t i = 0; i < heap.size(); ++i) {\n            if (heap[i] == val) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    bool decreaseKey(int idx, int newVal) {\n        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal > heap[idx]) {\n            return false;\n        }\n        heap[idx] = newVal;\n        siftUp(idx);\n        return true;\n    }\n\n    bool increaseKey(int idx, int newVal) {\n        if (idx < 0 || idx >= static_cast<int>(heap.size()) || newVal < heap[idx]) {\n            return false;\n        }\n        heap[idx] = newVal;\n        siftDown(idx);\n        return true;\n    }\n\n    bool updateByValue(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        if (newVal < oldVal) return decreaseKey(idx, newVal);\n        if (newVal > oldVal) return increaseKey(idx, newVal);\n        return true;\n    }\n\n    bool deleteByIndex(int idx) {\n        int n = static_cast<int>(heap.size());\n        if (idx < 0 || idx >= n) return false;\n        if (idx == n - 1) {\n            heap.pop_back();\n            return true;\n        }\n        heap[idx] = heap.back();\n        heap.pop_back();\n        siftUp(idx);\n        siftDown(idx);\n        return true;\n    }\n\n    bool deleteByValue(int val) {\n        int idx = search(val);\n        if (idx == -1) return false;\n        return deleteByIndex(idx);\n    }\n\n    bool isValidMinHeap() const {\n        int n = static_cast<int>(heap.size());\n        for (int i = 0; i < n; ++i) {\n            int l = left(i);\n            int r = right(i);\n            if (l < n && heap[l] < heap[i]) return false;\n            if (r < n && heap[r] < heap[i]) return false;\n        }\n        return true;\n    }\n\n    size_t size() const { return heap.size(); }\n    bool empty() const { return heap.empty(); }\n\n    void display(const char* label) const {\n        std::cout << label << \": \";\n        if (heap.empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        for (size_t i = 0; i < heap.size(); ++i) {\n            if (i > 0) std::cout << \" \";\n            std::cout << heap[i];\n        }\n        std::cout << \" | min=\" << heap[0]\n                  << \" | valid=\" << (isValidMinHeap() ? \"true\" : \"false\") << \"\\n\";\n    }\n};\n\nint main() {\n    MinHeap mh;\n    mh.display(\"1. Empty\");\n\n    mh.buildHeap({50, 30, 40, 10, 20});\n    mh.display(\"2. After buildHeap(50,30,40,10,20)\");\n\n    std::cout << \"3. getMin=\" << mh.getMin() << \", search(30)=\" << mh.search(30) << \"\\n\";\n\n    mh.updateByValue(30, 35);\n    mh.display(\"4. After update 30->35 (increaseKey)\");\n\n    mh.decreaseKey(mh.search(50), 5);\n    mh.display(\"5. After decreaseKey(50->5)\");\n\n    mh.deleteByValue(20);\n    mh.display(\"6. After delete 20\");\n\n    std::cout << \"7. extractMin order: \";\n    while (!mh.empty()) {\n        std::cout << mh.extractMin() << (mh.empty() ? \"\\n\" : \" \");\n    }\n    return 0;\n}\n",
    "scratchOutput": "1. Empty: [empty]\n2. After buildHeap(50,30,40,10,20): 10 20 40 30 50 | min=10 | valid=true\n3. getMin=10, search(30)=3\n4. After update 30->35 (increaseKey): 10 20 40 35 50 | min=10 | valid=true\n5. After decreaseKey(50->5): 5 10 40 35 20 | min=5 | valid=true\n6. After delete 20: 5 10 40 35 | min=5 | valid=true\n7. extractMin order: 5 10 35 40",
    "codeSections": [
      {
        "title": "siftUp / siftDown (Min Invariant)",
        "explanation": "Strictly enforces `heap[parent] <= heap[child]` so the smallest element always rises to index `0`."
      },
      {
        "title": "decreaseKey & increaseKey",
        "explanation": "Dedicated directional updates avoid unnecessary comparisons: decrease only bubbles up, increase only sinks down."
      },
      {
        "title": "updateByValue & deleteByValue",
        "explanation": "Locates the element with `search()` and delegates to directional update or swap-with-last removal."
      },
      {
        "title": "isValidMinHeap()",
        "explanation": "Verifies the min-heap invariant across all parent-child pairs in `O(n)`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<int, std::vector<int>, std::greater<int>>",
    "stlNote": "The standard C++17 way to construct a Min-Heap is `std::priority_queue` with `std::vector<int>` as the container and `std::greater<int>` as the comparator (note: `std::greater` puts the *smallest* element on top).",
    "stlCode": "#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nvoid printMinPQ(const char* label, std::priority_queue<int, std::vector<int>, std::greater<int>> pq) {\n    std::cout << label << \": \";\n    if (pq.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    bool first = true;\n    while (!pq.empty()) {\n        if (!first) std::cout << \" \";\n        first = false;\n        std::cout << pq.top();\n        pq.pop();\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    // Min-Heap using std::greater<int>\n    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;\n    printMinPQ(\"1. Empty\", pq);\n\n    // Create / Insert\n    for (int v : {50, 30, 40, 10, 20}) pq.push(v);\n    std::cout << \"2. After push 50,30,40,10,20 | top=\" << pq.top() << \"\\n\";\n\n    // Read\n    printMinPQ(\"3. Sorted drain copy\", pq);\n\n    // Update 30->35 (STL priority_queue has no direct update: rebuild)\n    std::priority_queue<int, std::vector<int>, std::greater<int>> updated;\n    bool replaced = false;\n    while (!pq.empty()) {\n        int x = pq.top();\n        pq.pop();\n        if (!replaced && x == 30) {\n            updated.push(35);\n            replaced = true;\n        } else {\n            updated.push(x);\n        }\n    }\n    pq = updated;\n    printMinPQ(\"4. After update 30->35\", pq);\n\n    // Delete 20 via rebuild\n    std::priority_queue<int, std::vector<int>, std::greater<int>> filtered;\n    bool deleted = false;\n    while (!pq.empty()) {\n        int x = pq.top();\n        pq.pop();\n        if (!deleted && x == 20) {\n            deleted = true;\n            continue;\n        }\n        filtered.push(x);\n    }\n    pq = filtered;\n    printMinPQ(\"5. After delete 20\", pq);\n    return 0;\n}\n",
    "stlOutput": "1. Empty: [empty]\n2. After push 50,30,40,10,20 | top=10\n3. Sorted drain copy: 10 20 30 40 50\n4. After update 30->35: 10 20 35 40 50\n5. After delete 20: 10 35 40 50",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::priority_queue<int, std::vector<int>, std::greater<int>> pq;`"
      },
      {
        "aspect": "Why greater<int>?",
        "detail": "`priority_queue` puts the element for which `comp(a, b)` is `false` at the top—so `greater` keeps the minimum on top."
      },
      {
        "aspect": "Push / Pop / Top",
        "detail": "`push()` and `pop()` are `O(log n)`; `top()` is `O(1)`."
      },
      {
        "aspect": "Update / Delete",
        "detail": "Not built in—use lazy deletion in Dijkstra or rebuild as demonstrated."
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
        "why": "Pushes to end and bubbles up at most floor(log2(n)) levels."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No horizontal ordering between siblings."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Minimum is permanently at `heap[0]`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "O(log n) via index (`decreaseKey`/`increaseKey`); O(n) if searching by value."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n) / O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "extractMin is O(log n); delete by value requires O(n) scan."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Array scan visits all elements in level-order; draining in sorted order is O(n log n)."
      }
    ],
    "note": "To find the **K largest** elements in a stream of size `N`, use a **Min Heap** of size `K` (not a Max Heap!) so the smallest of the top K is evicted in `O(log K)`."
  },
  "practicalUses": {
    "realWorld": [
      "Earliest-deadline-first task scheduling and cron timers",
      "Network routing tables running Dijkstra's shortest path",
      "Data compression engines building Huffman trees"
    ],
    "programming": [
      "Merging `K` sorted files or database shards",
      "Keeping the top-K largest metrics in a sliding stream",
      "Job queues prioritized by lowest numeric priority code"
    ],
    "competitive": [
      "Dijkstra's Algorithm (`O((V + E) log V)`)",
      "Prim's Minimum Spanning Tree",
      "Meeting Rooms II, Connect Ropes with Minimum Cost, Ugly Numbers"
    ],
    "interviews": [
      "Why finding K largest uses a **Min** Heap of size K",
      "Handling `decreaseKey` cleanly in C++ STL (lazy deletion)",
      "Declaring a Min Heap in `std::priority_queue`"
    ],
    "algorithms": [
      "Dijkstra's Shortest Path",
      "A* Search",
      "Prim's MST",
      "Huffman Encoding",
      "K-Way Merge"
    ],
    "problems": [
      "Kth Largest Element in a Stream (LeetCode 703)",
      "Merge k Sorted Lists (LeetCode 23)",
      "Network Delay Time (LeetCode 743)",
      "Minimum Cost to Connect Sticks (LeetCode 1167)"
    ]
  }
});
