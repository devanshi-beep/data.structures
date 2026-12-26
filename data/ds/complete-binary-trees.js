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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <vector>\n\nclass CompleteBinaryTree {\nprivate:\n    int* data;\n    std::size_t sz;\n    std::size_t cap;\n\n    void grow() {\n        std::size_t newCap = (cap == 0) ? 4 : cap * 2;\n        int* next = new int[newCap];\n        for (std::size_t i = 0; i < sz; ++i) {\n            next[i] = data[i];\n        }\n        delete[] data;\n        data = next;\n        cap = newCap;\n    }\n\n    static std::size_t parentIdx(std::size_t i) { return (i - 1) / 2; }\n    static std::size_t leftIdx(std::size_t i) { return 2 * i + 1; }\n    static std::size_t rightIdx(std::size_t i) { return 2 * i + 2; }\n\n    void inorderHelper(std::size_t i, std::vector<int>& out) const {\n        if (i >= sz) return;\n        inorderHelper(leftIdx(i), out);\n        out.push_back(data[i]);\n        inorderHelper(rightIdx(i), out);\n    }\n\npublic:\n    CompleteBinaryTree() : data(nullptr), sz(0), cap(0) {}\n    CompleteBinaryTree(const CompleteBinaryTree&) = delete;\n    CompleteBinaryTree& operator=(const CompleteBinaryTree&) = delete;\n    ~CompleteBinaryTree() { delete[] data; }\n\n    std::size_t size() const { return sz; }\n    bool empty() const { return sz == 0; }\n\n    void clear() {\n        sz = 0;\n    }\n\n    void create(const std::vector<int>& values) {\n        clear();\n        for (std::size_t i = 0; i < values.size(); ++i) {\n            insert(values[i]);\n        }\n    }\n\n    // Appending at index sz automatically fills the next left-to-right level slot!\n    void insert(int val) {\n        if (sz == cap) grow();\n        data[sz++] = val;\n    }\n\n    int search(int target) const {\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (data[i] == target) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    int getAt(std::size_t idx) const {\n        if (idx >= sz) throw std::out_of_range(\"Index out of range\");\n        return data[idx];\n    }\n\n    // Update by value (first match)\n    bool update(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        data[idx] = newVal;\n        return true;\n    }\n\n    // Deleting replaces target with the LAST element and shrinks size by 1\n    // -> completeness is strictly preserved in O(1) after locating the node!\n    bool deleteElement(int key) {\n        int idx = search(key);\n        if (idx == -1) return false;\n        data[idx] = data[sz - 1];\n        --sz;\n        return true;\n    }\n\n    // Verifies every node index < sz has no gaps (guaranteed by array representation)\n    bool isComplete() const {\n        for (std::size_t i = 0; i < sz; ++i) {\n            std::size_t r = rightIdx(i);\n            std::size_t l = leftIdx(i);\n            if (r < sz && l >= sz) return false;\n        }\n        return true;\n    }\n\n    void displayRelations(std::size_t idx) const {\n        if (idx >= sz) return;\n        std::cout << \"  Node[\" << idx << \"]=\" << data[idx];\n        if (idx > 0) std::cout << \", parent=\" << data[parentIdx(idx)];\n        else std::cout << \", parent=NONE (root)\";\n        if (leftIdx(idx) < sz) std::cout << \", left=\" << data[leftIdx(idx)];\n        if (rightIdx(idx) < sz) std::cout << \", right=\" << data[rightIdx(idx)];\n        std::cout << \"\\n\";\n    }\n\n    void display(const char* label) const {\n        std::vector<int> in;\n        inorderHelper(0, in);\n        std::cout << label << \"\\n  Array (level-order): [\";\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << data[i];\n        }\n        std::cout << \"]\\n  Inorder            : [\";\n        for (std::size_t i = 0; i < in.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << in[i];\n        }\n        std::cout << \"]\\n  Size=\" << sz << \", Complete? \" << (isComplete() ? \"Yes\" : \"No\") << \"\\n\";\n    }\n};\n\nint main() {\n    CompleteBinaryTree cbt;\n    cbt.create({10, 20, 30, 40, 50});\n    cbt.display(\"After create {10, 20, 30, 40, 50}:\");\n    cbt.displayRelations(0);\n    cbt.displayRelations(1);\n    cbt.displayRelations(4);\n\n    std::cout << \"\\nSearch 30 -> index \" << cbt.search(30) << \"\\n\";\n\n    std::cout << \"\\nUpdate 30 -> 35:\\n\";\n    cbt.update(30, 35);\n    cbt.display(\"After update 30 -> 35:\");\n\n    std::cout << \"\\nDelete 20 (swapped with last element 50):\\n\";\n    cbt.deleteElement(20);\n    cbt.display(\"Final Complete Binary Tree:\");\n    return 0;\n}\n",
    "scratchOutput": "After create {10, 20, 30, 40, 50}:\n  Array (level-order): [10, 20, 30, 40, 50]\n  Inorder            : [40, 20, 50, 10, 30]\n  Size=5, Complete? Yes\n  Node[0]=10, parent=NONE (root), left=20, right=30\n  Node[1]=20, parent=10, left=40, right=50\n  Node[4]=50, parent=20\n\nSearch 30 -> index 2\n\nUpdate 30 -> 35:\nAfter update 30 -> 35:\n  Array (level-order): [10, 20, 35, 40, 50]\n  Inorder            : [40, 20, 50, 10, 35]\n  Size=5, Complete? Yes\n\nDelete 20 (swapped with last element 50):\nFinal Complete Binary Tree:\n  Array (level-order): [10, 50, 35, 40]\n  Inorder            : [40, 50, 10, 35]\n  Size=4, Complete? Yes",
    "codeSections": [
      {
        "title": "Dynamic Array Storage & Index Math",
        "explanation": "Stores nodes in `int* data` with `sz`/`cap` and `grow()` doubling, plus `parentIdx`, `leftIdx`, and `rightIdx` helper functions replacing child pointers."
      },
      {
        "title": "O(1) Amortized Insert",
        "explanation": "Appends directly at `data[sz++]`, which mathematically corresponds to the first open level-order position."
      },
      {
        "title": "Swap-with-Last Deletion",
        "explanation": "Locates the target, copies `data[sz - 1]` over it, and decrements `sz` so no gap can ever appear in the array."
      },
      {
        "title": "Completeness Verifier & Relations",
        "explanation": "Verifies no node has a valid right child without a valid left child, and prints exact parent/left/right relationships from indices."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::priority_queue<T> / std::make_heap",
    "stlNote": "The C++17 STL builds its binary heap directly on top of a contiguous `std::vector` using the exact same complete binary tree index math (`std::make_heap`, `std::push_heap`, `std::pop_heap`, `std::priority_queue`).",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nint main() {\n    // std::priority_queue uses std::vector + complete binary tree index math\n    std::vector<int> arr = {10, 20, 30, 40, 50};\n    std::make_heap(arr.begin(), arr.end());\n    std::cout << \"Heapified complete tree array: \";\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        std::cout << arr[i] << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Insert 60 while preserving completeness + heap order\n    arr.push_back(60);\n    std::push_heap(arr.begin(), arr.end());\n    std::cout << \"After push_heap(60), root = \" << arr.front() << \"\\n\";\n\n    // Delete root (swaps with last element, shrinks, sifts down)\n    std::pop_heap(arr.begin(), arr.end());\n    arr.pop_back();\n    std::cout << \"After pop_heap(), new root = \" << arr.front() << \"\\n\";\n\n    // Standard wrapper: std::priority_queue\n    std::priority_queue<int> pq(arr.begin(), arr.end());\n    std::cout << \"Priority queue pop order: \";\n    while (!pq.empty()) {\n        std::cout << pq.top() << \" \";\n        pq.pop();\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Heapified complete tree array: 50 40 30 10 20 \nAfter push_heap(60), root = 60\nAfter pop_heap(), new root = 50\nPriority queue pop order: 50 40 30 20 10",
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
