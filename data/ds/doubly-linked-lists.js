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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node;\n    n->data = val;\n    n->prev = nullptr;\n    n->next = nullptr;\n    return n;\n}\n\nvoid displayForward(Node* head) {\n    for (Node* c = head; c; c = c->next) cout << c->data << \" <-> \";\n    cout << \"NULL\\n\";\n}\n\nvoid displayBackward(Node* head) {\n    if (!head) { cout << \"NULL\\n\"; return; }\n    Node* tail = head;\n    while (tail->next) tail = tail->next;\n    for (Node* c = tail; c; c = c->prev) cout << c->data << \" <-> \";\n    cout << \"NULL\\n\";\n}\n\nvoid insertBegin(Node* &head, int val) {\n    Node* n = createNode(val);\n    n->next = head;\n    if (head) head->prev = n;\n    head = n;\n}\n\nvoid insertEnd(Node* &head, int val) {\n    if (!head) { insertBegin(head, val); return; }\n    Node* curr = head;\n    while (curr->next) curr = curr->next;\n    Node* n = createNode(val);\n    curr->next = n;\n    n->prev = curr;\n}\n\nvoid insertAtPos(Node* &head, int pos, int val) {\n    if (pos <= 1) { insertBegin(head, val); return; }\n    Node* curr = head;\n    for (int i = 1; i < pos - 1 && curr; i++) curr = curr->next;\n    if (!curr) { cout << \"Invalid position\\n\"; return; }\n    Node* n = createNode(val);\n    n->next = curr->next;\n    n->prev = curr;\n    if (curr->next) curr->next->prev = n;\n    curr->next = n;\n}\n\nvoid deleteBegin(Node* &head) {\n    if (!head) return;\n    Node* temp = head;\n    head = head->next;\n    if (head) head->prev = nullptr;\n    delete temp;\n}\n\nvoid deleteEnd(Node* &head) {\n    if (!head) return;\n    if (!head->next) { delete head; head = nullptr; return; }\n    Node* curr = head;\n    while (curr->next) curr = curr->next;\n    curr->prev->next = nullptr;\n    delete curr;\n}\n\nvoid deleteAtPos(Node* &head, int pos) {\n    if (!head || pos < 1) { cout << \"Invalid position\\n\"; return; }\n    if (pos == 1) { deleteBegin(head); return; }\n    Node* curr = head;\n    for (int i = 1; i < pos && curr; i++) curr = curr->next;\n    if (!curr) { cout << \"Invalid position\\n\"; return; }\n    curr->prev->next = curr->next;\n    if (curr->next) curr->next->prev = curr->prev;\n    delete curr;\n}\n\nint search(Node* head, int key) {\n    int pos = 1;\n    for (Node* c = head; c; c = c->next, pos++) if (c->data == key) return pos;\n    return -1;\n}\n\nvoid update(Node* head, int pos, int val) {\n    Node* c = head;\n    for (int i = 1; i < pos && c; i++) c = c->next;\n    if (!c || pos < 1) { cout << \"Invalid position\\n\"; return; }\n    c->data = val;\n}\n\nvoid freeList(Node* &head) {\n    while (head) deleteBegin(head);\n}\n\nint main() {\n    Node* head = nullptr;\n    for (int x = 10; x <= 50; x += 10) insertEnd(head, x);\n    cout << \"Forward: \"; displayForward(head);\n\n    insertBegin(head, 5);\n    insertAtPos(head, 3, 15);\n    cout << \"After inserts: \"; displayForward(head);\n    cout << \"Search 40 -> pos \" << search(head, 40) << \"\\n\";\n    update(head, 4, 25);\n    deleteBegin(head);\n    deleteEnd(head);\n    deleteAtPos(head, 2);\n\n    cout << \"Final Forward: \"; displayForward(head);\n    cout << \"Final Backward: \"; displayBackward(head);\n    freeList(head);\n    return 0;\n}",
    "scratchOutput": "Forward: 10 <-> 20 <-> 30 <-> 40 <-> 50 <-> NULL\nAfter inserts: 5 <-> 10 <-> 15 <-> 20 <-> 30 <-> 40 <-> 50 <-> NULL\nSearch 40 -> pos 6\nFinal Forward: 10 <-> 25 <-> 30 <-> 40 <-> NULL\nFinal Backward: 40 <-> 30 <-> 25 <-> 10 <-> NULL",
    "codeSections": [
      {
        "title": "Node with Prev & Next",
        "explanation": "Each `Node` stores `data`, `prev`, and `next`. Having `prev` lets `displayBackward()` walk from the tail back to `head`."
      },
      {
        "title": "Doubly Linked Insertions",
        "explanation": "`insertBegin`, `insertEnd`, and `insertAtPos` update **both** `next` and `prev` pointers carefully, checking for `nullptr` at the ends."
      },
      {
        "title": "Doubly Linked Deletions",
        "explanation": "Because every node knows its `prev` neighbor, `deleteAtPos()` and `deleteEnd()` unlink `curr` directly via `curr->prev->next`."
      },
      {
        "title": "Search, Update & Cleanup",
        "explanation": "`search()` returns the 1-based position, `update()` modifies `c->data`, and `freeList()` frees every node cleanly."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list<T>",
    "stlNote": "`std::list<T>` (in `<list>`) is C++'s standard doubly linked list with `O(1)` `size()` (since C++11), bidirectional iterators, `O(1)` `splice()`, and iterator stability across insertions and unrelated erasures.",
    "stlCode": "#include <iostream>\n#include <list>\nusing namespace std;\n\nint main() {\n    list<int> lst = {10, 20, 30, 40, 50};\n\n    lst.push_front(5);\n    lst.push_back(60);\n    cout << \"After pushes: \";\n    for (int x : lst) cout << x << \" <-> \";\n    cout << \"NULL\\n\";\n\n    lst.pop_front();\n    lst.pop_back();\n    lst.remove(30);\n\n    cout << \"Forward: \";\n    for (int x : lst) cout << x << \" <-> \";\n    cout << \"NULL\\n\";\n\n    cout << \"Backward: \";\n    for (auto it = lst.rbegin(); it != lst.rend(); ++it) cout << *it << \" <-> \";\n    cout << \"NULL\\n\";\n\n    return 0;\n}",
    "stlOutput": "After pushes: 5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50 <-> 60 <-> NULL\nForward: 10 <-> 20 <-> 40 <-> 50 <-> NULL\nBackward: 50 <-> 40 <-> 20 <-> 10 <-> NULL",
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
    ],
    "codeGuide": {
      "problem": "Implement a doubly linked list supporting forward/backward traversal, insert (begin/end/position), delete (begin/end/position), search, and update.",
      "approach": [
        "Define `struct Node { int data; Node* prev; Node* next; };`.",
        "On every insert or delete, update both `next` and `prev` links and guard against `nullptr`.",
        "Use 1-based positions for `insertAtPos`, `deleteAtPos`, `search`, and `update`, and free all nodes at the end."
      ],
      "explanation": [
        {
          "line": "if (head) head->prev = n;",
          "note": "Sets the old head's back pointer to the new head."
        },
        {
          "line": "if (curr->next) curr->next->prev = n;",
          "note": "Updates the following node's `prev` link when inserting in the middle."
        },
        {
          "line": "curr->prev->next = curr->next;",
          "note": "Bypasses `curr` from the left side during deletion."
        },
        {
          "line": "if (curr->next) curr->next->prev = curr->prev;",
          "note": "Bypasses `curr` from the right side during deletion."
        },
        {
          "line": "for (Node* c = tail; c; c = c->prev)",
          "note": "Traverses backward using `prev` pointers."
        }
      ],
      "dryRun": [
        {
          "step": "1. Build 10..50",
          "detail": "10 <-> 20 <-> 30 <-> 40 <-> 50 <-> NULL."
        },
        {
          "step": "2. Inserts",
          "detail": "insertBegin(5) and insertAtPos(3, 15) -> 5 <-> 10 <-> 15 <-> 20 <-> 30 <-> 40 <-> 50 <-> NULL."
        },
        {
          "step": "3. Search & Update",
          "detail": "40 found at pos 6; update pos 4 (20) to 25."
        },
        {
          "step": "4. Deletes",
          "detail": "deleteBegin removes 5, deleteEnd removes 50, deleteAtPos(2) removes 15."
        },
        {
          "step": "5. Final List",
          "detail": "Forward: 10 <-> 25 <-> 30 <-> 40 <-> NULL; Backward: 40 <-> 30 <-> 25 <-> 10 <-> NULL."
        }
      ],
      "timeComplexity": "`insertBegin` and `deleteBegin` are O(1) (and tail ops are O(1) if a tail pointer is kept). Position ops, `search`, `update`, and traversals take O(n). Extra space is O(1)."
    },
    "stlGuide": {
      "problem": "Use `std::list` as C++'s standard doubly linked list with O(1) endpoint edits and bidirectional iteration.",
      "approach": [
        "Initialize `list<int> lst = {10, 20, 30, 40, 50}`.",
        "Edit both ends in O(1) with `push_front`, `push_back`, `pop_front`, and `pop_back`.",
        "Remove matching values with `remove()` and print backward using `rbegin()`/`rend()`."
      ],
      "explanation": [
        {
          "line": "lst.push_front(5); lst.push_back(60);",
          "note": "Adds nodes at either end in O(1)."
        },
        {
          "line": "lst.pop_front(); lst.pop_back();",
          "note": "Deletes head and tail nodes in O(1)."
        },
        {
          "line": "lst.remove(30);",
          "note": "Deletes every node with value 30."
        },
        {
          "line": "for (auto it = lst.rbegin(); it != lst.rend(); ++it)",
          "note": "Iterates from tail to head using reverse iterators."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init & Push",
          "detail": "5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50 <-> 60 <-> NULL."
        },
        {
          "step": "2. Pop Ends",
          "detail": "Removes 5 and 60 -> 10 <-> 20 <-> 30 <-> 40 <-> 50 <-> NULL."
        },
        {
          "step": "3. Remove(30)",
          "detail": "Forward: 10 <-> 20 <-> 40 <-> 50 <-> NULL."
        },
        {
          "step": "4. Backward",
          "detail": "50 <-> 40 <-> 20 <-> 10 <-> NULL."
        }
      ],
      "timeComplexity": "Front/back pushes and pops are O(1). `remove` and forward/backward traversals take O(n) time and O(1) extra space."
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
