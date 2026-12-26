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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node;\n    n->data = val;\n    n->next = nullptr;\n    return n;\n}\n\nvoid display(Node* head) {\n    if (!head) { cout << \"List is empty\\n\"; return; }\n    for (Node* curr = head; curr; curr = curr->next) cout << curr->data << \" -> \";\n    cout << \"NULL\\n\";\n}\n\nvoid insertBegin(Node* &head, int val) {\n    Node* n = createNode(val);\n    n->next = head;\n    head = n;\n}\n\nvoid insertEnd(Node* &head, int val) {\n    Node* n = createNode(val);\n    if (!head) { head = n; return; }\n    Node* curr = head;\n    while (curr->next) curr = curr->next;\n    curr->next = n;\n}\n\nvoid insertAtPos(Node* &head, int pos, int val) {\n    if (pos <= 1) { insertBegin(head, val); return; }\n    Node* curr = head;\n    for (int i = 1; i < pos - 1 && curr; i++) curr = curr->next;\n    if (!curr) { cout << \"Invalid position\\n\"; return; }\n    Node* n = createNode(val);\n    n->next = curr->next;\n    curr->next = n;\n}\n\nvoid deleteBegin(Node* &head) {\n    if (!head) { cout << \"List is empty\\n\"; return; }\n    Node* temp = head;\n    head = head->next;\n    delete temp;\n}\n\nvoid deleteEnd(Node* &head) {\n    if (!head) { cout << \"List is empty\\n\"; return; }\n    if (!head->next) { delete head; head = nullptr; return; }\n    Node* curr = head;\n    while (curr->next->next) curr = curr->next;\n    delete curr->next;\n    curr->next = nullptr;\n}\n\nvoid deleteAtPos(Node* &head, int pos) {\n    if (!head || pos < 1) { cout << \"Invalid position\\n\"; return; }\n    if (pos == 1) { deleteBegin(head); return; }\n    Node* curr = head;\n    for (int i = 1; i < pos - 1 && curr->next; i++) curr = curr->next;\n    if (!curr->next) { cout << \"Invalid position\\n\"; return; }\n    Node* temp = curr->next;\n    curr->next = temp->next;\n    delete temp;\n}\n\nint search(Node* head, int key) {\n    int pos = 1;\n    for (Node* curr = head; curr; curr = curr->next, pos++) {\n        if (curr->data == key) return pos;\n    }\n    return -1;\n}\n\nvoid update(Node* head, int pos, int val) {\n    Node* curr = head;\n    for (int i = 1; i < pos && curr; i++) curr = curr->next;\n    if (!curr || pos < 1) { cout << \"Invalid position\\n\"; return; }\n    curr->data = val;\n}\n\nvoid freeList(Node* &head) {\n    while (head) deleteBegin(head);\n}\n\nint main() {\n    Node* head = nullptr;\n    for (int x = 10; x <= 50; x += 10) insertEnd(head, x);\n    cout << \"Initial: \"; display(head);\n\n    insertBegin(head, 5);\n    insertAtPos(head, 3, 15);\n    cout << \"After inserts (5 at head, 15 at pos 3): \"; display(head);\n\n    cout << \"Search 30 -> pos \" << search(head, 30) << \"\\n\";\n    update(head, 4, 25);\n    cout << \"After update pos 4 to 25: \"; display(head);\n\n    deleteBegin(head);\n    deleteEnd(head);\n    deleteAtPos(head, 2);\n    cout << \"After deletes (begin, end, pos 2): \"; display(head);\n\n    freeList(head);\n    return 0;\n}",
    "scratchOutput": "Initial: 10 -> 20 -> 30 -> 40 -> 50 -> NULL\nAfter inserts (5 at head, 15 at pos 3): 5 -> 10 -> 15 -> 20 -> 30 -> 40 -> 50 -> NULL\nSearch 30 -> pos 5\nAfter update pos 4 to 25: 5 -> 10 -> 15 -> 25 -> 30 -> 40 -> 50 -> NULL\nAfter deletes (begin, end, pos 2): 10 -> 25 -> 30 -> 40 -> NULL",
    "codeSections": [
      {
        "title": "Node Creation & Display",
        "explanation": "Each `Node` stores `data` and a `next` pointer. `createNode()` allocates one node on the heap, and `display()` walks until `nullptr`."
      },
      {
        "title": "Insert Begin, End & Position",
        "explanation": "`insertBegin()` updates `head` in O(1). `insertEnd()` walks to the tail. `insertAtPos()` stops at `pos - 1` and splices the new node in (1-based indexing)."
      },
      {
        "title": "Delete Begin, End & Position",
        "explanation": "Each delete helper checks empty/invalid cases, relinks pointers around the target node, and frees it with `delete`."
      },
      {
        "title": "Search, Update & Cleanup",
        "explanation": "`search()` returns the 1-based position or `-1`, `update()` edits a node's value, and `freeList()` deletes every node before exiting."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::forward_list<T>",
    "stlNote": "`std::forward_list<T>` (in `<forward_list>`) is C++'s zero-overhead singly linked list. To save memory, it stores **no `size()`** and **no `tail` pointer**, providing `before_begin()`, `insert_after()`, and `erase_after()` instead.",
    "stlCode": "#include <iostream>\n#include <forward_list>\nusing namespace std;\n\nvoid printList(forward_list<int> &fl) {\n    for (int x : fl) cout << x << \" -> \";\n    cout << \"NULL\\n\";\n}\n\nint main() {\n    forward_list<int> fl = {10, 20, 30, 40, 50};\n    cout << \"Initial: \";\n    printList(fl);\n\n    fl.push_front(5);\n    auto it = fl.begin();\n    advance(it, 1);\n    fl.insert_after(it, 15);\n    cout << \"After inserts: \";\n    printList(fl);\n\n    fl.pop_front();\n    fl.remove(30);\n    cout << \"After pop_front & remove(30): \";\n    printList(fl);\n\n    fl.reverse();\n    cout << \"Reversed: \";\n    printList(fl);\n\n    return 0;\n}",
    "stlOutput": "Initial: 10 -> 20 -> 30 -> 40 -> 50 -> NULL\nAfter inserts: 5 -> 10 -> 15 -> 20 -> 30 -> 40 -> 50 -> NULL\nAfter pop_front & remove(30): 10 -> 15 -> 20 -> 40 -> 50 -> NULL\nReversed: 50 -> 40 -> 20 -> 15 -> 10 -> NULL",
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
    ],
    "codeGuide": {
      "problem": "Implement a singly linked list with node creation, insert (begin/end/position), delete (begin/end/position), search, update, and display.",
      "approach": [
        "Define `struct Node { int data; Node* next; };` and pass `head` by reference (`Node* &head`) when a function can change the first node.",
        "Use 1-based positions for `insertAtPos`, `deleteAtPos`, `search`, and `update`.",
        "Always save the node to delete in `temp`, relink pointers first, and then call `delete temp;`."
      ],
      "explanation": [
        {
          "line": "Node* createNode(int val) { ... }",
          "note": "Allocates a new node and initializes `next` to `nullptr`."
        },
        {
          "line": "n->next = head; head = n;",
          "note": "Prepends a node at the front in O(1)."
        },
        {
          "line": "while (curr->next) curr = curr->next;",
          "note": "Stops at the last node so we can attach a new tail."
        },
        {
          "line": "n->next = curr->next; curr->next = n;",
          "note": "Links new node into the middle without losing the rest of the list."
        },
        {
          "line": "while (curr->next->next) curr = curr->next;",
          "note": "Stops at the second-last node to delete the tail safely."
        },
        {
          "line": "while (head) deleteBegin(head);",
          "note": "Frees every remaining heap node cleanly."
        }
      ],
      "dryRun": [
        {
          "step": "1. Build 10..50",
          "detail": "10 -> 20 -> 30 -> 40 -> 50 -> NULL."
        },
        {
          "step": "2. Inserts",
          "detail": "insertBegin(5) then insertAtPos(3, 15) -> 5 -> 10 -> 15 -> 20 -> 30 -> 40 -> 50 -> NULL."
        },
        {
          "step": "3. Search & Update",
          "detail": "30 is at pos 5; update pos 4 (20) to 25."
        },
        {
          "step": "4. Deletes",
          "detail": "deleteBegin removes 5, deleteEnd removes 50, deleteAtPos(2) removes 15."
        },
        {
          "step": "5. Final List",
          "detail": "10 -> 25 -> 30 -> 40 -> NULL."
        }
      ],
      "timeComplexity": "`insertBegin` and `deleteBegin` are O(1). Insert/delete at end or position, `search`, `update`, and `display` take O(n). Extra space is O(1)."
    },
    "stlGuide": {
      "problem": "Use `std::forward_list` as C++'s built-in singly linked list for front/after insertions, deletions, and reversing.",
      "approach": [
        "Initialize `forward_list<int> fl = {10, 20, 30, 40, 50}`.",
        "Use `push_front()` and `insert_after()` since a singly linked list cannot step backward.",
        "Remove nodes with `pop_front()` and `remove(value)`, then call `reverse()`."
      ],
      "explanation": [
        {
          "line": "fl.push_front(5);",
          "note": "Inserts at the head in O(1)."
        },
        {
          "line": "fl.insert_after(it, 15);",
          "note": "Inserts 15 immediately after iterator `it`."
        },
        {
          "line": "fl.pop_front();",
          "note": "Deletes the head node in O(1)."
        },
        {
          "line": "fl.remove(30);",
          "note": "Deletes all nodes equal to 30 in one O(n) pass."
        },
        {
          "line": "fl.reverse();",
          "note": "Reverses links in place in O(n)."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "10 -> 20 -> 30 -> 40 -> 50 -> NULL."
        },
        {
          "step": "2. Inserts",
          "detail": "push_front(5), advance to 10, insert_after(15) -> 5 -> 10 -> 15 -> 20 -> 30 -> 40 -> 50 -> NULL."
        },
        {
          "step": "3. Deletes",
          "detail": "pop_front removes 5; remove(30) removes 30."
        },
        {
          "step": "4. Reverse",
          "detail": "50 -> 40 -> 20 -> 15 -> 10 -> NULL."
        }
      ],
      "timeComplexity": "`push_front`, `pop_front`, and `insert_after` are O(1). `remove` and `reverse` take O(n) time and O(1) extra space."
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
