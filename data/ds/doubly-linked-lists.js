window.DSA_REGISTER_DS({
  "id": "doubly-linked-lists",
  "num": 7,
  "category": "A",
  "title": "Doubly Linked Lists",
  "shortDesc": "A bidirectional chain of nodes where each node stores both `prev` and `next` pointers for O(1) edits at either end.",
  "parentRelationship": "Extends Singly Linked Lists (#6) with a backward `prev` pointer per node. Forms the backbone of Circular Doubly Linked Lists (#9), `std::list`, and classic LRU Cache (#60) implementations (paired with a hash map).",
  "tags": [
    "Linear",
    "Non-Contiguous",
    "Bidirectional",
    "O(1) Unlink",
    "Pointer-Based"
  ],
  "intro": {
    "what": "A doubly linked list stores elements in heap-allocated nodes containing `{data, prev, next}`. Each node links forward to its successor and backward to its predecessor, enabling effortless two-way traversal and `O(1)` deletion given only the node pointer itself.",
    "purpose": "To overcome the one-way limitations of singly linked lists—delivering `O(1)` insert and delete at both `head` and `tail`, `O(1)` unlinking of any known node, and native backward traversal.",
    "whyDeveloped": "In a singly linked list, deleting a known node pointer (like evicting the least-recently-used item in a cache) or popping from the tail required scanning from `head` to discover the predecessor. Adding a `prev` pointer removes that scan completely.",
    "problemSolved": "Enables `O(1)` arbitrary node removal when a node pointer/iterator is already held, bidirectional navigation (back/forward browser history), and `O(1)` deque operations.",
    "whereUsed": [
      "LRU / LFU Caches (`HashMap` + Doubly Linked List for `O(1)` move-to-front & eviction)",
      "Browser Back/Forward history and text editor undo/redo chains",
      "OS scheduler run-queues and kernel intrusive lists (`struct list_head` in Linux)",
      "Backing structure for C++ `std::list<T>`"
    ],
    "whenToUse": [
      "You already hold node iterators/pointers and need guaranteed `O(1)` unlink or insert-before",
      "You frequently add/remove at **both** head and tail",
      "Backward iteration is required alongside forward iteration"
    ],
    "whenToAvoid": [
      "Memory is tight — two pointers add 16 bytes of overhead per node on 64-bit systems",
      "Random access by index or cache-local scanning dominates (prefer `std::vector`)"
    ]
  },
  "internalWorking": {
    "overview": "Each node stores `{data, prev, next}`. The list holds `{head, tail, sz}`. `head->prev` is `nullptr`, `tail->next` is `nullptr`, and for every internal node `n`: `n->next->prev == n` and `n->prev->next == n`.",
    "memoryLayout": "Non-contiguous heap nodes. On 64-bit systems, an `int` node with two 8-byte pointers (`prev`, `next`) occupies **24 bytes** (4 bytes data + 4 bytes padding + 16 bytes pointers), vs 4 bytes in an array.",
    "organization": "Bidirectional chain: `null <- n0 <-> n1 <-> ... <-> nk -> null`.",
    "accessMechanism": "Still `O(n)` to index, **halved in practice**: if `index < sz / 2`, traverse forward from `head`; otherwise traverse backward from `tail`.",
    "properties": [
      "Strictly `O(1)` insert/delete at both `head` and `tail`",
      "Strictly `O(1)` unlink of any node given its pointer/iterator (no predecessor scan!)",
      "Bidirectional iteration (`begin()` -> `end()` and `rbegin()` -> `rend()`)",
      "Pointer/iterator stability across unrelated insertions and deletions",
      "Higher memory cost (2 pointers per node) and lower cache locality than arrays"
    ],
    "allocation": "Allocates one `Node` per insert via `new Node` and frees via `delete`. Maintaining symmetry between `prev` and `next` pointers is the core correctness invariant.",
    "pointersRefs": "Unlinking node `curr` updates at most two neighbor links: if `curr->prev` exists set `curr->prev->next = curr->next` (else update `head`); if `curr->next` exists set `curr->next->prev = curr->prev` (else update `tail`).",
    "diagram": "Header: { head: 0xA1, tail: 0xF9, size: 4 }\n\nnull <-- [10 | prev | next] <==> [35 | prev | next] <==> [40 | prev | next] <==> [50 | prev | next] --> null\n            ^ head                                                                  ^ tail\n\nUnlinking node X in O(1):\n  X->prev->next = X->next;   // bypass forward\n  X->next->prev = X->prev;   // bypass backward\n  delete X;"
  },
  "crud": {
    "create": {
      "summary": "Initialize `head = tail = nullptr`, `sz = 0` in `O(1)`.",
      "details": [
        "Deep copy iterates `other.head` forward and calls `insertTail()` to link both directions cleanly."
      ]
    },
    "read": {
      "summary": "Traverse from whichever end (`head` or `tail`) is closer to `index` (`O(n/2)` = `O(n)`).",
      "details": [
        "Reading `head->data` or `tail->data` directly is `O(1)`."
      ]
    },
    "update": {
      "summary": "Locate target node (`O(n)`) and overwrite `curr->data` in place (`O(1)`).",
      "details": [
        "Preserves all `prev`/`next` links and external iterators."
      ]
    },
    "deleteOp": {
      "summary": "Bypass the target node in both directions and free it. `O(1)` if node pointer is known; `O(n)` if searching by value first.",
      "details": [
        "Both `head` and `tail` deletions are strictly `O(1)` (unlike singly linked lists!).",
        "Carefully handle the single-node case where both `head` and `tail` become `nullptr`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "DoublyLinkedList dll",
        "state": "head=null, tail=null, size=0"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "insertTail(10..50)",
        "state": "10 <-> 20 <-> 30 <-> 40 <-> 50 (size=5)"
      },
      {
        "step": "3. Read & search",
        "operation": "read(2), search(40)",
        "state": "node[2]=30 (from head), index(40)=3"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "10 <-> 20 <-> 35 <-> 40 <-> 50"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "10->next=35, 35->prev=10, free(20)"
      },
      {
        "step": "6. Display final",
        "operation": "display() / displayReverse()",
        "state": "fwd: 10 <-> 35 <-> 40 <-> 50 | rev: 50 <-> 40 <-> 35 <-> 10"
      }
    ],
    "specialCases": {
      "summary": "Doubly linked lists double the pointer cost and pointer-rewiring discipline in exchange for symmetric `O(1)` edits.",
      "limitations": [
        {
          "title": "Extra Pointer Memory Overhead",
          "explanation": "Every node stores two 8-byte pointers (`prev` + `next`), making tiny payloads like `int` take 6x more memory than an array.",
          "workaround": "Use `std::vector` or XOR/unrolled linked lists if memory density is critical.",
          "complexity": "O(n) extra bytes"
        },
        {
          "title": "No O(1) Random Access",
          "explanation": "Choosing the closer end cuts traversal roughly in half, but asymptotic lookup remains `O(n)`.",
          "workaround": "Pair with a hash map (for key lookup) or use a vector/deque (for index lookup).",
          "complexity": "O(n)"
        },
        {
          "title": "Link Asymmetry Bugs",
          "explanation": "Forgetting to update `prev` when updating `next` (or forgetting `head`/`tail` when deleting an endpoint) corrupts reverse traversal.",
          "workaround": "Centralize unlinking in a single `unlink(Node*)` helper and verify both forward and reverse prints in tests.",
          "complexity": "Correctness risk"
        },
        {
          "title": "Cache Misses During Scan",
          "explanation": "Individual heap allocations scatter nodes in RAM, defeating hardware prefetchers.",
          "workaround": "Benchmark against `std::vector` — for small `n` (< a few thousand), vectors are often faster even for middle edits!",
          "complexity": "Hardware factor"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cstddef>\n#include <iostream>\n#include <stdexcept>\n#include <utility>\n\n// Doubly Linked List supporting O(1) head/tail ops, O(1) unlink, and reverse traversal.\nclass DoublyLinkedList {\nprivate:\n    struct Node {\n        int data;\n        Node* prev;\n        Node* next;\n        Node(int val, Node* p = nullptr, Node* n = nullptr)\n            : data(val), prev(p), next(n) {}\n    };\n\n    Node* head;\n    Node* tail;\n    std::size_t sz;\n\n    // Helper: pick closer end (head or tail) to reach index in <= sz/2 hops\n    Node* nodeAt(std::size_t index) const {\n        if (index >= sz) {\n            throw std::out_of_range(\"Index out of bounds\");\n        }\n        if (index < sz / 2) {\n            Node* curr = head;\n            for (std::size_t i = 0; i < index; ++i) {\n                curr = curr->next;\n            }\n            return curr;\n        } else {\n            Node* curr = tail;\n            for (std::size_t i = sz - 1; i > index; --i) {\n                curr = curr->prev;\n            }\n            return curr;\n        }\n    }\n\n    // Helper: O(1) unlink any valid node belonging to this list\n    void unlinkAndDelete(Node* node) {\n        if (node->prev != nullptr) {\n            node->prev->next = node->next;\n        } else {\n            head = node->next;\n        }\n        if (node->next != nullptr) {\n            node->next->prev = node->prev;\n        } else {\n            tail = node->prev;\n        }\n        delete node;\n        --sz;\n    }\n\npublic:\n    DoublyLinkedList() : head(nullptr), tail(nullptr), sz(0) {}\n\n    DoublyLinkedList(const DoublyLinkedList& other)\n        : head(nullptr), tail(nullptr), sz(0) {\n        for (Node* curr = other.head; curr != nullptr; curr = curr->next) {\n            insertTail(curr->data);\n        }\n    }\n\n    DoublyLinkedList& operator=(const DoublyLinkedList& other) {\n        if (this == &other) {\n            return *this;\n        }\n        DoublyLinkedList temp(other);\n        std::swap(head, temp.head);\n        std::swap(tail, temp.tail);\n        std::swap(sz, temp.sz);\n        return *this;\n    }\n\n    ~DoublyLinkedList() {\n        clear();\n    }\n\n    void clear() {\n        Node* curr = head;\n        while (curr != nullptr) {\n            Node* nextNode = curr->next;\n            delete curr;\n            curr = nextNode;\n        }\n        head = nullptr;\n        tail = nullptr;\n        sz = 0;\n    }\n\n    // CREATE / populate from array\n    void create(const int* values, std::size_t count) {\n        clear();\n        for (std::size_t i = 0; i < count; ++i) {\n            insertTail(values[i]);\n        }\n    }\n\n    // INSERT at head (O(1))\n    void insertHead(int value) {\n        Node* node = new Node(value, nullptr, head);\n        if (head != nullptr) {\n            head->prev = node;\n        } else {\n            tail = node;\n        }\n        head = node;\n        ++sz;\n    }\n\n    // INSERT at tail (O(1))\n    void insertTail(int value) {\n        Node* node = new Node(value, tail, nullptr);\n        if (tail != nullptr) {\n            tail->next = node;\n        } else {\n            head = node;\n        }\n        tail = node;\n        ++sz;\n    }\n\n    // READ at index (O(n), traverses from nearer end)\n    int read(std::size_t index) const {\n        return nodeAt(index)->data;\n    }\n\n    // SEARCH first occurrence returning index or -1 (O(n))\n    int search(int target) const {\n        Node* curr = head;\n        std::size_t idx = 0;\n        while (curr != nullptr) {\n            if (curr->data == target) {\n                return static_cast<int>(idx);\n            }\n            curr = curr->next;\n            ++idx;\n        }\n        return -1;\n    }\n\n    // UPDATE value at index\n    void update(std::size_t index, int newValue) {\n        nodeAt(index)->data = newValue;\n    }\n\n    // UPDATE first occurrence of oldValue\n    bool updateValue(int oldValue, int newValue) {\n        for (Node* curr = head; curr != nullptr; curr = curr->next) {\n            if (curr->data == oldValue) {\n                curr->data = newValue;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    // DELETE first occurrence (O(n) search + O(1) unlink)\n    bool deleteElement(int target) {\n        for (Node* curr = head; curr != nullptr; curr = curr->next) {\n            if (curr->data == target) {\n                unlinkAndDelete(curr);\n                return true;\n            }\n        }\n        return false;\n    }\n\n    std::size_t size() const { return sz; }\n\n    void display(const char* label = \"DLL\") const {\n        std::cout << label << \" (fwd): \";\n        for (Node* curr = head; curr != nullptr; curr = curr->next) {\n            std::cout << curr->data;\n            if (curr->next != nullptr) std::cout << \" <-> \";\n        }\n        std::cout << \" (size=\" << sz << \")\\n\";\n    }\n\n    void displayReverse(const char* label = \"DLL\") const {\n        std::cout << label << \" (rev): \";\n        for (Node* curr = tail; curr != nullptr; curr = curr->prev) {\n            std::cout << curr->data;\n            if (curr->prev != nullptr) std::cout << \" <-> \";\n        }\n        std::cout << \" (size=\" << sz << \")\\n\";\n    }\n};\n\nint main() {\n    DoublyLinkedList list;\n    list.display(\"Initial\");\n\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        list.insertTail(v);\n    }\n    list.display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << list.read(2) << \"\\n\";\n    std::cout << \"Search 40: index \" << list.search(40) << \"\\n\";\n\n    list.updateValue(30, 35);\n    list.display(\"After Update 30->35\");\n\n    list.deleteElement(20);\n    list.display(\"Final\");\n    list.displayReverse(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial (fwd):  (size=0)\nAfter Insert (fwd): 10 <-> 20 <-> 30 <-> 40 <-> 50 (size=5)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 (fwd): 10 <-> 20 <-> 35 <-> 40 <-> 50 (size=5)\nFinal (fwd): 10 <-> 35 <-> 40 <-> 50 (size=4)\nFinal (rev): 50 <-> 40 <-> 35 <-> 10 (size=4)",
    "codeSections": [
      {
        "title": "Bidirectional nodeAt() Lookup",
        "explanation": "Traverses forward from `head` when `index < sz / 2` and backward from `tail` otherwise, cutting worst-case hops in half."
      },
      {
        "title": "Unified O(1) unlinkAndDelete()",
        "explanation": "Handles all 4 pointer cases (head, tail, middle, single-node) cleanly in one helper without scanning for `prev`."
      },
      {
        "title": "Symmetric Insertions",
        "explanation": "`insertHead()` and `insertTail()` both execute in strictly `O(1)` while maintaining `head->prev == nullptr` and `tail->next == nullptr`."
      },
      {
        "title": "Copy-and-Swap Rule of Three",
        "explanation": "Builds a deep copy in `temp` and swaps `{head, tail, sz}` to prevent leaks or partial corruption."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list<T>",
    "stlNote": "`std::list<T>` (in `<list>`) is C++'s standard doubly linked list with `O(1)` `size()` (since C++11), bidirectional iterators, `O(1)` `splice()`, and iterator stability across insertions and unrelated erasures.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <list>\n\nint main() {\n    std::list<int> lst;\n\n    // Insert 10, 20, 30, 40, 50 at back in O(1) each\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        lst.push_back(v);\n    }\n\n    auto display = [&](const char* label) {\n        std::cout << label << \" (fwd): \";\n        for (auto it = lst.begin(); it != lst.end(); ++it) {\n            if (it != lst.begin()) std::cout << \" <-> \";\n            std::cout << *it;\n        }\n        std::cout << \" (size=\" << lst.size() << \")\\n\";\n    };\n\n    display(\"After Insert\");\n\n    // Read index 2 & Search 40\n    std::cout << \"Read index 2: \" << *std::next(lst.begin(), 2) << \"\\n\";\n    auto found = std::find(lst.begin(), lst.end(), 40);\n    if (found != lst.end()) {\n        std::cout << \"Search 40: index \" << std::distance(lst.begin(), found) << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    std::replace(lst.begin(), lst.end(), 30, 35);\n    display(\"After Update 30->35\");\n\n    // Delete 20 (erase is O(1) once iterator is found)\n    auto del = std::find(lst.begin(), lst.end(), 20);\n    if (del != lst.end()) {\n        lst.erase(del);\n    }\n    display(\"Final\");\n\n    // Reverse traversal via reverse iterators\n    std::cout << \"Final (rev): \";\n    for (auto rit = lst.rbegin(); rit != lst.rend(); ++rit) {\n        if (rit != lst.rbegin()) std::cout << \" <-> \";\n        std::cout << *rit;\n    }\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
    "stlOutput": "After Insert (fwd): 10 <-> 20 <-> 30 <-> 40 <-> 50 (size=5)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 (fwd): 10 <-> 20 <-> 35 <-> 40 <-> 50 (size=5)\nFinal (fwd): 10 <-> 35 <-> 40 <-> 50 (size=4)\nFinal (rev): 50 <-> 40 <-> 35 <-> 10",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::list<int> lst = {10, 20, 30, 40, 50};` — bidirectional doubly linked list."
      },
      {
        "aspect": "Endpoint Ops",
        "detail": "`push_front`, `push_back`, `pop_front`, and `pop_back` are all strictly `O(1)`."
      },
      {
        "aspect": "Reverse Iteration",
        "detail": "Supports `rbegin()` / `rend()` natively thanks to bidirectional iterators."
      },
      {
        "aspect": "O(1) Splice",
        "detail": "`lst.splice(pos, other, it)` transfers a node between lists in `O(1)` — the classic C++ LRU Cache primitive."
      },
      {
        "aspect": "Own sort() Method",
        "detail": "`std::sort` requires random-access iterators; call `lst.sort()` instead (uses `O(n log n)` merge sort)."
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
        "why": "Empty list is `O(1)`; appending `n` nodes allocates `n` nodes."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head, tail, or before/after a known node pointer is `O(1)`. Finding an arbitrary index is `O(n)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Requires sequential scan; no random access."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`head` and `tail` are `O(1)`; arbitrary index walks at most `n/2` steps."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`O(1)` with a known node pointer; `O(n)` if locating by index/value."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head, tail, or any known node pointer unlinks in strictly `O(1)`. Searching by value first is `O(n)`."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Both forward and backward linear traversals visit all `n` nodes."
      }
    ],
    "note": "Whenever you already hold a node pointer or iterator (e.g., stored inside an `unordered_map` in an LRU cache), insertion and deletion are strictly `O(1)`."
  },
  "practicalUses": {
    "realWorld": [
      "LRU Cache and LFU Cache eviction queues (paired with a hash map)",
      "Web browser Back/Forward navigation and music player prev/next tracks",
      "Linux kernel doubly linked lists (`list_head`) for scheduler run-queues and open files"
    ],
    "programming": [
      "C++ `std::list` splicing nodes between queues without copying or invalidating references",
      "Memory allocators tracking free blocks with coalescing of adjacent neighbors"
    ],
    "competitive": [
      "Simulating cursors / text editors (All O(1) insert/delete at cursor)",
      "O(1) frequency-list tracking for All O`one Data Structure"
    ],
    "interviews": [
      "Design LRU Cache (`unordered_map` + doubly linked list)",
      "Design Browser History",
      "Flatten a Multilevel Doubly Linked List"
    ],
    "algorithms": [
      "LRU Eviction Policy",
      "O(1) Node Splicing / Promotion",
      "Bidirectional Two-Pointer Traversal"
    ],
    "problems": [
      "LRU Cache",
      "LFU Cache",
      "Design Browser History",
      "Flatten a Multilevel Doubly Linked List"
    ]
  }
});
