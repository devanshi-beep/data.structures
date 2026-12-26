window.DSA_REGISTER_DS({
  "id": "circular-singly-linked-lists",
  "num": 8,
  "category": "A",
  "title": "Circular Singly Linked Lists",
  "shortDesc": "A singly linked list where the last node's next pointer loops back to the head node, forming a continuous ring with O(1) tail-based head/tail insertion.",
  "parentRelationship": "Extends **Singly Linked List (#6)** by replacing the terminating `nullptr` on the last node with a pointer back to `head`. Keeping a single `tail` pointer gives `O(1)` access to both ends (`tail` and `tail->next`).",
  "tags": [
    "Linear",
    "Linked",
    "Circular",
    "Tail Pointer",
    "Round-Robin"
  ],
  "intro": {
    "what": "A **Circular Singly Linked List (CSLL)** is a sequence of heap-allocated nodes where each node stores a value and a single `next` pointer, and the last node points back to the first node (`tail->next == head`) instead of `nullptr`. There is no natural end sentinel; traversal stops when the pointer returns to its starting node.",
    "purpose": "To represent cyclic sequences where processing naturally wraps from the last element back to the first without resetting pointers to `head`.",
    "whyDeveloped": "In standard singly linked lists, reaching the end requires a separate check to jump back to `head`, and maintaining both `head` and `tail` pointers is common. Closing the ring with a single `tail` pointer simplifies cyclic scheduling and unifies front/back insertions in `O(1)` time.",
    "problemSolved": "Eliminates end-of-list special resets in round-robin loops, enables starting a full traversal from **any** node in the list, and supports `O(1)` `insertFront`, `insertBack`, and `deleteFront` using only one `tail` pointer.",
    "whereUsed": [
      "OS CPU round-robin process scheduling queues",
      "Multiplayer turn-based game rotations",
      "Repeating music playlists and slideshow carousels",
      "Token-ring style network protocols and cyclic buffers"
    ],
    "whenToUse": [
      "You repeatedly cycle through items in a fixed forward direction",
      "You need `O(1)` insertion at both front and back with minimal pointer overhead",
      "Traversal must be able to start from any arbitrary node and still visit every node",
      "Memory per node must stay smaller than a doubly linked list (only one pointer)"
    ],
    "whenToAvoid": [
      "You need `O(1)` random access by index (use `std::vector` or array)",
      "You frequently traverse backward or delete a given node pointer without searching (use Circular Doubly Linked List #9)",
      "Termination bugs are unacceptable and the data is not cyclic (a standard list with `nullptr` is safer)",
      "Cache locality matters heavily for tight numerical loops"
    ]
  },
  "internalWorking": {
    "overview": "By storing only a `tail` pointer (and optional `count`), the list exposes the last node directly as `tail` and the first node as `tail->next`. Inserting at the front splices a new node immediately after `tail`. Inserting at the back simply calls `insertFront` and advances `tail` by one step (`tail = tail->next`).",
    "memoryLayout": "Non-contiguous heap allocations. Each node contains `data` and one `next` pointer (typically 16 bytes on 64-bit systems with alignment padding for `int` + `Node*`). Nodes are scattered across the heap.",
    "organization": "A closed directed cycle of `n` nodes. When `n == 0`, `tail == nullptr`. When `n == 1`, `tail->next == tail` (a self-loop). When `n >= 2`, following `next` `n` times from any node returns to that same node.",
    "accessMechanism": "Sequential forward-only traversal via `next` pointers. Head is `O(1)` (`tail->next`), tail is `O(1)` (`tail`), and any index `k` takes `O(k)` hops from head.",
    "properties": [
      "No node has `next == nullptr` in a non-empty list — infinite loop risk if using `while (cur != nullptr)`",
      "A single `tail` pointer suffices for `O(1)` `insertFront`, `insertBack`, and `deleteFront`",
      "Deleting the tail itself is still `O(n)` because finding the predecessor of `tail` requires walking around the ring",
      "Single-node state must satisfy the invariant `tail->next == tail`",
      "Always iterate using `do { ... } while (cur != head)` or a `count`-bounded `for` loop"
    ],
    "allocation": "Dynamic per-node heap allocation (`new Node(val)` / `delete cur`). Zero wasted capacity slots, no reallocation spikes, small per-node allocator overhead.",
    "pointersRefs": "Only one class pointer (`tail`) is required. `head` is derived as `tail->next`. Copy constructor and copy assignment are explicitly deleted in the raw-pointer class to prevent shallow copies and double-free bugs.",
    "diagram": "Empty:  tail -> nullptr\n\nSingle: tail -> [ 42 | * ]--+\n                  ^---------+\n\nRing (10..50):\n  head = tail->next\n       v\n     [ 10 | * ] -> [ 20 | * ] -> [ 30 | * ] -> [ 40 | * ] -> [ 50 | * ]\n       ^                                                       ^    |\n       |                                                      tail  |\n       +------------------------------------------------------------+"
  },
  "crud": {
    "create": {
      "summary": "Allocate a new node and splice it into the ring while preserving `tail->next == head`.",
      "details": [
        "`insertFront(val)` in `O(1)`: if empty, `node->next = node; tail = node;`; else link `node->next = tail->next; tail->next = node;`",
        "`insertBack(val)` in `O(1)`: perform `insertFront(val)` then advance `tail = tail->next`",
        "`insertAt(idx, val)` in `O(n)`: walk `idx - 1` steps from `head`, splice after `prev`"
      ]
    },
    "read": {
      "summary": "Traverse forward using a `count`-bounded loop or `do-while (cur != head)` so the ring terminates cleanly.",
      "details": [
        "`search(val)` walks at most `count` nodes from `head`, returning 0-based index or `-1`",
        "`getAt(idx)` checks bounds and advances `idx` hops from `head` in `O(n)`",
        "`roundRobin(steps)` showcases cyclic wrap-around naturally without reset branches"
      ]
    },
    "update": {
      "summary": "Locate the target node via sequential traversal and overwrite its `data` field in place without rewiring pointers.",
      "details": [
        "`updateValue(oldVal, newVal)` scans from `head` and updates the first match (`O(n)`)",
        "`updateAt(idx, newVal)` walks `idx` steps and updates `cur->data` (`O(n)`)",
        "If a node pointer is already held, updating its value is `O(1)`"
      ]
    },
    "deleteOp": {
      "summary": "Track both `prev` and `cur` so the ring stays closed after unlinking; handle empty, single-node, head, tail, and middle cases explicitly.",
      "details": [
        "`deleteFront()` is `O(1)`: if `head == tail`, delete and set `tail = nullptr`; else `tail->next = head->next; delete head;`",
        "`deleteValue(val)` is `O(n)`: start `prev = tail`, `cur = head`; when `cur` matches, bypass via `prev->next = cur->next` and move `tail = prev` if `cur == tail`",
        "Always break cycles properly in `clear()` / destructor using `count` to avoid use-after-free"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty CSLL",
        "state": "tail = nullptr, count = 0 -> [empty]"
      },
      {
        "step": "2",
        "operation": "insertBack(10, 20, 30, 40, 50)",
        "state": "10 -> 20 -> 30 -> 40 -> 50 -> (back to 10), tail=50, size=5"
      },
      {
        "step": "3",
        "operation": "search(30) & getAt(2)",
        "state": "search(30) = 2, getAt(2) = 30 (list unchanged)"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "10 -> 20 -> 35 -> 40 -> 50 -> (back to 10), size=5"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "10 -> 35 -> 40 -> 50 -> (back to 10), tail=50, size=4"
      },
      {
        "step": "6",
        "operation": "deleteFront(), deleteValue(50), roundRobin(7)",
        "state": "35 -> 40 -> (back to 35), tail=40, size=2"
      }
    ],
    "specialCases": {
      "summary": "Every pointer operation in a circular list must preserve the closed-ring invariant; forgetting any single boundary case creates a broken loop, infinite traversal, or memory leak.",
      "limitations": [
        {
          "title": "Infinite Loop on Naive Traversal",
          "explanation": "Checking `while (cur != nullptr)` never terminates on a non-empty circular list.",
          "workaround": "Check `!tail` first, then loop with `do { ... } while (cur != head)` or a `for (size_t i = 0; i < count; ++i)` counter.",
          "complexity": "O(n)"
        },
        {
          "title": "Deleting the Tail Node Requires Finding Predecessor",
          "explanation": "Because links only go forward, you cannot step backward from `tail` to update the new tail's `next` pointer.",
          "workaround": "Scan from `head` tracking `prev` until `cur == tail`, or upgrade to a Circular Doubly Linked List (#9) for `O(1)` tail deletion.",
          "complexity": "O(n)"
        },
        {
          "title": "Single-Node Self-Loop on Insert/Delete",
          "explanation": "When `count == 1`, `head` and `tail` are the same node and `head->next == head`. Treating it like a multi-node delete leaves a dangling `tail` pointer.",
          "workaround": "Explicitly handle `count == 1` (or `head == tail`) by deleting the node and setting `tail = nullptr`.",
          "complexity": "O(1)"
        },
        {
          "title": "No Reverse Traversal or O(1) Indexing",
          "explanation": "Only forward `next` pointers exist and nodes are scattered in heap memory.",
          "workaround": "Use Circular Doubly Linked List (#9) for reverse traversal, or a circular array/deque (#12, #13) for `O(1)` indexed wrap-around.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n};\n\nNode* head = NULL;\n\nvoid insertFront(int val) {\n    Node* n = new Node{val, NULL};\n    if (head == NULL) {\n        head = n;\n        n->next = head;\n        return;\n    }\n    Node* temp = head;\n    while (temp->next != head) temp = temp->next;\n    n->next = head;\n    temp->next = n;\n    head = n;\n}\n\nvoid insertBack(int val) {\n    Node* n = new Node{val, NULL};\n    if (head == NULL) {\n        head = n;\n        n->next = head;\n        return;\n    }\n    Node* temp = head;\n    while (temp->next != head) temp = temp->next;\n    temp->next = n;\n    n->next = head;\n}\n\nvoid deleteVal(int val) {\n    if (head == NULL) {\n        cout << \"List is empty\" << endl;\n        return;\n    }\n    Node* prev = head;\n    while (prev->next != head) prev = prev->next;\n    Node* cur = head;\n    do {\n        if (cur->data == val) {\n            if (cur->next == cur) head = NULL;\n            else {\n                prev->next = cur->next;\n                if (cur == head) head = cur->next;\n            }\n            delete cur;\n            cout << \"Deleted: \" << val << endl;\n            return;\n        }\n        prev = cur;\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"Not found: \" << val << endl;\n}\n\nint search(int val) {\n    if (head == NULL) return -1;\n    Node* temp = head;\n    int pos = 1;\n    do {\n        if (temp->data == val) return pos;\n        temp = temp->next;\n        pos++;\n    } while (temp != head);\n    return -1;\n}\n\nvoid display() {\n    if (head == NULL) {\n        cout << \"List is empty\" << endl;\n        return;\n    }\n    Node* temp = head;\n    do {\n        cout << temp->data << \" -> \";\n        temp = temp->next;\n    } while (temp != head);\n    cout << \"(head)\" << endl;\n}\n\nint main() {\n    insertBack(10); insertBack(20); insertBack(30);\n    insertFront(5);\n    display();\n    cout << \"Search 20: pos \" << search(20) << endl;\n    cout << \"Search 99: pos \" << search(99) << endl;\n    deleteVal(5); deleteVal(30);\n    display();\n    deleteVal(99); deleteVal(20); deleteVal(10); deleteVal(10);\n    display();\n    return 0;\n}",
    "scratchOutput": "5 -> 10 -> 20 -> 30 -> (head)\nSearch 20: pos 3\nSearch 99: pos -1\nDeleted: 5\nDeleted: 30\n10 -> 20 -> (head)\nNot found: 99\nDeleted: 20\nDeleted: 10\nList is empty\nList is empty",
    "codeSections": [
      {
        "title": "Node & Circular Head Pointer",
        "explanation": "Each `Node` stores `data` and `next`. Unlike a normal list, the last node points back to `head` instead of `NULL`, forming a closed ring."
      },
      {
        "title": "Insert Front & Back",
        "explanation": "When empty, the new node points to itself (`n->next = head`). Otherwise, a loop finds the last node (`temp->next == head`) and links the new node into the circle."
      },
      {
        "title": "Delete with Edge Cases",
        "explanation": "Handles all four cases clearly: empty list, single node pointing to itself, deleting `head` (updating the last node's `next`), and deleting a middle/last node."
      },
      {
        "title": "Traversal with do-while",
        "explanation": "Both `search()` and `display()` use a `do { ... } while (temp != head)` loop so `head` is visited once before checking the wrap-around condition."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (no direct circular list in C++17 STL)",
    "stlNote": "The C++17 STL does not provide a built-in circular singly linked list. The closest container is `std::forward_list<T>` (a linear singly linked list); wrap-around behavior can be emulated by resetting an iterator from `end()` back to `begin()` (or using a `std::vector`/`std::deque` with modulo indexing `i % n`).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a Circular Singly Linked List in C++ supporting insert at front/back, delete by value, search, and display.",
      "approach": [
        "Define a simple `struct Node` with `int data` and `Node* next`, and keep a global `head` pointer.",
        "Keep the ring invariant: the last node's `next` always equals `head` (and a single node points to itself).",
        "Handle empty list, single-node list, head deletion, and middle/tail deletion explicitly.",
        "Use a `do-while` loop for traversal so printing/searching stops right after revisiting `head`."
      ],
      "explanation": [
        {
          "line": "struct Node { int data; Node* next; };",
          "note": "Basic node storing an integer value and pointer to the next node."
        },
        {
          "line": "while (temp->next != head) temp = temp->next;",
          "note": "Finds the last node in the circle so we can splice at the front or back."
        },
        {
          "line": "if (cur->next == cur) head = NULL;",
          "note": "Detects the single-node case so deleting it resets `head` back to `NULL` safely."
        },
        {
          "line": "do { ... temp = temp->next; } while (temp != head);",
          "note": "Visits `head` first and stops once the pointer wraps back around to `head`."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30 at back",
          "detail": "Ring becomes `10 -> 20 -> 30 -> (head)`."
        },
        {
          "step": "Insert 5 at front",
          "detail": "Last node `30->next` points to `5`, `5->next` points to `10`, and `head` moves to `5`."
        },
        {
          "step": "Search 20 and 99",
          "detail": "20 is found at 1-based position 3; 99 returns -1 after one full loop."
        },
        {
          "step": "Delete 99, 20, 10, then 10 again",
          "detail": "99 prints not found; deletes 20 and single node 10 (`head = NULL`), then prints `List is empty`."
        }
      ],
      "timeComplexity": "Insert front/back: O(n) (with only `head`), Delete: O(n), Search & Display: O(n), Space: O(n)"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Initialize `tail = nullptr` and `count = 0` (building `n` nodes takes `O(n)`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Front and back inserts are `O(1)` via `tail`; arbitrary index insert walks up to `n` nodes."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No random access or ordering; linear forward scan from `tail->next`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head and tail are `O(1)`, while arbitrary index `k` requires `k` pointer hops."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Must locate the node first (`O(n)` by value/index); modifying `data` itself is `O(1)`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head deletion is `O(1)` via `tail`; tail and middle deletion need predecessor search (`O(n)`)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Visits each of the `n` nodes once using `do-while` or `count`."
      }
    ],
    "note": "Maintaining a `tail` pointer instead of a `head` pointer is the classic CSLL optimization: it turns `insertBack` from `O(n)` into `O(1)` while keeping `insertFront` and `deleteFront` at `O(1)`."
  },
  "practicalUses": {
    "realWorld": [
      "Operating system round-robin CPU schedulers cycling through ready processes",
      "Turn rotation in multiplayer board and card games",
      "Continuous playlists, digital signage loops, and carousel UI widgets",
      "Token-passing ring networks"
    ],
    "programming": [
      "Cyclic resource pools with forward-only allocation",
      "Fixed-order periodic task runners",
      "Representing polygons/closed contours as sequences of vertices"
    ],
    "competitive": [
      "Josephus problem simulation (small `n * k`)",
      "Cyclic array/list rotation and split problems",
      "Splitting a circular list into two halves (slow/fast pointers)"
    ],
    "interviews": [
      "Insert into a sorted circular linked list (handling wrap-around drop and duplicates)",
      "Detect whether a linked list is circular vs has a lasso cycle",
      "Why storing `tail` instead of `head` makes CSLL operations cleaner and faster"
    ],
    "algorithms": [
      "Round-Robin Scheduling",
      "Floyd's Cycle Detection (slow/fast pointers)",
      "Josephus Elimination"
    ],
    "problems": [
      "LeetCode 708 — Insert into a Sorted Circular Linked List",
      "LeetCode 141 — Linked List Cycle",
      "LeetCode 1823 — Find the Winner of the Circular Game (Josephus)",
      "GeeksforGeeks — Split a Circular Linked List into Two Halves"
    ]
  }
});
