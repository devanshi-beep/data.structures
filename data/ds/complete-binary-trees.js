window.DSA_REGISTER_DS({
  "id": "complete-binary-trees",
  "num": 27,
  "category": "C",
  "title": "Complete Binary Trees",
  "shortDesc": "Binary tree where every level is completely filled except possibly the last, which is filled strictly from left to right — enabling zero-pointer array storage.",
  "parentRelationship": "Shape-constrained variant of `Binary Trees` (#22). Forms the exact structural backbone of `Heaps` (#31), `Min Heaps` (#32), and `Max Heaps` (#33).",
  "tags": [
    "Array-Backed",
    "Zero Pointers",
    "Index Math",
    "Heap Backbone",
    "Height log n"
  ],
  "intro": {
    "what": "A **Complete Binary Tree** is a binary tree in which every level except possibly the bottom level is completely filled, and all nodes on the bottom level sit **as far left as possible** with no gaps.",
    "purpose": "Achieve guaranteed minimal height `floor(log2(n))` while allowing the entire tree to be packed contiguously inside a flat dynamic array with **zero child pointers**.",
    "whyDeveloped": "Pointer-based trees waste memory on `left`/`right` pointers and suffer cache misses. Complete binary trees eliminate pointers entirely via simple integer arithmetic.",
    "problemSolved": "Maps hierarchical tree navigation directly to cache-friendly contiguous memory, powering binary heaps, priority queues, and heap sort.",
    "whereUsed": [
      "Binary Heaps (`std::priority_queue`, `std::make_heap`)",
      "Heap Sort (in-place `O(n log n)` sorting with `O(1)` extra space)",
      "Iterative Segment Trees and compact tournament trees",
      "Streaming schedulers and Dijkstra/Prim priority queues"
    ],
    "whenToUse": [
      "You need guaranteed `O(log n)` height with zero pointer overhead",
      "Building heaps or compact level-order binary trees",
      "Cache locality and minimal memory footprint matter"
    ],
    "whenToAvoid": [
      "You need sorted inorder search (`BST` property) — maintaining both completeness and BST order on arbitrary mutations costs `O(n)`",
      "Your tree shape is sparse or skewed — an array representation would waste exponential space"
    ]
  },
  "internalWorking": {
    "overview": "Because no gaps exist before the last node, storing nodes in level-order inside a 0-indexed array defines a bijection between array indices and tree positions. For node `i`: **`parent = (i - 1) / 2`**, **`left = 2*i + 1`**, **`right = 2*i + 2`**.",
    "memoryLayout": "Single contiguous heap-allocated array (`int* data`). Zero `left`/`right`/`parent` pointer bytes — a 1M-node `int` complete tree uses ~4 MB instead of ~24–32 MB for a pointer-based tree!",
    "organization": "Elements fill indices `0, 1, ..., sz - 1` contiguously. Any element appended at index `sz` automatically occupies the next valid left-to-right level-order slot.",
    "accessMechanism": "Tree links are computed in `O(1)` bit-shift/arithmetic instructions (`2*i + 1`, `2*i + 2`, `(i - 1) / 2`). Direct index access `getAt(i)` is `O(1)`; value search without heap ordering is `O(n)`.",
    "properties": [
      "Height is always strictly minimal: **`h = floor(log2(n))`**",
      "Every valid node count `n >= 0` produces a UNIQUE complete binary tree shape",
      "Nodes at indices `floor(n/2)` through `n - 1` are all **leaves**",
      "Zero pointer overhead and superior CPU cache locality",
      "All `Perfect` trees are complete, but a complete tree need not be full (at most **1** node can have a single left child)"
    ],
    "allocation": "Contiguous dynamic buffer doubling capacity (`grow()`) on overflow for `O(1)` amortized appends. Destructor frees the array via `delete[] data`.",
    "pointersRefs": "No per-node pointers at all — only integer indices! Parent/child relationships are implicit mathematical formulas.",
    "diagram": "Logical Tree:            Contiguous Array (0-indexed):\n         [10] (0)        idx:   0    1    2    3    4\n        /    \\           val: [10 | 20 | 30 | 40 | 50]\n     [20](1) [30](2)\n     /  \\                parent(i) = (i - 1) / 2\n  [40](3) [50](4)        left(i)   = 2*i + 1\n                         right(i)  = 2*i + 2"
  },
  "crud": {
    "create": {
      "summary": "Append elements sequentially to the end of the array — index `sz` is automatically the next valid level-order position.",
      "details": [
        "Grows underlying array by 2× when `sz == cap` (`O(1)` amortized insert)",
        "Never creates gaps, so completeness holds by mathematical construction",
        "Bulk `create(values)` fills level-order in `O(n)` time"
      ]
    },
    "read": {
      "summary": "Access by index in `O(1)` or search by value via linear array scan in `O(n)`.",
      "details": [
        "`parentIdx`, `leftIdx`, and `rightIdx` resolve relatives in `O(1)`",
        "Linear scan over a contiguous array is far faster in practice than pointer-chasing BFS due to CPU prefetching"
      ]
    },
    "update": {
      "summary": "Update by value (scan + overwrite) or by known index (`data[idx] = newVal`) in `O(1)`.",
      "details": [
        "Tree shape and completeness are untouched by payload updates"
      ]
    },
    "deleteOp": {
      "summary": "Overwrite the target slot with the **last array element (`data[sz - 1]`)** and decrement `sz`.",
      "details": [
        "If the target is the last element, `data[sz-1] = data[sz-1]; --sz;` safely trims it",
        "No shifting of subsequent elements is needed — strictly preserves completeness in `O(1)` after finding the index",
        "Wait: when building a heap, deleting a node also triggers sift-up/sift-down after swapping with the last element"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "CompleteBinaryTree cbt;",
        "state": "data=[], sz=0 (empty, Complete = Yes)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 10, 20, 30, 40, 50",
        "state": "arr=[10, 20, 30, 40, 50], sz=5; left(1)=40, right(1)=50"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(30)",
        "state": "Found at index 2 (parent=arr[0]=10)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "arr=[10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20) [swap last 50]",
        "state": "arr=[10, 50, 35, 40], sz=4 (Complete = Yes)"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "Inorder: [40, 50, 10, 35]; zero gaps, height = 2"
      }
    ],
    "specialCases": {
      "summary": "Array-backed complete trees eliminate pointer bugs, but callers must check index bounds and integer overflow.",
      "limitations": [
        {
          "title": "Arbitrary Deletion Breaks Original Relative Order",
          "explanation": "Swapping the deleted slot with the last element moves a leaf into the middle of the tree.",
          "workaround": "Acceptable for unordered complete trees and heaps (with heapify fix); if insertion order must remain exact, shift elements in `O(n)`.",
          "complexity": "O(1) swap vs O(n) shift"
        },
        {
          "title": "Searching Is Still O(n)",
          "explanation": "Completeness guarantees small height, not key ordering.",
          "workaround": "Pair with heap property for `O(1)` min/max, or use a balanced BST for `O(log n)` arbitrary search.",
          "complexity": "O(n)"
        },
        {
          "title": "Sparse Trees Cannot Use Array Layout",
          "explanation": "If a right-skewed tree of height 30 used `2*i+2` indexing, it would demand ~2^31 slots for just 31 nodes.",
          "workaround": "Use the array layout strictly for complete (or nearly complete) trees.",
          "complexity": "O(2^h) wasted"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nint arr[100];\nint n = 0;\n\nvoid insert(int val) {\n    if (n >= 100) return;\n    arr[n++] = val;\n}\n\nint search(int key) {\n    for (int i = 0; i < n; i++) {\n        if (arr[i] == key) return i;\n    }\n    return -1;\n}\n\nbool update(int oldVal, int newVal) {\n    int idx = search(oldVal);\n    if (idx == -1) return false;\n    arr[idx] = newVal;\n    return true;\n}\n\nbool deleteNode(int key) {\n    int idx = search(key);\n    if (idx == -1) return false;\n    arr[idx] = arr[n - 1]; // replace with last element\n    n--;\n    return true;\n}\n\nvoid levelOrder() {\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << \"\\n\";\n}\n\nvoid inorder(int i) {\n    if (i >= n) return;\n    inorder(2 * i + 1);\n    cout << arr[i] << \" \";\n    inorder(2 * i + 2);\n}\n\nbool isComplete() {\n    for (int i = 0; i < n; i++) {\n        if (2 * i + 2 < n && 2 * i + 1 >= n) return false;\n    }\n    return true;\n}\n\nvoid printRelations(int i) {\n    if (i < 0 || i >= n) return;\n    cout << \"Node[\" << i << \"]=\" << arr[i];\n    if (i == 0) cout << \", parent=NONE\";\n    else cout << \", parent=\" << arr[(i - 1) / 2];\n    if (2 * i + 1 < n) cout << \", left=\" << arr[2 * i + 1];\n    if (2 * i + 2 < n) cout << \", right=\" << arr[2 * i + 2];\n    cout << \"\\n\";\n}\n\nint main() {\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++) insert(vals[i]);\n\n    cout << \"Level-order: \"; levelOrder();\n    cout << \"Inorder    : \"; inorder(0); cout << \"\\n\";\n    cout << \"Size=\" << n << \", Complete? \" << (isComplete() ? \"Yes\" : \"No\") << \"\\n\";\n    printRelations(0);\n    printRelations(1);\n    printRelations(4);\n\n    cout << \"Search 30 -> index \" << search(30) << \"\\n\";\n\n    update(30, 35);\n    cout << \"After update 30 -> 35: \"; levelOrder();\n\n    deleteNode(20);\n    cout << \"After delete 20      : \"; levelOrder();\n    cout << \"Inorder              : \"; inorder(0); cout << \"\\n\";\n    cout << \"Size=\" << n << \", Complete? \" << (isComplete() ? \"Yes\" : \"No\") << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "Level-order: 10 20 30 40 50 \nInorder    : 40 20 50 10 30 \nSize=5, Complete? Yes\nNode[0]=10, parent=NONE, left=20, right=30\nNode[1]=20, parent=10, left=40, right=50\nNode[4]=50, parent=20\nSearch 30 -> index 2\nAfter update 30 -> 35: 10 20 35 40 50 \nAfter delete 20      : 10 50 35 40 \nInorder              : 40 50 10 35 \nSize=4, Complete? Yes",
    "codeSections": [
      {
        "title": "Array Representation",
        "explanation": "Stores nodes contiguously in `int arr[100]` with size `n`, eliminating left/right pointers completely."
      },
      {
        "title": "O(1) Insert & Last-Swap Delete",
        "explanation": "`insert()` appends at index `n`. `deleteNode()` overwrites the deleted slot with `arr[n - 1]` and decrements `n` so no gap is left."
      },
      {
        "title": "Search, Update & Traversals",
        "explanation": "Array order is already level-order; `inorder(i)` recurses to `2*i+1` (left) and `2*i+2` (right)."
      },
      {
        "title": "Index Relations & Verifier",
        "explanation": "Computes parent `(i - 1) / 2`, left child `2*i + 1`, and right child `2*i + 2` directly from array indices."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<T> / std::make_heap",
    "stlNote": "The C++17 STL builds its binary heap directly on top of a contiguous `std::vector` using the exact same complete binary tree index math (`std::make_heap`, `std::push_heap`, `std::pop_heap`, `std::priority_queue`).",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> arr = {10, 20, 30, 40, 50};\n    make_heap(arr.begin(), arr.end());\n    cout << \"Heap array: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    // Insert 60 into the complete tree heap\n    arr.push_back(60);\n    push_heap(arr.begin(), arr.end());\n    cout << \"After push_heap(60), root = \" << arr.front() << \"\\n\";\n\n    // Delete root\n    pop_heap(arr.begin(), arr.end());\n    arr.pop_back();\n    cout << \"After pop_heap(), new root = \" << arr.front() << \"\\n\";\n\n    // Ready-made wrapper: priority_queue\n    priority_queue<int> pq(arr.begin(), arr.end());\n    cout << \"Pop order: \";\n    while (!pq.empty()) {\n        cout << pq.top() << \" \";\n        pq.pop();\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Heap array: 50 40 30 10 20 \nAfter push_heap(60), root = 60\nAfter pop_heap(), new root = 50\nPop order: 50 40 30 20 10 ",
    "stlHighlights": [
      {
        "aspect": "Underlying Layout",
        "detail": "`std::priority_queue` wraps a `std::vector` (by default) treated as a 0-indexed complete binary tree."
      },
      {
        "aspect": "Zero Pointer Overhead",
        "detail": "No node allocations; cache-friendly contiguous array with `2*i+1` / `2*i+2` navigation."
      },
      {
        "aspect": "Ordering Added",
        "detail": "Adds the heap property (parent >= children for max-heap) so `top()` is `O(1)` and `push`/`pop` are `O(log n)`."
      }
    ],
    "codeGuide": {
      "problem": "Implement a Complete Binary Tree using a simple fixed array (`int arr[100]`) with insert, search, update, delete, traversals, and index relations.",
      "approach": [
        "Because a complete binary tree fills every level left-to-right with zero gaps, store nodes in a flat 0-indexed array.",
        "Map parent/child links using math: left = `2*i + 1`, right = `2*i + 2`, parent = `(i - 1) / 2`.",
        "Append at the end on insert and replace deleted elements with the last element to keep the array gap-free."
      ],
      "explanation": [
        {
          "line": "arr[n++] = val;",
          "note": "Appending at index `n` always places the node in the next level-order slot in O(1)."
        },
        {
          "line": "arr[idx] = arr[n - 1]; n--;",
          "note": "Moves the last node into the removed slot so completeness is preserved."
        },
        {
          "line": "inorder(2 * i + 1); cout << arr[i] << \" \"; inorder(2 * i + 2);",
          "note": "Traverses the implicit tree without any pointer fields."
        },
        {
          "line": "arr[(i - 1) / 2]",
          "note": "Integer division gives the exact parent index for any node `i > 0`."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30, 40, 50",
          "detail": "`arr` = [10, 20, 30, 40, 50], `n` = 5. Root 10 has left=20 (idx 1), right=30 (idx 2)."
        },
        {
          "step": "printRelations(1)",
          "detail": "Index 1 (20) has parent=10, left=40, right=50."
        },
        {
          "step": "update(30, 35)",
          "detail": "Finds 30 at index 2 and sets `arr[2] = 35`."
        },
        {
          "step": "deleteNode(20)",
          "detail": "Replaces `arr[1]` (20) with last element `arr[4]` (50), decrements `n` to 4 -> [10, 50, 35, 40]."
        }
      ],
      "timeComplexity": "Insert: O(1) | Search / Update / Delete (by value): O(n) | Space: O(n) contiguous array."
    },
    "stlGuide": {
      "problem": "Use C++ STL heap utilities that store a complete binary tree inside a contiguous `std::vector`.",
      "approach": [
        "Use `make_heap`, `push_heap`, and `pop_heap` to manipulate a `vector<int>` as a 0-indexed complete binary tree (max-heap).",
        "Wrap it in `priority_queue<int>` for the simplest push/top/pop interface."
      ],
      "explanation": [
        {
          "line": "make_heap(arr.begin(), arr.end());",
          "note": "Rearranges the vector so it obeys max-heap order on top of the complete tree layout."
        },
        {
          "line": "arr.push_back(60); push_heap(arr.begin(), arr.end());",
          "note": "Adds 60 at the end and sifts it up to keep the heap valid."
        },
        {
          "line": "pop_heap(arr.begin(), arr.end()); arr.pop_back();",
          "note": "Swaps the root with the last element, restores heap order, then shrinks the vector."
        },
        {
          "line": "priority_queue<int> pq(arr.begin(), arr.end());",
          "note": "Standard container adaptor using the exact same array-backed complete tree."
        }
      ],
      "dryRun": [
        {
          "step": "make_heap({10,20,30,40,50})",
          "detail": "Rearranges array to 50 40 30 10 20 (root is max 50)."
        },
        {
          "step": "push_heap(60) & pop_heap()",
          "detail": "60 becomes root, then popping 60 restores root to 50."
        },
        {
          "step": "Drain priority_queue",
          "detail": "Pops elements in descending order: 50 40 30 20 10."
        }
      ],
      "timeComplexity": "make_heap: O(n) | push_heap / pop_heap: O(log n) | top: O(1)."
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
        "why": "Sequential appends with 2× doubling take `O(n)` total amortized time."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "*Amortized `O(1)` append at `data[sz++]`; `O(n)` only on rare capacity doubling."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan over contiguous array (no key ordering)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct array index `data[idx]` plus `O(1)` parent/child math."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`O(1)` if index is known; `O(n)` if searching by value first."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`O(1)` swap-with-last once index is known (`O(n)` to search by value)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1) / O(log n)",
        "why": "Level-order is a plain `O(1)`-space array loop! DFS uses `O(log n)` recursion stack."
      }
    ],
    "note": "Level-order traversal of an array-backed complete binary tree requires **zero queue and `O(1)` extra space** — it's literally a `for` loop from `0` to `sz - 1`."
  },
  "practicalUses": {
    "realWorld": [
      "Binary heaps & priority queues",
      "OS task schedulers",
      "Disk/memory-efficient embedded tree storage"
    ],
    "programming": [
      "Heap Sort (`O(1)` extra space)",
      "Complete Binary Tree Inserter designs",
      "Compact array-based segment trees"
    ],
    "competitive": [
      "Counting nodes in a complete binary tree in `O((log n)²)`",
      "Heap construction (`O(n)` bottom-up)"
    ],
    "interviews": [
      "Check completeness with BFS (no node after first `nullptr`)",
      "Count nodes in complete tree faster than `O(n)`",
      "Explain why heaps use arrays instead of pointers"
    ],
    "algorithms": [
      "Floyd's `O(n)` build-heap",
      "Heap Sort",
      "Left/right spine depth counting"
    ],
    "problems": [
      "Count Complete Tree Nodes (LC 222)",
      "Check Completeness of a Binary Tree (LC 958)",
      "Complete Binary Tree Inserter (LC 919)"
    ]
  }
});
