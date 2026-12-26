window.DSA_REGISTER_DS({
  "id": "circular-doubly-linked-lists",
  "num": 9,
  "category": "A",
  "title": "Circular Doubly Linked Lists",
  "shortDesc": "A doubly linked list forming a symmetric bidirectional ring where head->prev points to tail and tail->next points to head — enabling O(1) insert and delete at both ends.",
  "parentRelationship": "Combines **Doubly Linked List (#7)** and **Circular Singly Linked List (#8)**: every node holds both `prev` and `next` pointers, and the two ends connect directly to each other with zero `nullptr` links.",
  "tags": [
    "Linear",
    "Linked",
    "Bidirectional",
    "Circular",
    "O(1) Both Ends"
  ],
  "intro": {
    "what": "A **Circular Doubly Linked List (CDLL)** is a ring of nodes where each node stores `data`, `prev`, and `next`. The first node's `prev` points to the last node (`head->prev == tail`), and the last node's `next` points to the first node (`tail->next == head`).",
    "purpose": "To provide completely symmetric, bidirectional, wrap-around navigation with constant-time insertion and deletion at both the front and back.",
    "whyDeveloped": "A Circular Singly Linked List (#8) still takes `O(n)` to delete its tail or move backward. Adding a `prev` pointer closes the ring in both directions and lets any known node be unlinked in `O(1)` time.",
    "problemSolved": "Gives `O(1)` `insertFront`, `insertBack`, `deleteFront`, `deleteBack`, and `O(1)` deletion of any node pointer — plus effortless forward/backward wrap-around without boundary checks.",
    "whereUsed": [
      "Music/video players supporting both Next and Previous with Repeat-All enabled",
      "Browser tab switching and IDE window cycling (`Alt+Tab` / `Ctrl+Tab`)",
      "Fibonacci heaps (root lists and child lists are circular doubly linked lists)",
      "Operating system task lists (e.g., Linux kernel `struct list_head` uses a circular doubly linked list with a sentinel head)"
    ],
    "whenToUse": [
      "You need cyclic traversal in **both** forward and backward directions",
      "You need `O(1)` insertion and deletion at both head and tail",
      "You splice/merge two lists in `O(1)` time (just swap 4 pointers)",
      "You hold node pointers/handles and must delete or move them in `O(1)`"
    ],
    "whenToAvoid": [
      "Memory per element is tight (stores two pointers per node — 24 bytes on 64-bit for an `int`)",
      "Forward-only traversal suffices (use CSLL #8 to save one pointer per node)",
      "You need fast random indexing or contiguous cache-friendly iteration (use `std::vector` / deque #13)"
    ]
  },
  "internalWorking": {
    "overview": "Only a single `head` pointer is needed because `tail` is always `head->prev`. Inserting before `head` handles both `insertBack` and `insertFront` (the only difference is whether `head` moves backward to point at the newly inserted node). Deleting any node updates its two neighbors symmetrically in 2 assignments.",
    "memoryLayout": "Non-contiguous heap nodes containing `(data, prev, next)`. On 64-bit platforms with alignment, an `int` node typically occupies 24 bytes (4 bytes `int` + 4 padding + 8 `prev` + 8 `next`).",
    "organization": "A symmetric bidirectional cycle. Empty: `head == nullptr`. Single node: `head->next == head && head->prev == head`. Multi-node: for every node `x`, `x->next->prev == x` and `x->prev->next == x`.",
    "accessMechanism": "Sequential forward (`next`) or backward (`prev`) traversal. Head (`head`) and tail (`head->prev`) are `O(1)`. Indexed lookup walks from whichever end is closer (`<= count/2` hops, still `O(n)`).",
    "properties": [
      "Both `head` and `tail` are accessible in `O(1)` from a single `head` pointer",
      "Insert/delete at head AND insert/delete at tail are all strictly `O(1)`",
      "Unlinking any given node pointer is `O(1)` without needing a predecessor scan",
      "Splicing two CDLLs together takes `O(1)` (reconnect 4 pointers)",
      "Four pointers must stay consistent on every mutation — a single missed link breaks reverse integrity"
    ],
    "allocation": "Dynamic heap allocation per node (`new` / `delete`). No resizing or capacity waste, but higher per-node memory and weaker cache locality than arrays.",
    "pointersRefs": "Only `head` (plus `count`) is stored on the list object. Helper methods `insertBefore` and `unlinkAndDelete` centralize the 4-pointer updates so all public CRUD methods share identical, verified pointer invariants.",
    "diagram": "Empty:  head -> nullptr\n\nSingle: head -> [ * | 42 | * ] (prev & next both point to self)\n\nRing (10..50, tail = head->prev = 50):\n     +---------------------------------------------------------------+\n     |                                                               |\n     v     next       next       next       next                     |\n   [10] <-------> [20] <-------> [30] <-------> [40] <-------> [50] -+\n     ^     prev       prev       prev       prev                ^\n     |                                                          |\n    head                                                       tail\n     +----------------------- head->prev -----------------------+"
  },
  "crud": {
    "create": {
      "summary": "All insertions reuse `insertBefore(pos, val)` to wire 4 pointers cleanly while maintaining the bidirectional cycle.",
      "details": [
        "`insertFront(val)` in `O(1)`: insert before `head` and step `head = head->prev`",
        "`insertBack(val)` in `O(1)`: insert before `head` (which places it right after `tail`)",
        "`insertAt(idx, val)` in `O(n)`: locate `nodeAt(idx)` from the nearer end and call `insertBefore`"
      ]
    },
    "read": {
      "summary": "Traverse forward via `next` or backward via `prev`, stopping once you return to the starting node or after `count` steps.",
      "details": [
        "`displayForward()` walks `head -> next` until back at `head`",
        "`displayBackward()` walks `head->prev -> prev` until back at `tail`",
        "`getAt(idx)` chooses forward or backward walk to halve worst-case hops (`<= n/2`)"
      ]
    },
    "update": {
      "summary": "Find the node by value or index and overwrite `data` in place without disturbing `prev` or `next`.",
      "details": [
        "`updateValue(oldVal, newVal)` scans sequentially from `head` (`O(n)`)",
        "`updateAt(idx, newVal)` locates via `nodeAt(idx)` and assigns `data` (`O(n)`)",
        "If a node pointer is already known, updating is `O(1)`"
      ]
    },
    "deleteOp": {
      "summary": "All deletions funnel through `unlinkAndDelete(target)`, handling single-node reset, neighbor relinking, and `head` adjustment.",
      "details": [
        "`deleteFront()` in `O(1)`: unlinks `head` and moves `head` to `head->next`",
        "`deleteBack()` in `O(1)`: unlinks `head->prev` directly — major upgrade over CSLL (#8)",
        "`deleteValue(val)` in `O(n)`: linear search to locate, then `O(1)` unlink"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty CDLL",
        "state": "head = nullptr, count = 0 -> [empty]"
      },
      {
        "step": "2",
        "operation": "insertBack(10, 20, 30, 40, 50)",
        "state": "10 <-> 20 <-> 30 <-> 40 <-> 50 <-> (wrap 10), head=10, tail=50"
      },
      {
        "step": "3",
        "operation": "search(30) & getAt(4)",
        "state": "search(30) = 2, getAt(4) = 50 (walked backward 0 hops from tail)"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "10 <-> 20 <-> 35 <-> 40 <-> 50 <-> (wrap 10), size=5"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "10 <-> 35 <-> 40 <-> 50 <-> (wrap 10), size=4"
      },
      {
        "step": "6",
        "operation": "deleteFront() & deleteBack()",
        "state": "35 <-> 40 <-> (wrap 35), head=35, tail=40, size=2"
      }
    ],
    "specialCases": {
      "summary": "Circular doubly linked lists eliminate `O(n)` tail operations, but have stricter pointer symmetry invariants than singly linked variants.",
      "limitations": [
        {
          "title": "Higher Memory Overhead per Node",
          "explanation": "Every node stores two pointers (`prev` and `next`), typically 16 bytes of overhead on 64-bit systems regardless of payload size.",
          "workaround": "Use CSLL (#8) if reverse traversal and `O(1)` tail delete are not needed, or a ring buffer (#12) for dense primitive storage.",
          "complexity": "O(n) space"
        },
        {
          "title": "4-Pointer Mutation Complexity",
          "explanation": "Forgetting even one `prev`/`next` assignment leaves forward traversal working while corrupting backward traversal.",
          "workaround": "Centralize rewiring in `insertBefore` / `unlinkAndDelete` helpers (or use a dummy sentinel node) and test both forward and backward prints after every mutation.",
          "complexity": "O(1)"
        },
        {
          "title": "Single-Node Self-Loop Edge Case",
          "explanation": "When `count == 1`, `head->prev == head` and `head->next == head`. Running `head = target->next` after deleting `target` creates a dangling pointer.",
          "workaround": "Check `if (count == 1) head = nullptr;` before deleting the sole node.",
          "complexity": "O(1)"
        },
        {
          "title": "Poor Cache Locality & O(n) Random Access",
          "explanation": "Pointer chasing across scattered heap addresses stalls CPU caches and prevents binary search.",
          "workaround": "Use `std::deque` (#13) or `std::vector` (#5) if random indexing or bulk scans dominate.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n};\n\nNode* head = NULL;\n\nvoid insertFront(int val) {\n    Node* n = new Node{val, NULL, NULL};\n    if (head == NULL) {\n        n->prev = n->next = n;\n        head = n;\n        return;\n    }\n    Node* tail = head->prev;\n    n->next = head;\n    n->prev = tail;\n    tail->next = head->prev = n;\n    head = n;\n}\n\nvoid insertBack(int val) {\n    Node* n = new Node{val, NULL, NULL};\n    if (head == NULL) {\n        n->prev = n->next = n;\n        head = n;\n        return;\n    }\n    Node* tail = head->prev;\n    n->next = head;\n    n->prev = tail;\n    tail->next = head->prev = n;\n}\n\nvoid deleteVal(int val) {\n    if (head == NULL) {\n        cout << \"List is empty\" << endl;\n        return;\n    }\n    Node* cur = head;\n    do {\n        if (cur->data == val) {\n            if (cur->next == cur) head = NULL;\n            else {\n                cur->prev->next = cur->next;\n                cur->next->prev = cur->prev;\n                if (cur == head) head = cur->next;\n            }\n            delete cur;\n            cout << \"Deleted: \" << val << endl;\n            return;\n        }\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"Not found: \" << val << endl;\n}\n\nvoid displayForward() {\n    if (head == NULL) {\n        cout << \"List is empty\" << endl;\n        return;\n    }\n    Node* temp = head;\n    cout << \"Forward:  \";\n    do {\n        cout << temp->data << \" <-> \";\n        temp = temp->next;\n    } while (temp != head);\n    cout << \"(head)\" << endl;\n}\n\nvoid displayBackward() {\n    if (head == NULL) return;\n    Node* temp = head->prev;\n    cout << \"Backward: \";\n    do {\n        cout << temp->data << \" <-> \";\n        temp = temp->prev;\n    } while (temp != head->prev);\n    cout << \"(tail)\" << endl;\n}\n\nint main() {\n    insertBack(10); insertBack(20); insertBack(30);\n    insertFront(5);\n    displayForward();\n    displayBackward();\n    deleteVal(5); deleteVal(30); deleteVal(99);\n    displayForward();\n    displayBackward();\n    deleteVal(20); deleteVal(10); deleteVal(10);\n    displayForward();\n    return 0;\n}",
    "scratchOutput": "Forward:  5 <-> 10 <-> 20 <-> 30 <-> (head)\nBackward: 30 <-> 20 <-> 10 <-> 5 <-> (tail)\nDeleted: 5\nDeleted: 30\nNot found: 99\nForward:  10 <-> 20 <-> (head)\nBackward: 20 <-> 10 <-> (tail)\nDeleted: 20\nDeleted: 10\nList is empty\nList is empty",
    "codeSections": [
      {
        "title": "Doubly Linked Ring Node",
        "explanation": "Each node stores `prev` and `next`. Because the ring is circular, `head->prev` always gives the tail node directly in `O(1)` time."
      },
      {
        "title": "O(1) Insert Front & Back",
        "explanation": "Both functions find `tail = head->prev` in constant time and update the four pointers (`n->next`, `n->prev`, `tail->next`, `head->prev`). `insertFront` simply moves `head = n`."
      },
      {
        "title": "Clean Unified deleteVal()",
        "explanation": "Handles empty list, single-node self-loop (`cur->next == cur`), and general unlink (`cur->prev->next = cur->next; cur->next->prev = cur->prev`), updating `head` if needed."
      },
      {
        "title": "Forward & Backward Display",
        "explanation": "Prints the ring in both directions using `do-while` loops to confirm both `next` and `prev` links stay valid after insertions and deletions."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (closest: std::list<T>)",
    "stlNote": "C++17 STL has no circular doubly linked list class. Many real implementations (including libstdc++ `std::list`) actually use a **circular doubly linked list with a sentinel header node** internally! You can emulate wrap-around externally with `std::list` by wrapping `end()` back to `begin()` and `begin()` back to `std::prev(end())`.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a Circular Doubly Linked List in C++ with O(1) insert at front/back, delete by value, and forward/backward traversal.",
      "approach": [
        "Store `data`, `prev`, and `next` in `struct Node` with a single `head` pointer.",
        "Access the tail directly via `head->prev` so no loop is needed for `insertFront` or `insertBack`.",
        "Keep single-node lists pointing to themselves (`n->prev = n; n->next = n`).",
        "In `deleteVal()`, bypass the target node using its `prev` and `next` neighbors and update `head` if the head node is removed."
      ],
      "explanation": [
        {
          "line": "Node* tail = head->prev;",
          "note": "Instant O(1) access to the last node without traversing the list."
        },
        {
          "line": "n->next = head; n->prev = tail; tail->next = n; head->prev = n;",
          "note": "Splices the new node right between `tail` and `head`."
        },
        {
          "line": "cur->prev->next = cur->next; cur->next->prev = cur->prev;",
          "note": "Unlinks `cur` from both directions in two lines."
        },
        {
          "line": "if (cur == head) head = cur->next;",
          "note": "Shifts `head` forward when deleting the first node."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30 back, 5 front",
          "detail": "Forward order is `5 <-> 10 <-> 20 <-> 30`; backward is `30 <-> 20 <-> 10 <-> 5`."
        },
        {
          "step": "Delete 5 (head) and 30 (tail)",
          "detail": "`head` becomes `10` and `10->prev` becomes `20`."
        },
        {
          "step": "Delete 99",
          "detail": "Loops once around the ring and prints `Not found: 99`."
        },
        {
          "step": "Delete 20, 10, then 10 again",
          "detail": "Deletes last node (`head = NULL`), then safely prints `List is empty`."
        }
      ],
      "timeComplexity": "Insert front/back: O(1), Delete by value: O(n), Forward/Backward Display: O(n), Space: O(n)"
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
        "why": "Initialize `head = nullptr` and `count = 0` (populating `n` elements takes `O(n)`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head and tail inserts are `O(1)`; arbitrary index insert walks up to `n/2` hops."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Unordered sequential scan from `head` (no binary search)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head and tail are `O(1)`; arbitrary index walks at most `n/2` steps."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Finding the node takes `O(n)`; writing `data` takes `O(1)`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Head, tail, and known-node deletions are `O(1)`; delete-by-value must search first (`O(n)`)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Forward or backward traversal visits every node once."
      }
    ],
    "note": "In real systems like the Linux kernel (`struct list_head`), adding a dummy sentinel node eliminates `head == nullptr` and `count == 1` branches completely — every insert and delete runs the exact same branchless 4-pointer update."
  },
  "practicalUses": {
    "realWorld": [
      "Media players with Next/Previous track cycling in Repeat-All mode",
      "Window/tab switchers (`Alt+Tab`, `Shift+Alt+Tab`) looping cleanly in both directions",
      "Linux kernel intrusive linked lists (`list_head`) managing processes, timers, and buffers",
      "Image gallery carousels with left/right arrows"
    ],
    "programming": [
      "Fibonacci heap root lists and cascading-cut child lists",
      "Deque implementations supporting `O(1)` push/pop at both ends without reallocation",
      "LRU-style eviction lists when combined with a hash map"
    ],
    "competitive": [
      "Circular cursor navigation / text-editor buffer problems",
      "Simulating bidirectional elimination rings",
      "Merging circular ordered lists in `O(1)` pointer swaps"
    ],
    "interviews": [
      "Compare CSLL vs CDLL trade-offs (tail deletion, reverse traversal, memory overhead)",
      "Design a browser/playlist switcher with wrap-around next & previous",
      "Convert a BST to a sorted Circular Doubly Linked List in-place"
    ],
    "algorithms": [
      "Fibonacci Heap Merge & Decrease-Key",
      "In-order BST to Sorted CDLL Conversion",
      "Constant-Time Ring Splice / Merge"
    ],
    "problems": [
      "LeetCode 426 — Convert Binary Search Tree to Sorted Doubly Linked List",
      "LeetCode 1472 — Design Browser History (doubly linked variant)",
      "LeetCode 460 — LFU Cache (bucketed doubly linked lists)",
      "GeeksforGeeks — Merge Two Circular Doubly Linked Lists"
    ]
  }
});
