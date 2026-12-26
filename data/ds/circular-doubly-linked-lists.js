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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <cstddef>\n\nclass CircularDoublyLinkedList {\nprivate:\n    struct Node {\n        int data;\n        Node* prev;\n        Node* next;\n        explicit Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n    };\n\n    Node* head;       // tail is always head->prev when non-empty\n    std::size_t count;\n\n    // Helper: link a new node directly before `pos`\n    void insertBefore(Node* pos, int val) {\n        Node* node = new Node(val);\n        Node* before = pos->prev;\n        node->prev = before;\n        node->next = pos;\n        before->next = node;\n        pos->prev = node;\n        ++count;\n    }\n\n    // Helper: unlink and delete an existing non-null node\n    void unlinkAndDelete(Node* target) {\n        if (count == 1) {\n            head = nullptr;\n        } else {\n            target->prev->next = target->next;\n            target->next->prev = target->prev;\n            if (target == head) {\n                head = target->next;\n            }\n        }\n        delete target;\n        --count;\n    }\n\n    // Helper: walk from whichever end is closer - still O(n), half the hops\n    Node* nodeAt(std::size_t idx) const {\n        if (idx >= count) {\n            throw std::out_of_range(\"index out of range\");\n        }\n        Node* cur = head;\n        if (idx <= count / 2) {\n            for (std::size_t i = 0; i < idx; ++i) cur = cur->next;\n        } else {\n            cur = head->prev; // start at tail\n            for (std::size_t i = count - 1; i > idx; --i) cur = cur->prev;\n        }\n        return cur;\n    }\n\npublic:\n    CircularDoublyLinkedList() : head(nullptr), count(0) {}\n\n    CircularDoublyLinkedList(const CircularDoublyLinkedList&) = delete;\n    CircularDoublyLinkedList& operator=(const CircularDoublyLinkedList&) = delete;\n\n    ~CircularDoublyLinkedList() {\n        clear();\n    }\n\n    bool empty() const { return count == 0; }\n    std::size_t size() const { return count; }\n\n    void clear() {\n        if (!head) return;\n        Node* cur = head;\n        for (std::size_t i = 0; i < count; ++i) {\n            Node* nxt = cur->next;\n            delete cur;\n            cur = nxt;\n        }\n        head = nullptr;\n        count = 0;\n    }\n\n    // CREATE: Insert at head - O(1)\n    void insertFront(int val) {\n        if (!head) {\n            Node* node = new Node(val);\n            node->next = node;\n            node->prev = node;\n            head = node;\n            count = 1;\n            return;\n        }\n        insertBefore(head, val);\n        head = head->prev; // new node is now head\n    }\n\n    // CREATE: Insert at tail - O(1)\n    void insertBack(int val) {\n        if (!head) {\n            insertFront(val);\n            return;\n        }\n        insertBefore(head, val); // directly before head == after tail\n    }\n\n    // CREATE: Insert at 0-based index [0..count] - O(n)\n    void insertAt(std::size_t idx, int val) {\n        if (idx > count) {\n            throw std::out_of_range(\"insertAt: index out of range\");\n        }\n        if (idx == 0) { insertFront(val); return; }\n        if (idx == count) { insertBack(val); return; }\n        insertBefore(nodeAt(idx), val);\n    }\n\n    // READ: Search first occurrence, returns index or -1 - O(n)\n    int search(int val) const {\n        if (!head) return -1;\n        Node* cur = head;\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == val) return static_cast<int>(i);\n            cur = cur->next;\n        }\n        return -1;\n    }\n\n    // READ: Access by index - O(n)\n    int getAt(std::size_t idx) const {\n        return nodeAt(idx)->data;\n    }\n\n    // UPDATE: Update first matching value - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        if (!head) return false;\n        Node* cur = head;\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == oldVal) {\n                cur->data = newVal;\n                return true;\n            }\n            cur = cur->next;\n        }\n        return false;\n    }\n\n    // UPDATE: Update at index - O(n)\n    void updateAt(std::size_t idx, int newVal) {\n        nodeAt(idx)->data = newVal;\n    }\n\n    // DELETE: Remove head - O(1)\n    bool deleteFront() {\n        if (!head) return false;\n        unlinkAndDelete(head);\n        return true;\n    }\n\n    // DELETE: Remove tail - O(1)\n    bool deleteBack() {\n        if (!head) return false;\n        unlinkAndDelete(head->prev);\n        return true;\n    }\n\n    // DELETE: Remove first matching value - O(n)\n    bool deleteValue(int val) {\n        if (!head) return false;\n        Node* cur = head;\n        for (std::size_t i = 0; i < count; ++i) {\n            if (cur->data == val) {\n                unlinkAndDelete(cur);\n                return true;\n            }\n            cur = cur->next;\n        }\n        return false;\n    }\n\n    // READ: Forward display\n    void displayForward() const {\n        if (!head) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        Node* cur = head;\n        do {\n            std::cout << cur->data;\n            cur = cur->next;\n            if (cur != head) std::cout << \" <-> \";\n        } while (cur != head);\n        std::cout << \" <-> (wrap to \" << head->data << \") [size=\" << count << \"]\\n\";\n    }\n\n    // READ: Backward display starting from tail\n    void displayBackward() const {\n        if (!head) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        Node* tail = head->prev;\n        Node* cur = tail;\n        do {\n            std::cout << cur->data;\n            cur = cur->prev;\n            if (cur != tail) std::cout << \" <-> \";\n        } while (cur != tail);\n        std::cout << \" <-> (wrap to \" << tail->data << \") [size=\" << count << \"]\\n\";\n    }\n};\n\nint main() {\n    CircularDoublyLinkedList list;\n\n    std::cout << \"Initial: \";\n    list.displayForward();\n\n    // CREATE\n    list.insertBack(10);\n    list.insertBack(20);\n    list.insertBack(30);\n    list.insertBack(40);\n    list.insertBack(50);\n    std::cout << \"Forward (10..50): \";\n    list.displayForward();\n    std::cout << \"Backward (50..10): \";\n    list.displayBackward();\n\n    // Insert front & middle\n    list.insertFront(5);\n    list.insertAt(3, 25);\n    std::cout << \"After insertFront(5) & insertAt(3, 25): \";\n    list.displayForward();\n\n    // READ / SEARCH\n    std::cout << \"Search 30 -> index: \" << list.search(30) << \"\\n\";\n    std::cout << \"getAt(4) -> \" << list.getAt(4) << \"\\n\";\n\n    // UPDATE\n    list.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    list.displayForward();\n\n    // DELETE (middle, front, back)\n    list.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    list.displayForward();\n\n    list.deleteFront();\n    std::cout << \"After deleteFront(): \";\n    list.displayForward();\n\n    list.deleteBack();\n    std::cout << \"After deleteBack() [O(1) tail delete]: \";\n    list.displayForward();\n\n    std::cout << \"Backward check: \";\n    list.displayBackward();\n\n    // Single-node edge case\n    list.clear();\n    list.insertFront(99);\n    std::cout << \"Single node: \";\n    list.displayForward();\n    list.deleteBack();\n    std::cout << \"After deleteBack() on single node: \";\n    list.displayForward();\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nForward (10..50): 10 <-> 20 <-> 30 <-> 40 <-> 50 <-> (wrap to 10) [size=5]\nBackward (50..10): 50 <-> 40 <-> 30 <-> 20 <-> 10 <-> (wrap to 50) [size=5]\nAfter insertFront(5) & insertAt(3, 25): 5 <-> 10 <-> 20 <-> 25 <-> 30 <-> 40 <-> 50 <-> (wrap to 5) [size=7]\nSearch 30 -> index: 4\ngetAt(4) -> 30\nAfter updateValue(30, 35): 5 <-> 10 <-> 20 <-> 25 <-> 35 <-> 40 <-> 50 <-> (wrap to 5) [size=7]\nAfter deleteValue(20): 5 <-> 10 <-> 25 <-> 35 <-> 40 <-> 50 <-> (wrap to 5) [size=6]\nAfter deleteFront(): 10 <-> 25 <-> 35 <-> 40 <-> 50 <-> (wrap to 10) [size=5]\nAfter deleteBack() [O(1) tail delete]: 10 <-> 25 <-> 35 <-> 40 <-> (wrap to 10) [size=4]\nBackward check: 40 <-> 35 <-> 25 <-> 10 <-> (wrap to 40) [size=4]\nSingle node: 99 <-> (wrap to 99) [size=1]\nAfter deleteBack() on single node: [empty]",
    "codeSections": [
      {
        "title": "Centralized insertBefore / unlinkAndDelete Helpers",
        "explanation": "Putting all 4-pointer mutations inside two private helpers eliminates duplication and guarantees `x->next->prev == x` across front, back, and middle operations."
      },
      {
        "title": "Bidirectional nodeAt(idx) Optimization",
        "explanation": "Walks forward from `head` when `idx <= count/2`, and backward from `head->prev` otherwise — cutting worst-case hops in half (still `O(n)`)."
      },
      {
        "title": "O(1) deleteBack()",
        "explanation": "Unlike CSLL (#8), deleting the tail simply unlinks `head->prev` directly in constant time with no predecessor loop."
      },
      {
        "title": "Dual Forward & Backward Verification",
        "explanation": "`main()` displays both forward and backward traversals to verify that both `next` and `prev` links remain intact after every update and deletion."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (closest: std::list<T>)",
    "stlNote": "C++17 STL has no circular doubly linked list class. Many real implementations (including libstdc++ `std::list`) actually use a **circular doubly linked list with a sentinel header node** internally! You can emulate wrap-around externally with `std::list` by wrapping `end()` back to `begin()` and `begin()` back to `std::prev(end())`.",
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
