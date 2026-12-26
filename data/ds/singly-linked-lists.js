window.DSA_REGISTER_DS({
  "id": "singly-linked-lists",
  "num": 6,
  "category": "A",
  "title": "Singly Linked Lists",
  "shortDesc": "A chain of heap-allocated nodes where each node stores a value and a single pointer to the next node.",
  "parentRelationship": "Foundational pointer-based linear structure. Doubly Linked Lists (#7) add a `prev` pointer, Circular Singly Linked Lists (#8) link `tail->next` back to `head`, and Stacks (#10)/Queues (#11) and Hash Table chaining (#15) frequently use it internally.",
  "tags": [
    "Linear",
    "Non-Contiguous",
    "Pointer-Based",
    "O(1) Head Ops",
    "Dynamic"
  ],
  "intro": {
    "what": "A singly linked list stores elements inside individual heap-allocated **nodes**, each containing `{data, next}`. The list itself tracks a `head` pointer (and optionally a `tail` pointer and `size`), chaining nodes sequentially until `next == nullptr`.",
    "purpose": "To allow `O(1)` insertion and deletion at known positions (especially the head) without shifting elements or reallocating a contiguous buffer.",
    "whyDeveloped": "Arrays required contiguous memory and expensive `O(n)` shifts when inserting or removing near the front. Linked nodes eliminate contiguity and make structural edits purely pointer reassignments.",
    "problemSolved": "Supports unbounded dynamic growth without reallocation spikes, preserves pointer/reference validity to unaffected nodes forever, and handles `O(1)` front push/pop effortlessly.",
    "whereUsed": [
      "Separate-chaining collision buckets inside hash tables",
      "OS memory free-lists, process ready queues, and undo stacks",
      "Adjacency lists in classic C graph implementations",
      "Underlying basis for `std::forward_list` and lock-free stacks"
    ],
    "whenToUse": [
      "Frequent insertions/deletions at the **head** (or immediately after an already-held node pointer)",
      "Memory fragmentation prevents allocating a single large contiguous block",
      "References/pointers to existing elements must never invalidate on insert"
    ],
    "whenToAvoid": [
      "Random access by index (`list[i]`) is required — traversing takes `O(n)`",
      "High iteration speed matters — scattered heap nodes cause CPU cache misses",
      "You need `O(1)` backward traversal or `O(1)` tail deletion (use Doubly Linked List #7)"
    ]
  },
  "internalWorking": {
    "overview": "Each node is allocated separately with `new Node(value)`. The `head` points to the first node; each node's `next` points to its successor; the final node has `next == nullptr`. Maintaining a `tail` pointer makes tail insertion `O(1)`, though **tail deletion remains `O(n)`** because you must find the node *before* `tail`.",
    "memoryLayout": "Nodes are scattered arbitrarily across the heap. On 64-bit systems, a node holding an `int` (4 bytes) plus 4 bytes of struct alignment padding plus an 8-byte `Node* next` pointer consumes **16 bytes** (4x the payload size).",
    "organization": "Strict one-way sequential chain: `head -> n0 -> n1 -> ... -> tail -> nullptr`.",
    "accessMechanism": "No index arithmetic exists. Reaching index `k` requires starting at `head` and dereferencing `next` exactly `k` times (`O(k)` / `O(n)` worst case).",
    "properties": [
      "Non-contiguous: zero reallocation spikes when growing",
      "One-way traversal only (cannot move backward without restarting at `head`)",
      "Pointer stability: inserting/removing other nodes never invalidates pointers to remaining nodes",
      "High per-element memory overhead (extra pointer + allocator header + poor cache locality)"
    ],
    "allocation": "Allocates one `Node` per insertion via `new Node` and releases via `delete` on removal or in the destructor (`clear()`). Always save `curr->next` before deleting `curr` to avoid use-after-free.",
    "pointersRefs": "Edge cases cluster around `head == nullptr` (empty list), single-node lists (`head == tail`), updating `head` on front edits, and updating `tail` on back edits.",
    "diagram": "List Header: { head: 0xA1, tail: 0xF9, size: 5 }\n\n  [head]                                                      [tail]\n    |                                                           |\n    v                                                           v\n+----+------+   +----+------+   +----+------+   +----+------+   +----+---------+\n| 10 | 0xB4 |-->| 20 | 0xC8 |-->| 30 | 0xE2 |-->| 40 | 0xF9 |-->| 50 | nullptr |\n+----+------+   +----+------+   +----+------+   +----+------+   +----+---------+\n   @0xA1           @0xB4           @0xC8           @0xE2           @0xF9\n\nEach node = { data, next }. Deleting 20 rewires 10->next to 0xC8 and frees @0xB4."
  },
  "crud": {
    "create": {
      "summary": "Initialize `head = tail = nullptr` and `sz = 0` in `O(1)`.",
      "details": [
        "Deep copy constructor walks `other.head` and appends copied nodes so copies own disjoint heap memory."
      ]
    },
    "read": {
      "summary": "Traverse from `head` counting steps (`O(n)`) to read by index or match a target value.",
      "details": [
        "No random access (`O(n)` even for reading near the middle); only `head->data` (and `tail->data` if tracked) is `O(1)`."
      ]
    },
    "update": {
      "summary": "Traverse to the target index/value (`O(n)`) and overwrite `node->data` in place (`O(1)`).",
      "details": [
        "Updating data never alters `next` pointers or `head`/`tail`."
      ]
    },
    "deleteOp": {
      "summary": "Unlink the target node by setting `prev->next = curr->next`, update `head`/`tail` if needed, then `delete curr`.",
      "details": [
        "Deleting the head is `O(1)` (move `head = head->next`).",
        "Deleting a middle node or tail by value requires finding `prev` first (`O(n)`)."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "SinglyLinkedList lst",
        "state": "head=null, tail=null, size=0"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "insertTail(10..50)",
        "state": "10 -> 20 -> 30 -> 40 -> 50 -> null (size=5)"
      },
      {
        "step": "3. Read & search",
        "operation": "read(2), search(40)",
        "state": "node[2]=30, index(40)=3"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "10 -> 20 -> 35 -> 40 -> 50 -> null"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "rewire 10->35, free(20) -> 10 -> 35 -> 40 -> 50 -> null"
      },
      {
        "step": "6. Display final",
        "operation": "display()",
        "state": "10 -> 35 -> 40 -> 50 -> null (size=4)"
      }
    ],
    "specialCases": {
      "summary": "Singly linked lists eliminate shifting but introduce pointer-management bugs, one-way limits, and cache misses.",
      "limitations": [
        {
          "title": "No O(1) Random Access",
          "explanation": "Reaching index `i` requires walking `i` pointers sequentially from `head`.",
          "workaround": "Use an array/`std::vector` when indexed access or binary search is needed.",
          "complexity": "O(n)"
        },
        {
          "title": "O(n) Tail Deletion",
          "explanation": "Even with a `tail` pointer, removing the last node requires finding its predecessor, which has no back pointer.",
          "workaround": "Upgrade to a Doubly Linked List (#7) for `O(1)` tail deletion.",
          "complexity": "O(n)"
        },
        {
          "title": "Poor CPU Cache Locality",
          "explanation": "Each `new Node` may land on a different memory page, causing frequent cache misses during traversal.",
          "workaround": "Prefer `std::vector` unless pointer stability or `O(1)` head/middle splice dominates.",
          "complexity": "Hardware factor"
        },
        {
          "title": "Null-Dereference & Cycle Bugs",
          "explanation": "Forgetting to update `tail` on empty/single-node delete or accidentally pointing `tail->next` to an earlier node causes crashes or infinite loops.",
          "workaround": "Test empty, 1-node, head, middle, and tail cases explicitly; use Floyd's cycle check when validating external lists.",
          "complexity": "Correctness risk"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cstddef>\n#include <iostream>\n#include <stdexcept>\n\n// Singly Linked List maintaining head, tail (for O(1) append), and size.\nclass SinglyLinkedList {\nprivate:\n    struct Node {\n        int data;\n        Node* next;\n        explicit Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}\n    };\n\n    Node* head;\n    Node* tail;\n    std::size_t sz;\n\npublic:\n    SinglyLinkedList() : head(nullptr), tail(nullptr), sz(0) {}\n\n    SinglyLinkedList(const SinglyLinkedList& other)\n        : head(nullptr), tail(nullptr), sz(0) {\n        for (Node* curr = other.head; curr != nullptr; curr = curr->next) {\n            insertTail(curr->data);\n        }\n    }\n\n    SinglyLinkedList& operator=(const SinglyLinkedList& other) {\n        if (this == &other) {\n            return *this;\n        }\n        SinglyLinkedList temp(other);\n        std::swap(head, temp.head);\n        std::swap(tail, temp.tail);\n        std::swap(sz, temp.sz);\n        return *this;\n    }\n\n    ~SinglyLinkedList() {\n        clear();\n    }\n\n    void clear() {\n        Node* curr = head;\n        while (curr != nullptr) {\n            Node* nextNode = curr->next;\n            delete curr;\n            curr = nextNode;\n        }\n        head = nullptr;\n        tail = nullptr;\n        sz = 0;\n    }\n\n    // CREATE / replace with array contents\n    void create(const int* values, std::size_t count) {\n        clear();\n        for (std::size_t i = 0; i < count; ++i) {\n            insertTail(values[i]);\n        }\n    }\n\n    // INSERT at head (O(1))\n    void insertHead(int value) {\n        Node* node = new Node(value, head);\n        head = node;\n        if (tail == nullptr) {\n            tail = node;\n        }\n        ++sz;\n    }\n\n    // INSERT at tail (O(1) thanks to tail pointer)\n    void insertTail(int value) {\n        Node* node = new Node(value);\n        if (tail == nullptr) {\n            head = tail = node;\n        } else {\n            tail->next = node;\n            tail = node;\n        }\n        ++sz;\n    }\n\n    // INSERT at index [0..sz] (O(n))\n    void insertAt(std::size_t index, int value) {\n        if (index > sz) {\n            throw std::out_of_range(\"Insert index out of bounds\");\n        }\n        if (index == 0) {\n            insertHead(value);\n            return;\n        }\n        if (index == sz) {\n            insertTail(value);\n            return;\n        }\n        Node* prev = head;\n        for (std::size_t i = 0; i + 1 < index; ++i) {\n            prev = prev->next;\n        }\n        prev->next = new Node(value, prev->next);\n        ++sz;\n    }\n\n    // READ value at index (O(n))\n    int read(std::size_t index) const {\n        if (index >= sz) {\n            throw std::out_of_range(\"Read index out of bounds\");\n        }\n        Node* curr = head;\n        for (std::size_t i = 0; i < index; ++i) {\n            curr = curr->next;\n        }\n        return curr->data;\n    }\n\n    // SEARCH first occurrence returning index or -1 (O(n))\n    int search(int target) const {\n        Node* curr = head;\n        std::size_t idx = 0;\n        while (curr != nullptr) {\n            if (curr->data == target) {\n                return static_cast<int>(idx);\n            }\n            curr = curr->next;\n            ++idx;\n        }\n        return -1;\n    }\n\n    // UPDATE value at index (O(n))\n    void update(std::size_t index, int newValue) {\n        if (index >= sz) {\n            throw std::out_of_range(\"Update index out of bounds\");\n        }\n        Node* curr = head;\n        for (std::size_t i = 0; i < index; ++i) {\n            curr = curr->next;\n        }\n        curr->data = newValue;\n    }\n\n    // UPDATE first occurrence of oldValue\n    bool updateValue(int oldValue, int newValue) {\n        for (Node* curr = head; curr != nullptr; curr = curr->next) {\n            if (curr->data == oldValue) {\n                curr->data = newValue;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    // DELETE first occurrence of target\n    bool deleteElement(int target) {\n        Node* prev = nullptr;\n        Node* curr = head;\n        while (curr != nullptr && curr->data != target) {\n            prev = curr;\n            curr = curr->next;\n        }\n        if (curr == nullptr) {\n            return false;\n        }\n        if (prev == nullptr) {\n            head = curr->next;\n        } else {\n            prev->next = curr->next;\n        }\n        if (curr == tail) {\n            tail = prev;\n        }\n        delete curr;\n        --sz;\n        return true;\n    }\n\n    std::size_t size() const { return sz; }\n\n    void display(const char* label = \"SLL\") const {\n        std::cout << label << \": \";\n        for (Node* curr = head; curr != nullptr; curr = curr->next) {\n            std::cout << curr->data << \" -> \";\n        }\n        std::cout << \"null (size=\" << sz << \")\\n\";\n    }\n};\n\nint main() {\n    SinglyLinkedList list;\n    list.display(\"Initial\");\n\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        list.insertTail(v);\n    }\n    list.display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << list.read(2) << \"\\n\";\n    std::cout << \"Search 40: index \" << list.search(40) << \"\\n\";\n\n    list.updateValue(30, 35);\n    list.display(\"After Update 30->35\");\n\n    list.deleteElement(20);\n    list.display(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial: null (size=0)\nAfter Insert: 10 -> 20 -> 30 -> 40 -> 50 -> null (size=5)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35: 10 -> 20 -> 35 -> 40 -> 50 -> null (size=5)\nFinal: 10 -> 35 -> 40 -> 50 -> null (size=4)",
    "codeSections": [
      {
        "title": "Node & Copy-and-Swap Ownership",
        "explanation": "Each `Node` allocates `{data, next}`. Copy assignment uses copy-and-swap via a temporary deep copy for rock-solid exception safety."
      },
      {
        "title": "O(1) Head & Tail Insertion",
        "explanation": "Keeping a `tail` pointer avoids walking the whole list on append. Single-node edge cases keep `head` and `tail` synchronized."
      },
      {
        "title": "Sequential Read, Search & Update",
        "explanation": "Without pointer arithmetic, index lookup walks `next` pointers linearly in `O(n)`."
      },
      {
        "title": "Safe Unlink in deleteElement()",
        "explanation": "Handles empty list, head removal (`prev == nullptr`), middle bypass (`prev->next = curr->next`), and tail update (`curr == tail`) before freeing."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::forward_list<T>",
    "stlNote": "`std::forward_list<T>` (in `<forward_list>`) is C++'s zero-overhead singly linked list. To save memory, it stores **no `size()`** and **no `tail` pointer**, providing `before_begin()`, `insert_after()`, and `erase_after()` instead.",
    "stlCode": "#include <algorithm>\n#include <forward_list>\n#include <iostream>\n\nint main() {\n    std::forward_list<int> fl;\n\n    // Insert 10, 20, 30, 40, 50 at tail using insert_after\n    auto tail = fl.before_begin();\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        tail = fl.insert_after(tail, v);\n    }\n\n    auto display = [&](const char* label) {\n        std::cout << label << \": \";\n        for (int x : fl) {\n            std::cout << x << \" -> \";\n        }\n        std::cout << \"null\\n\";\n    };\n\n    display(\"After Insert\");\n\n    // Read index 2 via std::next\n    auto it2 = std::next(fl.begin(), 2);\n    std::cout << \"Read index 2: \" << *it2 << \"\\n\";\n\n    // Search 40\n    auto found = std::find(fl.begin(), fl.end(), 40);\n    if (found != fl.end()) {\n        std::cout << \"Search 40: found at index \"\n                  << std::distance(fl.begin(), found) << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    std::replace(fl.begin(), fl.end(), 30, 35);\n    display(\"After Update 30->35\");\n\n    // Delete 20 using prev iterator + erase_after\n    auto prev = fl.before_begin();\n    for (auto curr = fl.begin(); curr != fl.end(); ++curr) {\n        if (*curr == 20) {\n            fl.erase_after(prev);\n            break;\n        }\n        prev = curr;\n    }\n    display(\"Final\");\n\n    return 0;\n}\n",
    "stlOutput": "After Insert: 10 -> 20 -> 30 -> 40 -> 50 -> null\nRead index 2: 30\nSearch 40: found at index 3\nAfter Update 30->35: 10 -> 20 -> 35 -> 40 -> 50 -> null\nFinal: 10 -> 35 -> 40 -> 50 -> null",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::forward_list<int> fl;` — minimal header (single pointer to first node)."
      },
      {
        "aspect": "No size() / push_back()",
        "detail": "Omitted intentionally so memory matches a hand-rolled C linked list."
      },
      {
        "aspect": "Insert / Erase API",
        "detail": "Uses `before_begin()`, `insert_after(it, val)`, and `erase_after(prev)` because you cannot step backward."
      },
      {
        "aspect": "Value Removal",
        "detail": "`fl.remove(val)` deletes all matching elements in one pass; `fl.sort()` runs `O(n log n)` merge sort."
      },
      {
        "aspect": "Splice",
        "detail": "`splice_after()` moves nodes between lists in `O(1)` without copying elements."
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
        "why": "Empty list is `O(1)`; appending `n` nodes takes `O(n)` with `n` separate allocations."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head insert (and tail insert with `tail` pointer) is `O(1)`. Arbitrary index insert traverses first (`O(n)`)."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Must scan sequentially from `head`; binary search is impractical without random access."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Only `head` is `O(1)`; index `k` requires `k` pointer hops."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Updating head or a known node pointer is `O(1)`; finding by index/value is `O(n)`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head delete is `O(1)`. Deleting middle or tail requires locating `prev` (`O(n)`)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "One-way walk from `head` to `nullptr`."
      }
    ],
    "note": "Auxiliary space per operation is `O(1)` (iterative). Recursive list operations (e.g., recursive reverse) use `O(n)` call-stack space."
  },
  "practicalUses": {
    "realWorld": [
      "Separate chaining buckets in hash table implementations",
      "Simple memory allocator free-lists and undo/history stacks",
      "Music/playlist next-only queues and polynomial term lists"
    ],
    "programming": [
      "Low-overhead node splicing via `std::forward_list`",
      "Lock-free concurrent Treiber stacks using atomic `head` CAS"
    ],
    "competitive": [
      "Classic pointer-manipulation tasks where extra `prev` pointers aren't needed",
      "Understanding recursion, dummy head nodes, and two-pointer fast/slow tricks"
    ],
    "interviews": [
      "Reverse a Linked List (iterative & recursive)",
      "Detect Cycle (Floyd's Tortoise & Hare) & find cycle entry point",
      "Merge Two Sorted Lists and Remove N-th Node From End"
    ],
    "algorithms": [
      "Floyd's Cycle Detection (Fast & Slow Pointers)",
      "In-place List Reversal",
      "Bottom-up / Top-down Merge Sort on Lists"
    ],
    "problems": [
      "Reverse Linked List",
      "Linked List Cycle II",
      "Merge Two Sorted Lists",
      "Remove Nth Node From End of List"
    ]
  }
});
