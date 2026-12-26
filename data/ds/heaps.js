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
    "scratchCode": "#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nint heap[100];\nint n = 0;\nbool isMinHeap = false;\n\nbool better(int a, int b) {\n    return isMinHeap ? (a < b) : (a > b);\n}\n\nvoid heapifyUp(int idx) {\n    while (idx > 0) {\n        int parent = (idx - 1) / 2;\n        if (better(heap[idx], heap[parent])) {\n            swap(heap[idx], heap[parent]);\n            idx = parent;\n        } else {\n            break;\n        }\n    }\n}\n\nvoid heapifyDown(int idx) {\n    while (true) {\n        int best = idx;\n        int left = 2 * idx + 1;\n        int right = 2 * idx + 2;\n        if (left < n && better(heap[left], heap[best])) best = left;\n        if (right < n && better(heap[right], heap[best])) best = right;\n        if (best == idx) break;\n        swap(heap[idx], heap[best]);\n        idx = best;\n    }\n}\n\nvoid insertVal(int val) {\n    heap[n] = val;\n    heapifyUp(n);\n    n++;\n}\n\nint extractTop() {\n    if (n == 0) return -1;\n    int topVal = heap[0];\n    heap[0] = heap[n - 1];\n    n--;\n    heapifyDown(0);\n    return topVal;\n}\n\nvoid updateVal(int idx, int newVal) {\n    if (idx < 0 || idx >= n) return;\n    heap[idx] = newVal;\n    heapifyUp(idx);\n    heapifyDown(idx);\n}\n\nvoid deleteVal(int idx) {\n    if (idx < 0 || idx >= n) return;\n    heap[idx] = heap[n - 1];\n    n--;\n    if (idx < n) {\n        heapifyUp(idx);\n        heapifyDown(idx);\n    }\n}\n\nvoid display(string label) {\n    cout << label << \": \";\n    for (int i = 0; i < n; i++) cout << heap[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    int vals[] = {20, 50, 15, 30, 40};\n\n    // Max-Heap mode\n    isMinHeap = false;\n    n = 0;\n    for (int i = 0; i < 5; i++) insertVal(vals[i]);\n    display(\"Max-Heap\");\n    updateVal(2, 60);\n    display(\"After update idx 2 -> 60\");\n    deleteVal(1);\n    display(\"After delete idx 1\");\n    cout << \"Extracted max: \" << extractTop() << endl;\n    display(\"After extractMax\");\n\n    // Min-Heap mode\n    isMinHeap = true;\n    n = 0;\n    for (int i = 0; i < 5; i++) insertVal(vals[i]);\n    display(\"Min-Heap\");\n    cout << \"Extracted min: \" << extractTop() << endl;\n    display(\"After extractMin\");\n    return 0;\n}\n",
    "scratchOutput": "Max-Heap: 50 40 15 20 30 \nAfter update idx 2 -> 60: 60 40 50 20 30 \nAfter delete idx 1: 60 30 50 20 \nExtracted max: 60\nAfter extractMax: 50 30 20 \nMin-Heap: 15 30 20 50 40 \nExtracted min: 15\nAfter extractMin: 20 30 40 50 \n",
    "codeSections": [
      {
        "title": "Mode Switch Helper",
        "explanation": "`better(a, b)` compares with `<` in Min-Heap mode and `>` in Max-Heap mode so one implementation powers both heaps."
      },
      {
        "title": "heapifyUp & heapifyDown",
        "explanation": "Array index formulas `(idx - 1) / 2`, `2 * idx + 1`, and `2 * idx + 2` restore the heap rule in `O(log n)` time."
      },
      {
        "title": "Insert & Extract Top",
        "explanation": "`insertVal()` appends at the end and sifts up; `extractTop()` swaps in the last element and sifts down."
      },
      {
        "title": "Update & Delete by Index",
        "explanation": "Replacing a value or deleting an index calls both `heapifyUp` and `heapifyDown` to restore order automatically."
      }
    ],
    "stlApplicable": true,
    "stlName": "<algorithm> make_heap / push_heap / pop_heap",
    "stlNote": "While `std::priority_queue` is the high-level adapter, `<algorithm>` provides raw heap operations directly on any random-access container like `std::vector`—giving you full visibility and custom comparator support.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <functional>\nusing namespace std;\n\nvoid printVec(string label, vector<int> v) {\n    cout << label << \": \";\n    for (int i = 0; i < (int)v.size(); i++) cout << v[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    vector<int> v = {10, 20, 30, 40, 50};\n\n    // Max-heap by default\n    make_heap(v.begin(), v.end());\n    printVec(\"Max-heap\", v);\n\n    v.push_back(60);\n    push_heap(v.begin(), v.end());\n    printVec(\"After push 60\", v);\n\n    pop_heap(v.begin(), v.end());\n    int mx = v.back();\n    v.pop_back();\n    cout << \"Popped max: \" << mx << endl;\n    printVec(\"After pop\", v);\n\n    // Min-heap using greater<int>()\n    make_heap(v.begin(), v.end(), greater<int>());\n    printVec(\"Min-heap\", v);\n    cout << \"Min top: \" << v.front() << endl;\n    return 0;\n}\n",
    "stlOutput": "Max-heap: 50 40 30 10 20 \nAfter push 60: 60 40 50 10 20 30 \nPopped max: 60\nAfter pop: 50 40 30 10 20 \nMin-heap: 10 20 30 40 50 \nMin top: 10\n",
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
    ],
    "codeGuide": {
      "problem": "Implement a binary heap using a simple array that can work as either a Max-Heap or a Min-Heap, supporting insert, extract, update, delete, and display.",
      "approach": [
        "Store elements in `heap[100]` with current size `n` and flag `isMinHeap`.",
        "Use `better(a, b)` to decide whether child `a` has higher priority than parent `b`.",
        "Write `heapifyUp(idx)` (for inserts/increases) and `heapifyDown(idx)` (for deletes/extracts).",
        "Implement `insertVal`, `extractTop`, `updateVal`, `deleteVal`, and `display`."
      ],
      "explanation": [
        {
          "line": "return isMinHeap ? (a < b) : (a > b);",
          "note": "Single condition switches the whole program between Min-Heap and Max-Heap."
        },
        {
          "line": "int parent = (idx - 1) / 2;",
          "note": "Finds the parent index of any node in a 0-indexed binary heap."
        },
        {
          "line": "int left = 2 * idx + 1; int right = 2 * idx + 2;",
          "note": "Finds the left and right child indices without using pointers."
        },
        {
          "line": "heapifyUp(idx); heapifyDown(idx);",
          "note": "After an update or delete, only one of these two actually moves the element."
        }
      ],
      "dryRun": [
        {
          "step": "Max-Heap insert 20,50,15,30,40",
          "detail": "Array becomes `50 40 15 20 30` (`50` at root)."
        },
        {
          "step": "updateVal(2, 60)",
          "detail": "`15` becomes `60` and sifts up past `50` -> `60 40 50 20 30`."
        },
        {
          "step": "deleteVal(1)",
          "detail": "Replaces `40` with last value `30`, sifts -> `60 30 50 20`."
        },
        {
          "step": "extractTop() (Max)",
          "detail": "Returns `60`; array becomes `50 30 20`."
        },
        {
          "step": "Min-Heap insert & extract",
          "detail": "Builds `15 30 20 50 40`, then extracts `15` -> `20 30 40 50`."
        }
      ],
      "timeComplexity": "`insertVal`, `extractTop`, `updateVal`, and `deleteVal` all take **O(log n)** time. Reading the top element is **O(1)**, and `display` takes **O(n)**."
    },
    "stlGuide": {
      "problem": "Build and manipulate both a Max-Heap and a Min-Heap directly inside a `vector<int>` using `<algorithm>` heap functions.",
      "approach": [
        "Call `make_heap(v.begin(), v.end())` to turn a vector into a Max-Heap.",
        "To insert: `push_back(val)` then `push_heap()`.",
        "To extract top: `pop_heap()`, read `v.back()`, then `pop_back()`.",
        "Pass `greater<int>()` to `make_heap()` to switch to Min-Heap mode."
      ],
      "explanation": [
        {
          "line": "make_heap(v.begin(), v.end());",
          "note": "Rearranges the vector in place into a Max-Heap in `O(n)` time."
        },
        {
          "line": "v.push_back(60); push_heap(v.begin(), v.end());",
          "note": "`push_heap` sifts the newly appended last element up into the heap."
        },
        {
          "line": "pop_heap(v.begin(), v.end());",
          "note": "Moves the max element to `v.back()` and restores the heap on the rest."
        },
        {
          "line": "greater<int>()",
          "note": "Reverses comparison so the smallest element sits at `v.front()`."
        }
      ],
      "dryRun": [
        {
          "step": "make_heap",
          "detail": "`{10,20,30,40,50}` rearranges to `50 40 30 10 20`."
        },
        {
          "step": "push 60",
          "detail": "Appends `60` and sifts up -> `60 40 50 10 20 30`."
        },
        {
          "step": "pop max",
          "detail": "Moves `60` to back and removes it -> `50 40 30 10 20`."
        },
        {
          "step": "Min-heap mode",
          "detail": "`make_heap` with `greater<int>()` puts `10` at `v.front()`."
        }
      ],
      "timeComplexity": "`make_heap` runs in **O(n)** time. `push_heap` and `pop_heap` run in **O(log n)** time. Peeking `v.front()` is **O(1)**."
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
