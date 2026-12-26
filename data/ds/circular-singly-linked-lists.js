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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <cstddef>\n\nclass CircularSinglyLinkedList {\nprivate:\n    struct Node {\n        int data;\n        Node* next;\n        explicit Node(int val) : data(val), next(nullptr) {}\n    };\n\n    Node* tail;       // tail->next is always head when non-empty\n    std::size_t count;\n\npublic:\n    CircularSinglyLinkedList() : tail(nullptr), count(0) {}\n\n    // Prevent accidental shallow copies causing double-free\n    CircularSinglyLinkedList(const CircularSinglyLinkedList&) = delete;\n    CircularSinglyLinkedList& operator=(const CircularSinglyLinkedList&) = delete;\n\n    ~CircularSinglyLinkedList() {\n        clear();\n    }\n\n    bool empty() const { return count == 0; }\n    std::size_t size() const { return count; }\n\n    void clear() {\n        if (!tail) return;\n        Node* cur = tail->next; // start at head\n        for (std::size_t i = 0; i < count; ++i) {\n            Node* nxt = cur->next;\n            delete cur;\n            cur = nxt;\n        }\n        tail = nullptr;\n        count = 0;\n    }\n\n    // CREATE: Insert at head - O(1)\n    void insertFront(int val) {\n        Node* node = new Node(val);\n        if (!tail) {\n            node->next = node;\n            tail = node;\n        } else {\n            node->next = tail->next;\n            tail->next = node;\n        }\n        ++count;\n    }\n\n    // CREATE: Insert at tail - O(1)\n    void insertBack(int val) {\n        insertFront(val);\n        tail = tail->next; // newly inserted head becomes new tail\n    }\n\n    // CREATE: Insert at 0-based index [0..count] - O(n)\n    void insertAt(std::size_t idx, int val) {\n        if (idx > count) {\n            throw std::out_of_range(\"insertAt: index out of range\");\n        }\n        if (idx == 0) { insertFront(val); return; }\n        if (idx == count) { insertBack(val); return; }\n\n        Node* prev = tail->next; // head\n        for (std::size_t i = 0; i < idx - 1; ++i) {\n            prev = prev->next;\n        }\n        Node* node = new Node(val);\n        node->next = prev->next;\n        prev->next = node;\n        ++count;\n    }\n\n    // READ: Search first occurrence, returns 0-based index or -1 - O(n)\n    int search(int val) const {\n        if (!tail) return -1;\n        Node* cur = tail->next;\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == val) return static_cast<int>(i);\n            cur = cur->next;\n        }\n        return -1;\n    }\n\n    // READ: Access value at 0-based index - O(n)\n    int getAt(std::size_t idx) const {\n        if (idx >= count) {\n            throw std::out_of_range(\"getAt: index out of range\");\n        }\n        Node* cur = tail->next;\n        for (std::size_t i = 0; i < idx; ++i) {\n            cur = cur->next;\n        }\n        return cur->data;\n    }\n\n    // UPDATE: Update first node matching oldVal -> newVal - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        if (!tail) return false;\n        Node* cur = tail->next;\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == oldVal) {\n                cur->data = newVal;\n                return true;\n            }\n            cur = cur->next;\n        }\n        return false;\n    }\n\n    // UPDATE: Update node at 0-based index - O(n)\n    void updateAt(std::size_t idx, int newVal) {\n        if (idx >= count) {\n            throw std::out_of_range(\"updateAt: index out of range\");\n        }\n        Node* cur = tail->next;\n        for (std::size_t i = 0; i < idx; ++i) {\n            cur = cur->next;\n        }\n        cur->data = newVal;\n    }\n\n    // DELETE: Remove head node - O(1)\n    bool deleteFront() {\n        if (!tail) return false;\n        Node* head = tail->next;\n        if (head == tail) {\n            // Single node case\n            delete head;\n            tail = nullptr;\n        } else {\n            tail->next = head->next;\n            delete head;\n        }\n        --count;\n        return true;\n    }\n\n    // DELETE: Remove first node matching val - O(n)\n    bool deleteValue(int val) {\n        if (!tail) return false;\n        Node* prev = tail;\n        Node* cur = tail->next; // head\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == val) {\n                if (count == 1) {\n                    tail = nullptr;\n                } else {\n                    prev->next = cur->next;\n                    if (cur == tail) {\n                        tail = prev; // update tail if last node deleted\n                    }\n                }\n                delete cur;\n                --count;\n                return true;\n            }\n            prev = cur;\n            cur = cur->next;\n        }\n        return false;\n    }\n\n    // READ: Display list showing wrap-around link to head\n    void display() const {\n        if (!tail) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        Node* head = tail->next;\n        Node* cur = head;\n        do {\n            std::cout << cur->data << \" -> \";\n            cur = cur->next;\n        } while (cur != head);\n        std::cout << \"(back to \" << head->data << \") [size=\" << count << \"]\\n\";\n    }\n\n    // Round-robin step demo: print `steps` items starting from head\n    void roundRobin(int steps) const {\n        if (!tail || steps <= 0) {\n            std::cout << \"[no turns]\\n\";\n            return;\n        }\n        Node* cur = tail->next;\n        for (int i = 0; i < steps; ++i) {\n            if (i > 0) std::cout << \" -> \";\n            std::cout << cur->data;\n            cur = cur->next;\n        }\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    CircularSinglyLinkedList list;\n\n    std::cout << \"Initial: \";\n    list.display();\n\n    // CREATE\n    list.insertBack(10);\n    list.insertBack(20);\n    list.insertBack(30);\n    list.insertBack(40);\n    list.insertBack(50);\n    std::cout << \"After inserting 10..50: \";\n    list.display();\n\n    // Insert at front and middle\n    list.insertFront(5);\n    list.insertAt(3, 25);\n    std::cout << \"After insertFront(5) & insertAt(3, 25): \";\n    list.display();\n\n    // READ / SEARCH\n    std::cout << \"Search 30 -> index: \" << list.search(30) << \"\\n\";\n    std::cout << \"Search 99 -> index: \" << list.search(99) << \"\\n\";\n    std::cout << \"getAt(2) -> \" << list.getAt(2) << \"\\n\";\n\n    // UPDATE\n    list.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    list.display();\n\n    // DELETE (middle, head, tail)\n    list.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    list.display();\n\n    list.deleteFront();\n    std::cout << \"After deleteFront(): \";\n    list.display();\n\n    list.deleteValue(50);\n    std::cout << \"After deleteValue(50) [tail]: \";\n    list.display();\n\n    // Round-robin traversal across wrap-around boundary\n    std::cout << \"Round-robin (7 steps): \";\n    list.roundRobin(7);\n\n    // Single-node deletion edge case\n    list.clear();\n    list.insertBack(42);\n    std::cout << \"Single node: \";\n    list.display();\n    list.deleteValue(42);\n    std::cout << \"After deleting only node: \";\n    list.display();\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nAfter inserting 10..50: 10 -> 20 -> 30 -> 40 -> 50 -> (back to 10) [size=5]\nAfter insertFront(5) & insertAt(3, 25): 5 -> 10 -> 20 -> 25 -> 30 -> 40 -> 50 -> (back to 5) [size=7]\nSearch 30 -> index: 4\nSearch 99 -> index: -1\ngetAt(2) -> 20\nAfter updateValue(30, 35): 5 -> 10 -> 20 -> 25 -> 35 -> 40 -> 50 -> (back to 5) [size=7]\nAfter deleteValue(20): 5 -> 10 -> 25 -> 35 -> 40 -> 50 -> (back to 5) [size=6]\nAfter deleteFront(): 10 -> 25 -> 35 -> 40 -> 50 -> (back to 10) [size=5]\nAfter deleteValue(50) [tail]: 10 -> 25 -> 35 -> 40 -> (back to 10) [size=4]\nRound-robin (7 steps): 10 -> 25 -> 35 -> 40 -> 10 -> 25 -> 35\nSingle node: 42 -> (back to 42) [size=1]\nAfter deleting only node: [empty]",
    "codeSections": [
      {
        "title": "Node & Single tail Pointer",
        "explanation": "Keeping only `tail` plus `count` gives instant `O(1)` access to both `tail` and `head` (`tail->next`) without storing a redundant `head` pointer."
      },
      {
        "title": "Memory Safety (Rule of Three)",
        "explanation": "Copy constructor and copy assignment are deleted to stop shallow copies from double-freeing nodes. `clear()` iterates exactly `count` times so it never dereferences a freed `head`."
      },
      {
        "title": "insertFront & insertBack Reuse",
        "explanation": "`insertBack` simply calls `insertFront` and shifts `tail = tail->next`, keeping ring-splicing logic in one bug-free place."
      },
      {
        "title": "Safe deleteValue & deleteFront",
        "explanation": "Handles empty list, single-node self-loop, head deletion, middle deletion, and tail deletion (updating `tail = prev`)."
      },
      {
        "title": "roundRobin Demonstration",
        "explanation": "Advances `cur = cur->next` across the wrap-around boundary seamlessly with zero conditional resets."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (no direct circular list in C++17 STL)",
    "stlNote": "The C++17 STL does not provide a built-in circular singly linked list. The closest container is `std::forward_list<T>` (a linear singly linked list); wrap-around behavior can be emulated by resetting an iterator from `end()` back to `begin()` (or using a `std::vector`/`std::deque` with modulo indexing `i % n`).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
