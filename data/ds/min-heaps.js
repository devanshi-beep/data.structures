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
    "scratchCode": "#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nint heap[100];\nint n = 0;\n\nvoid heapifyUp(int i) {\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[i] < heap[parent]) {\n            swap(heap[i], heap[parent]);\n            i = parent;\n        } else break;\n    }\n}\n\nvoid heapifyDown(int i) {\n    while (true) {\n        int smallest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n        if (left < n && heap[left] < heap[smallest]) smallest = left;\n        if (right < n && heap[right] < heap[smallest]) smallest = right;\n        if (smallest == i) break;\n        swap(heap[i], heap[smallest]);\n        i = smallest;\n    }\n}\n\nvoid insertVal(int val) {\n    heap[n] = val;\n    heapifyUp(n);\n    n++;\n}\n\nint extractMin() {\n    if (n == 0) return -1;\n    int minVal = heap[0];\n    heap[0] = heap[n - 1];\n    n--;\n    heapifyDown(0);\n    return minVal;\n}\n\nvoid updateVal(int i, int newVal) {\n    if (i < 0 || i >= n) return;\n    heap[i] = newVal;\n    heapifyUp(i);\n    heapifyDown(i);\n}\n\nvoid deleteVal(int i) {\n    if (i < 0 || i >= n) return;\n    heap[i] = heap[n - 1];\n    n--;\n    if (i < n) { heapifyUp(i); heapifyDown(i); }\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) cout << heap[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    int vals[] = {50, 30, 40, 10, 20};\n    for (int i = 0; i < 5; i++) insertVal(vals[i]);\n    cout << \"Min-Heap: \"; display();\n    cout << \"Extracted min: \" << extractMin() << endl;\n    cout << \"After extract: \"; display();\n    updateVal(2, 5);\n    cout << \"After update idx 2 -> 5: \"; display();\n    deleteVal(1);\n    cout << \"After delete idx 1: \"; display();\n    return 0;\n}\n",
    "scratchOutput": "Min-Heap: 10 20 40 50 30 \nExtracted min: 10\nAfter extract: 20 30 40 50 \nAfter update idx 2 -> 5: 5 30 20 50 \nAfter delete idx 1: 5 50 20 \n",
    "codeSections": [
      {
        "title": "Array Storage",
        "explanation": "Uses a plain global array `heap[100]` and size `n` where the smallest value always stays at `heap[0]`."
      },
      {
        "title": "heapifyUp & heapifyDown",
        "explanation": "Swaps with the parent when smaller (`heapifyUp`) or with the smaller child (`heapifyDown`) to keep the min-heap rule."
      },
      {
        "title": "Insert & Extract Min",
        "explanation": "`insertVal()` places the new element at the end and sifts up; `extractMin()` removes `heap[0]` and sifts down."
      },
      {
        "title": "Update & Delete",
        "explanation": "`updateVal()` and `deleteVal()` overwrite index `i` and call both heapify helpers to repair the heap."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<int, std::vector<int>, std::greater<int>>",
    "stlNote": "The standard C++17 way to construct a Min-Heap is `std::priority_queue` with `std::vector<int>` as the container and `std::greater<int>` as the comparator (note: `std::greater` puts the *smallest* element on top).",
    "stlCode": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\nusing namespace std;\n\nint main() {\n    priority_queue<int, vector<int>, greater<int>> pq;\n    pq.push(50);\n    pq.push(30);\n    pq.push(40);\n    pq.push(10);\n    pq.push(20);\n\n    cout << \"Min top: \" << pq.top() << endl;\n    cout << \"Sorted order: \";\n    while (!pq.empty()) {\n        cout << pq.top() << \" \";\n        pq.pop();\n    }\n    cout << endl;\n    return 0;\n}\n",
    "stlOutput": "Min top: 10\nSorted order: 10 20 30 40 50 \n",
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
    ],
    "codeGuide": {
      "problem": "Build an array-backed Min-Heap so the smallest element is always at the root, supporting insert, extract min, update, delete, and display.",
      "approach": [
        "Keep elements in `heap[100]` with count `n`.",
        "On `insertVal(val)`, put `val` at `heap[n]`, call `heapifyUp(n)`, and increment `n`.",
        "On `extractMin()`, save `heap[0]`, move `heap[n-1]` to `heap[0]`, decrement `n`, and call `heapifyDown(0)`.",
        "On `updateVal(i, newVal)` or `deleteVal(i)`, adjust index `i` and run both `heapifyUp(i)` and `heapifyDown(i)`."
      ],
      "explanation": [
        {
          "line": "if (heap[i] < heap[parent])",
          "note": "Min-Heap rule: every child must be greater than or equal to its parent."
        },
        {
          "line": "int smallest = i;",
          "note": "Compares node `i` against its left and right children to find the smallest of the three."
        },
        {
          "line": "heap[0] = heap[n - 1]; n--;",
          "note": "Removes the root by moving the last leaf to the top so the tree stays complete."
        },
        {
          "line": "heapifyUp(i); heapifyDown(i);",
          "note": "Handles both cases: a smaller new value moves up, while a larger one moves down."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 50,30,40,10,20",
          "detail": "`10` bubbles to index `0`: `10 20 40 50 30`."
        },
        {
          "step": "extractMin()",
          "detail": "Returns `10`, replaces with `30`, sifts down -> `20 30 40 50`."
        },
        {
          "step": "updateVal(2, 5)",
          "detail": "`40` becomes `5` and bubbles above `20` -> `5 30 20 50`."
        },
        {
          "step": "deleteVal(1)",
          "detail": "`30` replaced by last value `50`, stays valid -> `5 50 20`."
        }
      ],
      "timeComplexity": "`insertVal`, `extractMin`, `updateVal`, and `deleteVal` run in **O(log n)** time. Accessing the minimum `heap[0]` is **O(1)**, and `display` is **O(n)**."
    },
    "stlGuide": {
      "problem": "Use C++ STL's `priority_queue` configured as a Min-Heap to push numbers and pop them out in ascending order.",
      "approach": [
        "Include `<queue>`, `<vector>`, and `<functional>`.",
        "Declare `priority_queue<int, vector<int>, greater<int>> pq;`.",
        "Insert elements with `pq.push()` and inspect the minimum using `pq.top()`.",
        "Loop while `!pq.empty()` to print and pop elements from smallest to largest."
      ],
      "explanation": [
        {
          "line": "priority_queue<int, vector<int>, greater<int>> pq;",
          "note": "By default `priority_queue` is a Max-Heap; adding `greater<int>` flips it into a Min-Heap."
        },
        {
          "line": "pq.top()",
          "note": "Returns the smallest element in `O(1)` time without removing it."
        },
        {
          "line": "pq.pop()",
          "note": "Removes the smallest element and restores the heap in `O(log n)` time."
        }
      ],
      "dryRun": [
        {
          "step": "Push 50,30,40,10,20",
          "detail": "Min-Heap keeps `10` at the top."
        },
        {
          "step": "pq.top()",
          "detail": "Prints `10`."
        },
        {
          "step": "Pop loop",
          "detail": "Prints `10 20 30 40 50` in ascending order until empty."
        }
      ],
      "timeComplexity": "`push` and `pop` take **O(log n)** time; `top` takes **O(1)** time. Draining all `n` elements takes **O(n log n)**."
    }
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
