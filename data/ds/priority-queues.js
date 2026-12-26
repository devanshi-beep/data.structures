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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAX = 20;\nint arr[MAX];\nint n = 0;\n\nvoid push(int x) {\n    if (n == MAX) {\n        cout << \"Priority Queue is Full!\" << endl;\n        return;\n    }\n    arr[n] = x;\n    int i = n;\n    n++;\n    while (i > 0 && arr[(i - 1) / 2] < arr[i]) {\n        swap(arr[i], arr[(i - 1) / 2]);\n        i = (i - 1) / 2;\n    }\n}\n\nvoid pop() {\n    if (n == 0) {\n        cout << \"Priority Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Popped: \" << arr[0] << endl;\n    arr[0] = arr[n - 1];\n    n--;\n    int i = 0;\n    while (true) {\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n        int largest = i;\n        if (left < n && arr[left] > arr[largest]) largest = left;\n        if (right < n && arr[right] > arr[largest]) largest = right;\n        if (largest == i) break;\n        swap(arr[i], arr[largest]);\n        i = largest;\n    }\n}\n\nvoid peek() {\n    if (n == 0) {\n        cout << \"Priority Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Max element: \" << arr[0] << endl;\n}\n\nvoid display() {\n    if (n == 0) {\n        cout << \"Priority Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Heap array: \";\n    for (int i = 0; i < n; i++)\n        cout << arr[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    push(30);\n    push(10);\n    push(50);\n    push(20);\n    push(40);\n    display();\n    peek();\n    pop();\n    pop();\n    pop();\n    pop();\n    pop();\n    pop();\n    return 0;\n}",
    "scratchOutput": "Heap array: 50 40 30 10 20 \nMax element: 50\nPopped: 50\nPopped: 40\nPopped: 30\nPopped: 20\nPopped: 10\nPriority Queue is Empty!",
    "codeSections": [
      {
        "title": "0-Indexed Max-Heap Array",
        "explanation": "Stores the binary max-heap in `int arr[MAX]` with size `n`. Parent is `(i - 1) / 2`, left child is `2 * i + 1`, and right child is `2 * i + 2`."
      },
      {
        "title": "push() & Sift-Up",
        "explanation": "Places the new value at `arr[n]` and swaps upward with its parent while it is larger, restoring the max-heap property in `O(log n)`."
      },
      {
        "title": "pop() & Sift-Down",
        "explanation": "Outputs `arr[0]`, moves the last element `arr[n - 1]` to index `0`, and swaps downward with the larger child until heap order is restored."
      },
      {
        "title": "peek() & display()",
        "explanation": "`peek()` reads `arr[0]` in `O(1)` and `display()` prints the underlying heap array."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<T>",
    "stlNote": "Defined in `<queue>`, `std::priority_queue<T, Container, Compare>` defaults to `std::vector<T>` and `std::less<T>` (a **max-heap**). Pass `std::greater<T>` for a min-heap, or a custom comparator functor for structs.",
    "stlCode": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\nusing namespace std;\n\nint main() {\n    priority_queue<int> maxPQ;\n    int vals[] = {30, 10, 50, 20, 40};\n    for (int x : vals) maxPQ.push(x);\n\n    cout << \"Max-Heap order: \";\n    while (!maxPQ.empty()) {\n        cout << maxPQ.top() << \" \";\n        maxPQ.pop();\n    }\n    cout << endl;\n\n    priority_queue<int, vector<int>, greater<int>> minPQ;\n    for (int x : vals) minPQ.push(x);\n\n    cout << \"Min-Heap order: \";\n    while (!minPQ.empty()) {\n        cout << minPQ.top() << \" \";\n        minPQ.pop();\n    }\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Max-Heap order: 50 40 30 20 10 \nMin-Heap order: 10 20 30 40 50 ",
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
    ],
    "codeGuide": {
      "problem": "Implement a Max Priority Queue using a 0-indexed array-based binary max-heap with push, pop, peek, and display.",
      "approach": [
        "Store heap elements in `arr[MAX]` with current count `n = 0`.",
        "On `push(x)`, append `x` at the end and bubble it up while it is greater than its parent `(i - 1) / 2`.",
        "On `pop()`, remove the root `arr[0]`, move `arr[n - 1]` to the root, and sift it down toward the larger child.",
        "Check `n == MAX` on push and `n == 0` on pop/peek."
      ],
      "explanation": [
        {
          "line": "while (i > 0 && arr[(i - 1) / 2] < arr[i])",
          "note": "Bubbles the newly inserted element up until its parent is greater or equal."
        },
        {
          "line": "arr[0] = arr[n - 1]; n--;",
          "note": "Replaces the removed max root with the last heap leaf."
        },
        {
          "line": "int left = 2 * i + 1; int right = 2 * i + 2;",
          "note": "Child index formulas for a 0-indexed binary heap."
        },
        {
          "line": "if (largest == i) break;",
          "note": "Stops sifting down as soon as the node is already >= both children."
        }
      ],
      "dryRun": [
        {
          "step": "Push 30, 10, 50, 20, 40",
          "detail": "`50` bubbles to root (`arr[0]`); `40` bubbles to `arr[1]`. Heap array is `[50, 40, 30, 10, 20]`."
        },
        {
          "step": "peek()",
          "detail": "Reads `arr[0]` -> `50`."
        },
        {
          "step": "Pop 5 times",
          "detail": "Extracts elements in sorted descending priority: `50, 40, 30, 20, 10`."
        },
        {
          "step": "6th pop",
          "detail": "`n == 0`, so prints `Priority Queue is Empty!`."
        }
      ],
      "timeComplexity": "push & pop: O(log n), peek: O(1), display: O(n), Space: O(MAX)"
    },
    "stlGuide": {
      "problem": "Use C++ STL `std::priority_queue` for both a default max-heap and a min-heap.",
      "approach": [
        "Include `<queue>`, `<vector>`, and `<functional>`.",
        "Use `priority_queue<int>` for a max-heap (largest value on `top()`).",
        "Pass `vector<int>` and `greater<int>` as template arguments to create a min-heap."
      ],
      "explanation": [
        {
          "line": "priority_queue<int> maxPQ;",
          "note": "Default STL priority queue is a max-heap."
        },
        {
          "line": "priority_queue<int, vector<int>, greater<int>> minPQ;",
          "note": "Reverses comparison so the smallest value sits at `top()`."
        },
        {
          "line": "cout << maxPQ.top() << \" \"; maxPQ.pop();",
          "note": "Reads the highest-priority element before removing it."
        }
      ],
      "dryRun": [
        {
          "step": "Push 30, 10, 50, 20, 40 into maxPQ",
          "detail": "Draining prints `50 40 30 20 10`."
        },
        {
          "step": "Push 30, 10, 50, 20, 40 into minPQ",
          "detail": "Draining prints `10 20 30 40 50`."
        }
      ],
      "timeComplexity": "push & pop: O(log n), top, size, empty: O(1)"
    }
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
