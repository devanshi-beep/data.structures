window.DSA_REGISTER_DS({
  "id": "circular-doubly-linked-lists",
  "num": 9,
  "category": "A",
  "title": "Circular Doubly Linked Lists",
  "shortDesc": "A doubly linked list where head.prev points to tail and tail.next points to head, forming a two-way ring.",
  "intro": {
    "what": "A **Circular Doubly Linked List (CDLL)** is a ring of nodes where each node stores `data`, `prev`, and `next`. The last node's `next` points back to `head`, and `head`'s `prev` points back to `tail`.",
    "howItWorks": "Because the ring is symmetric in both directions, keeping only a `head` pointer provides instant `O(1)` access to the tail via `head->prev`. Inserting at either end updates four pointers around the seam between `head` and `tail`. Deleting any node whose pointer is already known takes `O(1)` with zero searching.",
    "characteristics": [
      "Supports `O(1)` access to both `head` and `tail` (`head->prev`) using a single `head` pointer.",
      "Supports `O(1)` insertion at front/back and `O(1)` deletion given a node pointer.",
      "Can be traversed smoothly forward via `next` or backward via `prev` from any node.",
      "Uses two pointers per node (`prev` and `next`), doubling link memory compared to CSLL.",
      "Single-node invariant requires `head->next == head` and `head->prev == head`."
    ],
    "whenUsed": "Use a circular doubly linked list when you need cyclic traversal in both directions—such as image carousels, undo/redo or tab switchers, media players with next/previous repeat, or deques and task schedulers requiring `O(1)` removal from anywhere given a node pointer."
  },
  "algorithms": [
    {
      "name": "Insert Front & End",
      "explanation": "If the list is empty, create a self-linked node (`node->next = node->prev = node`) and set `head = node`. Otherwise grab `tail = head->prev` and splice `node` between `tail` and `head` in `O(1)`. For `insertFront`, simply update `head = node` afterward.",
      "pseudocode": "insertEnd(head, val):\n  node = new Node(val)\n  if head == null:\n    node.next = node.prev = node\n    head = node\n  else:\n    tail = head.prev\n    node.next = head\n    node.prev = tail\n    tail.next = node\n    head.prev = node\n\ninsertFront(head, val):\n  insertEnd(head, val)\n  head = head.prev",
      "timeComplexity": "O(1)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Delete Node",
      "explanation": "Locate the node matching `target` by traversing from `head`. If it is the only node (`cur->next == cur`), set `head = nullptr`. Otherwise reconnect its neighbors directly with `cur->prev->next = cur->next` and `cur->next->prev = cur->prev`, advancing `head` if `cur == head`, then free `cur`.",
      "pseudocode": "deleteValue(head, target):\n  if head == null: return false\n  cur = head\n  do:\n    if cur.data == target:\n      if cur.next == cur: head = null\n      else:\n        cur.prev.next = cur.next\n        cur.next.prev = cur.prev\n        if cur == head: head = cur.next\n      delete cur\n      return true\n    cur = cur.next\n  while cur != head\n  return false",
      "timeComplexity": "O(n) by value, O(1) by pointer",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Bidirectional Ring Traversal",
      "explanation": "Walk forward by starting at `head` and following `cur = cur->next` until returning to `head`. Walk backward by starting at `tail = head->prev` and following `cur = cur->prev` until returning to `tail`. A `do-while` loop ensures every node is visited once in either direction.",
      "pseudocode": "traverseForward(head):\n  if head == null: return\n  cur = head\n  do:\n    print(cur.data)\n    cur = cur.next\n  while cur != head\n\ntraverseBackward(head):\n  if head == null: return\n  tail = head.prev\n  cur = tail\n  do:\n    print(cur.data)\n    cur = cur.prev\n  while cur != tail",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Insert Front & End",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nvoid insertEnd(Node*& head, int val) {\n    Node* node = new Node(val);\n    if (!head) {\n        node->next = node->prev = node;\n        head = node;\n        return;\n    }\n    Node* tail = head->prev;\n    node->next = head;\n    node->prev = tail;\n    tail->next = node;\n    head->prev = node;\n}\n\nvoid insertFront(Node*& head, int val) {\n    insertEnd(head, val);\n    head = head->prev;\n}\n\nvoid printRing(Node* head) {\n    if (!head) { cout << \"empty\\n\"; return; }\n    Node* cur = head;\n    do {\n        cout << cur->data << \" <-> \";\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"(head \" << head->data << \")\\n\";\n}\n\nvoid freeRing(Node*& head) {\n    if (!head) return;\n    Node* cur = head;\n    head->prev->next = nullptr;\n    while (cur) {\n        Node* nxt = cur->next;\n        delete cur;\n        cur = nxt;\n    }\n    head = nullptr;\n}\n\nint main() {\n    Node* head = nullptr;\n    insertEnd(head, 20);\n    insertEnd(head, 30);\n    insertFront(head, 10);\n    insertEnd(head, 40);\n    printRing(head);\n    cout << \"Head: \" << head->data << \", Tail: \" << head->prev->data << \"\\n\";\n    freeRing(head);\n    return 0;\n}",
      "output": "10 <-> 20 <-> 30 <-> 40 <-> (head 10)\nHead: 10, Tail: 40"
    },
    {
      "name": "Delete Node",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nvoid insertEnd(Node*& head, int val) {\n    Node* node = new Node(val);\n    if (!head) {\n        node->next = node->prev = node;\n        head = node;\n    } else {\n        Node* tail = head->prev;\n        node->next = head;\n        node->prev = tail;\n        tail->next = node;\n        head->prev = node;\n    }\n}\n\nbool deleteNode(Node*& head, int target) {\n    if (!head) return false;\n    Node* cur = head;\n    do {\n        if (cur->data == target) {\n            if (cur->next == cur) head = nullptr;\n            else {\n                cur->prev->next = cur->next;\n                cur->next->prev = cur->prev;\n                if (cur == head) head = cur->next;\n            }\n            delete cur;\n            return true;\n        }\n        cur = cur->next;\n    } while (cur != head);\n    return false;\n}\n\nvoid printRing(Node* head) {\n    if (!head) { cout << \"empty\\n\"; return; }\n    Node* cur = head;\n    do {\n        cout << cur->data << \" \";\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"\\n\";\n}\n\nint main() {\n    Node* head = nullptr;\n    for (int x : {10, 20, 30, 40}) insertEnd(head, x);\n    cout << \"Initial: \"; printRing(head);\n    deleteNode(head, 10);\n    cout << \"Delete 10 (head): \"; printRing(head);\n    deleteNode(head, 30);\n    cout << \"Delete 30 (mid): \"; printRing(head);\n    deleteNode(head, 40);\n    deleteNode(head, 20);\n    cout << \"After deleting rest: \"; printRing(head);\n    return 0;\n}",
      "output": "Initial: 10 20 30 40 \nDelete 10 (head): 20 30 40 \nDelete 30 (mid): 20 40 \nAfter deleting rest: empty"
    },
    {
      "name": "Bidirectional Ring Traversal",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nvoid insertEnd(Node*& head, int val) {\n    Node* node = new Node(val);\n    if (!head) {\n        node->next = node->prev = node;\n        head = node;\n    } else {\n        Node* tail = head->prev;\n        node->next = head;\n        node->prev = tail;\n        tail->next = node;\n        head->prev = node;\n    }\n}\n\nvoid printForward(Node* head) {\n    if (!head) return;\n    Node* cur = head;\n    do {\n        cout << cur->data << \" \";\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"\\n\";\n}\n\nvoid printBackward(Node* head) {\n    if (!head) return;\n    Node* tail = head->prev;\n    Node* cur = tail;\n    do {\n        cout << cur->data << \" \";\n        cur = cur->prev;\n    } while (cur != tail);\n    cout << \"\\n\";\n}\n\nvoid freeRing(Node*& head) {\n    if (!head) return;\n    head->prev->next = nullptr;\n    while (head) {\n        Node* nxt = head->next;\n        delete head;\n        head = nxt;\n    }\n}\n\nint main() {\n    Node* head = nullptr;\n    for (int x : {10, 20, 30, 40, 50}) insertEnd(head, x);\n    cout << \"Forward:  \"; printForward(head);\n    cout << \"Backward: \"; printBackward(head);\n    freeRing(head);\n    return 0;\n}",
      "output": "Forward:  10 20 30 40 50 \nBackward: 50 40 30 20 10 "
    }
  ],
  "problems": [
    {
      "name": "Binary Tree to CDLL",
      "description": "Convert a binary tree in-place into a circular doubly linked list following inorder traversal order.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/binary-tree-to-cdll/1"
    },
    {
      "name": "Design Linked List",
      "description": "Implement a linked list supporting get, addAtHead, addAtTail, addAtIndex, and deleteAtIndex operations.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-linked-list/"
    },
    {
      "name": "Design Circular Deque",
      "description": "Implement a bounded circular double-ended queue supporting insertions and deletions at both ends in `O(1)`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-circular-deque/"
    },
    {
      "name": "Design Browser History",
      "description": "Model browser back, forward, and visit navigation using doubly linked nodes or a dynamic list.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-browser-history/"
    }
  ]
});
