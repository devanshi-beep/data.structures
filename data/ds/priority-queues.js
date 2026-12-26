window.DSA_REGISTER_DS({
  "id": "priority-queues",
  "num": 14,
  "category": "A",
  "title": "Priority Queues",
  "shortDesc": "An abstract data type where every element carries a priority and the highest-priority (or lowest-priority) element is always served first — typically powered by a Binary Heap in O(log n).",
  "parentRelationship": "Extends the **Queue (#11)** concept from arrival-order (FIFO) to priority-order. The canonical implementation uses a **Binary Heap (#31, #32, #33)** stored inside a **Dynamic Array / Vector (#5)**.",
  "tags": [
    "Linear ADT",
    "Heap-Backed",
    "O(log n)",
    "Dijkstra",
    "Scheduling"
  ],
  "intro": {
    "what": "A **Priority Queue** is an abstract data type where each item has an associated priority. Regardless of insertion order, `top()` and `pop()` always access and remove the element with the highest (max-PQ) or lowest (min-PQ) priority.",
    "purpose": "To always service the most urgent or smallest-cost item first while dynamically accepting new items efficiently.",
    "whyDeveloped": "A FIFO queue ignores urgency (an emergency waits behind routine tasks). Sorting an array after every insert costs `O(n log n)`, and scanning an unsorted array on every pop costs `O(n)`. A binary-heap priority queue balances both to `O(log n)`.",
    "problemSolved": "Delivers `O(1)` peek of the extremum, `O(log n)` insertion, and `O(log n)` extraction of the extremum in compact contiguous array memory.",
    "whereUsed": [
      "OS CPU schedulers (prioritizing interactive/real-time threads over background jobs)",
      "Hospital ER triage systems serving critical patients first",
      "Network packet QoS (prioritizing voice/video over bulk downloads)",
      "Shortest-path and MST graph algorithms (Dijkstra, Prim, A* search)"
    ],
    "whenToUse": [
      "You repeatedly need the current minimum or maximum element while inserting new items",
      "You are implementing Dijkstra, Prim, Huffman coding, or k-way merge",
      "You need Top-K elements from a large stream without sorting all `N` items (`O(N log K)`)"
    ],
    "whenToAvoid": [
      "Strict FIFO arrival order is needed (use a **Queue #11**)",
      "You frequently search, update priorities by key, or delete arbitrary items — consider `std::set` / `std::multiset` or an **indexed heap**",
      "You need the full sorted order once (just `std::sort` once — better constants)"
    ]
  },
  "internalWorking": {
    "overview": "A priority queue is an **interface**; its standard concrete engine is a **binary heap** stored implicitly in a 0-indexed `std::vector<int>`. It is a *complete binary tree* obeying the heap property: for a max-heap, every parent `>=` both children. No child pointers are needed because tree navigation uses index arithmetic.",
    "memoryLayout": "Compact contiguous `std::vector<int>` array (`parent(i) = (i-1)/2`, `left(i) = 2*i+1`, `right(i) = 2*i+2`). Zero pointer overhead and strong cache locality.",
    "organization": "Only **partially ordered**: the global max (or min) sits guaranteed at `heap[0]`. Siblings and subtrees are NOT sorted relative to each other — so arbitrary search is `O(n)`.",
    "accessMechanism": "`top()` reads `heap[0]` in `O(1)`. `push()` appends at the end and runs `siftUp` (`O(log n)`). `pop()` swaps `heap.back()` to index `0`, shrinks, and runs `siftDown` (`O(log n)`).",
    "properties": [
      "Tree height is strictly `floor(log2(n))` because a binary heap is always a complete binary tree",
      "Floyd's bottom-up heapify builds a priority queue from `n` existing items in **`O(n)`** time (faster than `n` pushes at `O(n log n)`)",
      "`std::priority_queue` is a **max-heap** by default; pass `std::greater<T>` for a min-heap",
      "Tie-breaking among equal priorities is **not stable** (FIFO order among ties is lost unless you attach a sequence number)",
      "Direct arbitrary search, update, and delete are NOT supported by `std::priority_queue` — Dijkstra commonly uses **lazy deletion** instead"
    ],
    "allocation": "Contiguous `std::vector` dynamic array, growing geometrically. Zero per-element heap allocations.",
    "pointersRefs": "Zero node pointers — pure vector storage and integer index formulas.",
    "diagram": "Max-Heap logical tree vs contiguous vector storage (after push 10..50):\n\n          [50]              idx:   0    1    2    3    4\n         /    \\                  +----+----+----+----+----+\n      [40]    [20]               | 50 | 40 | 20 | 10 | 30 |\n      /  \\                       +----+----+----+----+----+\n   [10]  [30]                    root  L    R   LL   LR\n\n  parent(i) = (i - 1) / 2    left(i) = 2*i + 1    right(i) = 2*i + 2\n  Heap rule: heap[parent(i)] >= heap[i]  (NOT sorted left-to-right!)"
  },
  "crud": {
    "create": {
      "summary": "Append to the end of the vector and bubble up (`siftUp`) until the heap invariant holds.",
      "details": [
        "`push(val)` is `O(log n)` worst-case (and `O(1)` average in random inputs!)",
        "Bulk construction via Floyd's bottom-up `siftDown` constructor runs in `O(n)`"
      ]
    },
    "read": {
      "summary": "`top()` reads the highest-priority element in `O(1)`. Searching for an arbitrary value is `O(n)` because a heap is not sorted.",
      "details": [
        "`top()` returns `heap[0]` in `O(1)`",
        "`search(target)` must linearly scan `heap[0..n-1]` (`O(n)`)"
      ]
    },
    "update": {
      "summary": "Updating a priority at a **known heap index** is `O(log n)` (`siftUp` if increased, `siftDown` if decreased). In `std::priority_queue` (which hides indices), updating requires rebuilding (`O(n log n)`) or **lazy deletion**.",
      "details": [
        "`updateAt(idx, newVal)` compares `newVal` vs `oldVal` and calls `siftUp` or `siftDown` (`O(log n)`)",
        "`updateValue(oldVal, newVal)` pays `O(n)` search + `O(log n)` re-heapify in our custom class",
        "In competitive programming / Dijkstra, prefer **lazy deletion**: push the new `(dist, node)` pair and skip stale popped entries"
      ]
    },
    "deleteOp": {
      "summary": "Native delete is `pop()` at index `0` (`O(log n)`). Deleting an arbitrary value replaces it with `heap.back()` and restores the heap property.",
      "details": [
        "`pop()` moves `heap.back()` into `heap[0]`, shrinks, and calls `siftDown(0)` (`O(log n)`)",
        "`deleteValue(target)` scans (`O(n)`), swaps with `heap.back()`, pops back, then calls BOTH `siftUp(i)` and `siftDown(i)` because the replacement could go either direction (`O(log n)`)",
        "In `std::priority_queue`, rebuilding costs `O(n log n)`; a **lazy-delete** hash map/second heap achieves amortized `O(log n)`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty MaxPriorityQueue",
        "state": "heap = [] (empty)"
      },
      {
        "step": "2",
        "operation": "push(10, 20, 30, 40, 50)",
        "state": "heap=[50, 40, 20, 10, 30], pop order: 50 > 40 > 30 > 20 > 10"
      },
      {
        "step": "3",
        "operation": "top() & search(30)",
        "state": "top() = 50, search(30) = heap index 4"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "heap=[50, 40, 20, 10, 35], pop order: 50 > 40 > 35 > 20 > 10"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "heap=[50, 40, 35, 10], pop order: 50 > 40 > 35 > 10"
      },
      {
        "step": "6",
        "operation": "pop()",
        "state": "popped 50 -> heap=[40, 10, 35], top=40, size=3"
      }
    ],
    "specialCases": {
      "summary": "A Priority Queue optimizes **extremum access** (`top`/`pop`), NOT arbitrary search, update, or deletion. Recognizing when to switch to `std::set` or use **lazy deletion** is a top interview skill.",
      "limitations": [
        {
          "title": "No Arbitrary Access, Search, or Indexing",
          "explanation": "Elements inside a heap are only partially ordered; `heap[k]` does NOT give the k-th largest element (except `k = 0`).",
          "workaround": "Linear scan (`O(n)`) for search, or use an order-statistic tree / `std::set` if sorted lookups are needed.",
          "complexity": "O(n)"
        },
        {
          "title": "No Decrease-Key / Arbitrary Delete in std::priority_queue",
          "explanation": "`std::priority_queue` exposes no handles, indices, or iterators to interior nodes.",
          "workaround": "Use **lazy deletion** (push updated entry and ignore stale entries on `pop()`), maintain a parallel index map in a custom heap, or use `std::set` (`O(log n)` erase + insert).",
          "complexity": "O(log n) amortized / O(n log n) naive rebuild"
        },
        {
          "title": "Comparator Direction Confusion in C++ STL",
          "explanation": "`std::priority_queue` comparator returns `true` when the FIRST argument has **LOWER** priority (opposite of intuitive min-heap expectations!).",
          "workaround": "Remember: `std::less` (default) -> max-heap; `std::greater` -> min-heap. In custom structs, `return a.cost > b.cost;` makes a min-heap.",
          "complexity": "O(1)"
        },
        {
          "title": "Unstable Tie-Breaking",
          "explanation": "Elements with equal priority do NOT necessarily leave in FIFO insertion order.",
          "workaround": "Store `(priority, seq_id, value)` where `seq_id` increments monotonically to break ties deterministically.",
          "complexity": "O(1) extra field"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <stdexcept>\n#include <utility>\n\nclass MaxPriorityQueue {\nprivate:\n    std::vector<int> heap; // 0-indexed binary max-heap\n\n    static std::size_t parent(std::size_t i) { return (i - 1) / 2; }\n    static std::size_t left(std::size_t i)   { return 2 * i + 1; }\n    static std::size_t right(std::size_t i)  { return 2 * i + 2; }\n\n    void siftUp(std::size_t i) {\n        while (i > 0 && heap[parent(i)] < heap[i]) {\n            std::swap(heap[parent(i)], heap[i]);\n            i = parent(i);\n        }\n    }\n\n    void siftDown(std::size_t i) {\n        std::size_t n = heap.size();\n        while (true) {\n            std::size_t l = left(i);\n            std::size_t r = right(i);\n            std::size_t largest = i;\n\n            if (l < n && heap[l] > heap[largest]) largest = l;\n            if (r < n && heap[r] > heap[largest]) largest = r;\n            if (largest == i) break;\n\n            std::swap(heap[i], heap[largest]);\n            i = largest;\n        }\n    }\n\npublic:\n    MaxPriorityQueue() = default;\n\n    // Floyd's O(n) bottom-up heapify constructor\n    explicit MaxPriorityQueue(const std::vector<int>& items) : heap(items) {\n        if (heap.size() > 1) {\n            for (std::size_t i = heap.size() / 2; i-- > 0; ) {\n                siftDown(i);\n            }\n        }\n    }\n\n    bool empty() const { return heap.empty(); }\n    std::size_t size() const { return heap.size(); }\n\n    // CREATE: Insert and bubble up - O(log n)\n    void push(int val) {\n        heap.push_back(val);\n        siftUp(heap.size() - 1);\n    }\n\n    // READ: Peek highest-priority element (max) - O(1)\n    int top() const {\n        if (heap.empty()) {\n            throw std::underflow_error(\"top(): priority queue is empty\");\n        }\n        return heap[0];\n    }\n\n    // DELETE: Remove and return highest-priority element - O(log n)\n    int pop() {\n        if (heap.empty()) {\n            throw std::underflow_error(\"pop(): priority queue is empty\");\n        }\n        int maxVal = heap[0];\n        heap[0] = heap.back();\n        heap.pop_back();\n        if (!heap.empty()) {\n            siftDown(0);\n        }\n        return maxVal;\n    }\n\n    // --- Auxiliary CRUD helpers (NOT native O(1) heap ops) ---\n\n    // READ: Linear scan because a heap is NOT fully sorted - O(n)\n    int search(int target) const {\n        for (std::size_t i = 0; i < heap.size(); ++i) {\n            if (heap[i] == target) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    // UPDATE: Change priority at known heap index - O(log n)\n    void updateAt(std::size_t idx, int newVal) {\n        if (idx >= heap.size()) {\n            throw std::out_of_range(\"updateAt(): index out of range\");\n        }\n        int oldVal = heap[idx];\n        heap[idx] = newVal;\n        if (newVal > oldVal) {\n            siftUp(idx);\n        } else if (newVal < oldVal) {\n            siftDown(idx);\n        }\n    }\n\n    // UPDATE: Change first matching value (O(n) search + O(log n) re-heapify)\n    bool updateValue(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        updateAt(static_cast<std::size_t>(idx), newVal);\n        return true;\n    }\n\n    // DELETE: Remove arbitrary value (O(n) search + O(log n) swap & re-heapify)\n    bool deleteValue(int target) {\n        int idx = search(target);\n        if (idx == -1) return false;\n        std::size_t i = static_cast<std::size_t>(idx);\n        std::size_t last = heap.size() - 1;\n        if (i == last) {\n            heap.pop_back();\n            return true;\n        }\n        heap[i] = heap[last];\n        heap.pop_back();\n        // Replacement element could violate either parent or child invariant\n        siftUp(i);\n        siftDown(i);\n        return true;\n    }\n\n    void displayHeapArray() const {\n        if (heap.empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        std::cout << \"[heap array] \";\n        for (std::size_t i = 0; i < heap.size(); ++i) {\n            std::cout << heap[i];\n            if (i + 1 < heap.size()) std::cout << \", \";\n        }\n        std::cout << \" (top=\" << heap[0] << \", size=\" << heap.size() << \")\\n\";\n    }\n\n    void displayPriorityOrder() const {\n        MaxPriorityQueue copy(*this);\n        std::cout << \"[pop order] \";\n        while (!copy.empty()) {\n            std::cout << copy.pop();\n            if (!copy.empty()) std::cout << \" > \";\n        }\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    MaxPriorityQueue pq;\n\n    std::cout << \"Initial: \";\n    pq.displayHeapArray();\n\n    // CREATE: push 10..50\n    for (int x : {10, 20, 30, 40, 50}) {\n        pq.push(x);\n    }\n    std::cout << \"After push(10..50): \";\n    pq.displayHeapArray();\n    pq.displayPriorityOrder();\n\n    // READ\n    std::cout << \"top() -> \" << pq.top() << \"\\n\";\n    std::cout << \"search(30) -> heap index \" << pq.search(30) << \"\\n\";\n\n    // UPDATE (priority change: 30 -> 35)\n    pq.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    pq.displayHeapArray();\n    pq.displayPriorityOrder();\n\n    // DELETE arbitrary element (20)\n    pq.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    pq.displayHeapArray();\n    pq.displayPriorityOrder();\n\n    // Native O(log n) pop highest priority\n    int highest = pq.pop();\n    std::cout << \"pop() -> \" << highest << \", remaining: \";\n    pq.displayHeapArray();\n\n    // Floyd's O(n) build-heap demo\n    std::vector<int> raw = {3, 1, 6, 5, 2, 4};\n    MaxPriorityQueue built(raw);\n    std::cout << \"Floyd O(n) build from {3,1,6,5,2,4}: \";\n    built.displayPriorityOrder();\n\n    // Underflow check\n    MaxPriorityQueue emptyPq;\n    try {\n        emptyPq.pop();\n    } catch (const std::underflow_error& e) {\n        std::cout << \"Caught underflow: \" << e.what() << \"\\n\";\n    }\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nAfter push(10..50): [heap array] 50, 40, 20, 10, 30 (top=50, size=5)\n[pop order] 50 > 40 > 30 > 20 > 10\ntop() -> 50\nsearch(30) -> heap index 4\nAfter updateValue(30, 35): [heap array] 50, 40, 20, 10, 35 (top=50, size=5)\n[pop order] 50 > 40 > 35 > 20 > 10\nAfter deleteValue(20): [heap array] 50, 40, 35, 10 (top=50, size=4)\n[pop order] 50 > 40 > 35 > 10\npop() -> 50, remaining: [heap array] 40, 10, 35 (top=40, size=3)\nFloyd O(n) build from {3,1,6,5,2,4}: [pop order] 6 > 5 > 4 > 3 > 2 > 1\nCaught underflow: pop(): priority queue is empty",
    "codeSections": [
      {
        "title": "0-Indexed Binary Max-Heap",
        "explanation": "Stores tree nodes implicitly in `std::vector<int>` using `(i-1)/2`, `2*i+1`, and `2*i+2` — zero pointer overhead."
      },
      {
        "title": "siftUp & siftDown",
        "explanation": "Restore the heap invariant in at most `floor(log2(n))` swaps after insertion, extraction, update, or deletion."
      },
      {
        "title": "Floyd's O(n) Heapify Constructor",
        "explanation": "Starts at `heap.size() / 2 - 1` and sifts downward to `0` (safe unsigned reverse loop `i-- > 0`), building a valid heap in linear time."
      },
      {
        "title": "Honest deleteValue & updateAt",
        "explanation": "`deleteValue` calls BOTH `siftUp(i)` and `siftDown(i)` because the replacement element moved from `heap.back()` can be either larger than its new parent or smaller than its new children."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<T>",
    "stlNote": "Defined in `<queue>`, `std::priority_queue<T, Container, Compare>` defaults to `std::vector<T>` and `std::less<T>` (a **max-heap**). Pass `std::greater<T>` for a min-heap, or a custom comparator functor for structs.",
    "stlCode": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\n#include <string>\n\nstruct Task {\n    std::string name;\n    int priority;\n};\n\nstruct CompareTask {\n    // Returns true when `a` has LOWER priority than `b` (max-priority at top)\n    bool operator()(const Task& a, const Task& b) const {\n        return a.priority < b.priority;\n    }\n};\n\nvoid printMaxPQ(std::priority_queue<int> pq) {\n    std::cout << \"[pop order] \";\n    while (!pq.empty()) {\n        std::cout << pq.top();\n        pq.pop();\n        if (!pq.empty()) std::cout << \" > \";\n    }\n    std::cout << \"\\n\";\n}\n\nbool updatePQValue(std::priority_queue<int>& pq, int oldVal, int newVal) {\n    std::priority_queue<int> rebuilt;\n    bool updated = false;\n    while (!pq.empty()) {\n        int val = pq.top();\n        pq.pop();\n        if (val == oldVal && !updated) {\n            rebuilt.push(newVal);\n            updated = true;\n        } else {\n            rebuilt.push(val);\n        }\n    }\n    pq.swap(rebuilt);\n    return updated;\n}\n\nbool deletePQValue(std::priority_queue<int>& pq, int target) {\n    std::priority_queue<int> rebuilt;\n    bool removed = false;\n    while (!pq.empty()) {\n        int val = pq.top();\n        pq.pop();\n        if (val == target && !removed) {\n            removed = true;\n        } else {\n            rebuilt.push(val);\n        }\n    }\n    pq.swap(rebuilt);\n    return removed;\n}\n\nint main() {\n    // Default: Max-Heap (largest element at top)\n    std::priority_queue<int> maxPQ;\n    for (int x : {10, 20, 30, 40, 50}) {\n        maxPQ.push(x);\n    }\n    std::cout << \"Max-PQ top() -> \" << maxPQ.top() << \"\\n\";\n    std::cout << \"Initial \";\n    printMaxPQ(maxPQ);\n\n    // UPDATE (via rebuild — O(n log n) with std::priority_queue)\n    updatePQValue(maxPQ, 30, 35);\n    std::cout << \"After update(30 -> 35) \";\n    printMaxPQ(maxPQ);\n\n    // DELETE arbitrary item (via rebuild)\n    deletePQValue(maxPQ, 20);\n    std::cout << \"After delete(20) \";\n    printMaxPQ(maxPQ);\n\n    maxPQ.pop();\n    std::cout << \"After pop() \";\n    printMaxPQ(maxPQ);\n\n    // Min-Heap using std::greater<int>\n    std::priority_queue<int, std::vector<int>, std::greater<int>> minPQ;\n    for (int x : {30, 10, 50, 20, 40}) minPQ.push(x);\n    std::cout << \"Min-PQ pop order: \";\n    while (!minPQ.empty()) {\n        std::cout << minPQ.top() << (minPQ.size() > 1 ? \" < \" : \"\\n\");\n        minPQ.pop();\n    }\n\n    // Custom struct comparator\n    std::priority_queue<Task, std::vector<Task>, CompareTask> tasks;\n    tasks.push({\"email\", 2});\n    tasks.push({\"alert\", 10});\n    tasks.push({\"backup\", 1});\n    std::cout << \"Highest-priority task: \" << tasks.top().name\n              << \" (p=\" << tasks.top().priority << \")\\n\";\n\n    return 0;\n}\n",
    "stlOutput": "Max-PQ top() -> 50\nInitial [pop order] 50 > 40 > 30 > 20 > 10\nAfter update(30 -> 35) [pop order] 50 > 40 > 35 > 20 > 10\nAfter delete(20) [pop order] 50 > 40 > 35 > 10\nAfter pop() [pop order] 40 > 35 > 10\nMin-PQ pop order: 10 < 20 < 30 < 40 < 50\nHighest-priority task: alert (p=10)",
    "stlHighlights": [
      {
        "aspect": "Default = Max-Heap",
        "detail": "`std::priority_queue<int>` pops the **largest** value first. Use `std::priority_queue<int, std::vector<int>, std::greater<int>>` for a min-heap."
      },
      {
        "aspect": "Custom Struct Comparator",
        "detail": "Remember the inverted semantics: `comp(a, b)` returns `true` if `a` should sit **below** `b` in the heap."
      },
      {
        "aspect": "No Iterators / No `erase`",
        "detail": "Rebuilding costs `O(n log n)`. Use **lazy deletion** (stale-entry skipping) or `std::multiset` when updates/deletes are frequent."
      },
      {
        "aspect": "O(n) Range Construction",
        "detail": "`std::priority_queue<int> pq(vec.begin(), vec.end());` calls `std::make_heap` in `O(n)` linear time!"
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Empty init is `O(1)`; Floyd's bottom-up build from `n` items is `O(n)` (vs `O(n log n)` repeated pushes)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(log n)",
        "space": "O(1)*",
        "why": "`push` bubbles up at most tree height `log n` (`O(1)` average for random keys)."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Heap is not sorted; arbitrary search requires linear scan over vector."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`top()` is `O(1)`. Accessing an arbitrary k-th priority item requires scanning or popping `k` times (`O(k log n)`)."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`O(log n)` if heap index is known; `O(n)` search + `O(log n)` sift otherwise (`O(n log n)` rebuild in STL)."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`pop()` is `O(log n)`; arbitrary delete by value pays `O(n)` search + `O(log n)` restore (`O(n log n)` rebuild in STL)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n log n)",
        "space": "O(1)",
        "why": "Raw heap-array scan is `O(n)`; emitting in sorted priority order pops all `n` items (`O(n log n)`)."
      }
    ],
    "note": "`O(1)*` marks amortized/expected bounds. A binary heap is the standard textbook priority queue, while **d-ary heaps** and **Fibonacci heaps** trade higher constants for faster `decrease-key` in specialized graph algorithms."
  },
  "practicalUses": {
    "realWorld": [
      "OS thread/process priority scheduling and real-time event loops",
      "Hospital emergency-room triage and customer-support ticket escalation",
      "Network packet QoS routing and bandwidth shaping",
      "Discrete-event simulation engines (process next earliest timestamp)"
    ],
    "programming": [
      "Merging `k` sorted files or log streams (external merge sort)",
      "Finding Top-K trending items or metrics in streaming analytics",
      "Data compression (building Huffman coding trees)"
    ],
    "competitive": [
      "Dijkstra's shortest path (`O((V + E) log V)` with lazy deletion)",
      "Prim's Minimum Spanning Tree",
      "Running Median using two heaps (max-heap lower half + min-heap upper half)",
      "Greedy scheduling with deadlines and profits"
    ],
    "interviews": [
      "Kth Largest Element in an Array / Stream (min-heap of size K)",
      "Merge K Sorted Lists",
      "Find Median from Data Stream",
      "Explain lazy deletion vs indexed heap for Dijkstra"
    ],
    "algorithms": [
      "Dijkstra's Algorithm & A* Pathfinding",
      "Prim's MST Algorithm",
      "Huffman Coding",
      "Heap Sort"
    ],
    "problems": [
      "LeetCode 215 — Kth Largest Element in an Array",
      "LeetCode 23 — Merge k Sorted Lists",
      "LeetCode 295 — Find Median from Data Stream",
      "LeetCode 743 — Network Delay Time (Dijkstra)"
    ]
  }
});
