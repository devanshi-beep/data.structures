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
    "scratchCode": "#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nint heap[100];\nint n = 0;\n\nvoid heapifyUp(int i) {\n    while (i > 0) {\n        int parent = (i - 1) / 2;\n        if (heap[i] > heap[parent]) {\n            swap(heap[i], heap[parent]);\n            i = parent;\n        } else break;\n    }\n}\n\nvoid heapifyDown(int i) {\n    while (true) {\n        int largest = i;\n        int left = 2 * i + 1;\n        int right = 2 * i + 2;\n        if (left < n && heap[left] > heap[largest]) largest = left;\n        if (right < n && heap[right] > heap[largest]) largest = right;\n        if (largest == i) break;\n        swap(heap[i], heap[largest]);\n        i = largest;\n    }\n}\n\nvoid insertVal(int val) {\n    heap[n] = val;\n    heapifyUp(n);\n    n++;\n}\n\nint extractMax() {\n    if (n == 0) return -1;\n    int maxVal = heap[0];\n    heap[0] = heap[n - 1];\n    n--;\n    heapifyDown(0);\n    return maxVal;\n}\n\nvoid updateVal(int i, int newVal) {\n    if (i < 0 || i >= n) return;\n    heap[i] = newVal;\n    heapifyUp(i);\n    heapifyDown(i);\n}\n\nvoid deleteVal(int i) {\n    if (i < 0 || i >= n) return;\n    heap[i] = heap[n - 1];\n    n--;\n    if (i < n) { heapifyUp(i); heapifyDown(i); }\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) cout << heap[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    int vals[] = {10, 30, 20, 50, 40};\n    for (int i = 0; i < 5; i++) insertVal(vals[i]);\n    cout << \"Max-Heap: \"; display();\n    cout << \"Extracted max: \" << extractMax() << endl;\n    cout << \"After extract: \"; display();\n    updateVal(2, 60);\n    cout << \"After update idx 2 -> 60: \"; display();\n    deleteVal(1);\n    cout << \"After delete idx 1: \"; display();\n    return 0;\n}\n",
    "scratchOutput": "Max-Heap: 50 40 20 10 30 \nExtracted max: 50\nAfter extract: 40 30 20 10 \nAfter update idx 2 -> 60: 60 30 40 10 \nAfter delete idx 1: 60 10 40 \n",
    "codeSections": [
      {
        "title": "Array Storage",
        "explanation": "Uses a simple array `heap[100]` and size `n` where the largest element always stays at `heap[0]`."
      },
      {
        "title": "heapifyUp & heapifyDown",
        "explanation": "Swaps upward when larger than parent (`heapifyUp`) or downward with the larger child (`heapifyDown`)."
      },
      {
        "title": "Insert & Extract Max",
        "explanation": "`insertVal()` appends and sifts up; `extractMax()` removes `heap[0]` and sifts the last element down."
      },
      {
        "title": "Update & Delete",
        "explanation": "`updateVal()` and `deleteVal()` modify index `i` and call both heapify helpers to restore the max-heap invariant."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<int>",
    "stlNote": "C++ `std::priority_queue<int>` is a Max-Heap out of the box, wrapping `std::vector<int>` and `std::less<int>` with `<algorithm>` heap helpers.",
    "stlCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nint main() {\n    priority_queue<int> pq;\n    pq.push(10);\n    pq.push(30);\n    pq.push(20);\n    pq.push(50);\n    pq.push(40);\n\n    cout << \"Max top: \" << pq.top() << endl;\n    cout << \"Descending order: \";\n    while (!pq.empty()) {\n        cout << pq.top() << \" \";\n        pq.pop();\n    }\n    cout << endl;\n    return 0;\n}\n",
    "stlOutput": "Max top: 50\nDescending order: 50 40 30 20 10 \n",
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
    ],
    "codeGuide": {
      "problem": "Build an array-backed Max-Heap so the largest element is always at the root, supporting insert, extract max, update, delete, and display.",
      "approach": [
        "Store elements in `heap[100]` with count `n`.",
        "On `insertVal(val)`, place `val` at `heap[n]`, call `heapifyUp(n)`, and increment `n`.",
        "On `extractMax()`, save `heap[0]`, move `heap[n-1]` to `heap[0]`, decrement `n`, and call `heapifyDown(0)`.",
        "On `updateVal(i, newVal)` or `deleteVal(i)`, adjust index `i` and run both `heapifyUp(i)` and `heapifyDown(i)`."
      ],
      "explanation": [
        {
          "line": "if (heap[i] > heap[parent])",
          "note": "Max-Heap rule: every parent must be greater than or equal to its children."
        },
        {
          "line": "int largest = i;",
          "note": "Finds the largest among node `i`, its left child, and its right child."
        },
        {
          "line": "heap[0] = heap[n - 1]; n--;",
          "note": "Replaces the extracted root with the last leaf so the tree stays complete."
        },
        {
          "line": "heapifyUp(i); heapifyDown(i);",
          "note": "Moves the updated element up if larger or down if smaller."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10,30,20,50,40",
          "detail": "`50` rises to index `0`: `50 40 20 10 30`."
        },
        {
          "step": "extractMax()",
          "detail": "Returns `50`, moves `30` to root, sifts down -> `40 30 20 10`."
        },
        {
          "step": "updateVal(2, 60)",
          "detail": "`20` becomes `60` and bubbles to root -> `60 30 40 10`."
        },
        {
          "step": "deleteVal(1)",
          "detail": "`30` replaced by `10`, stays valid -> `60 10 40`."
        }
      ],
      "timeComplexity": "`insertVal`, `extractMax`, `updateVal`, and `deleteVal` run in **O(log n)** time. Reading `heap[0]` is **O(1)**, and `display` is **O(n)**."
    },
    "stlGuide": {
      "problem": "Use C++ STL's default `priority_queue<int>` (a Max-Heap) to push numbers and pop them out in descending order.",
      "approach": [
        "Include `<queue>` and declare `priority_queue<int> pq;`.",
        "Insert numbers using `pq.push()`.",
        "Peek the maximum with `pq.top()`.",
        "Repeatedly print `pq.top()` and call `pq.pop()` until empty."
      ],
      "explanation": [
        {
          "line": "priority_queue<int> pq;",
          "note": "Max-Heap by default — no extra comparator needed."
        },
        {
          "line": "pq.top()",
          "note": "Returns the largest element in `O(1)` time."
        },
        {
          "line": "pq.pop()",
          "note": "Removes the largest element and restores heap order in `O(log n)` time."
        }
      ],
      "dryRun": [
        {
          "step": "Push 10,30,20,50,40",
          "detail": "Max-Heap keeps `50` at the top."
        },
        {
          "step": "pq.top()",
          "detail": "Prints `50`."
        },
        {
          "step": "Pop loop",
          "detail": "Prints `50 40 30 20 10` until empty."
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
