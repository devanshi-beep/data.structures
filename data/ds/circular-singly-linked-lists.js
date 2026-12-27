window.DSA_REGISTER_DS({
  "id": "circular-singly-linked-lists",
  "num": 8,
  "category": "A",
  "title": "Circular Singly Linked Lists",
  "shortDesc": "A singly linked list whose last node points back to the head, forming a closed one-way ring.",
  "intro": {
    "what": "A **Circular Singly Linked List (CSLL)** is a chain of nodes where each node holds a value and a single `next` pointer, and the last node points back to the first node (`tail->next == head`) instead of `nullptr`.",
    "howItWorks": "Keeping only a `tail` pointer gives instant `O(1)` access to both the back (`tail`) and the front (`tail->next`). When empty, `tail == nullptr`; with one node, `tail->next == tail`. Because there is no `nullptr` terminator, traversal stops when the pointer loops back to its starting node using a `do-while` loop.",
    "characteristics": [
      "No `nullptr` end sentinel — every node's `next` points to another valid node in the ring.",
      "A single `tail` pointer supports `O(1)` front insertion, back insertion, and front deletion.",
      "Forward-only traversal can start from any node and still visit every element.",
      "Using `while (cur != nullptr)` causes an infinite loop; always stop when returning to `head`.",
      "Deleting `tail` itself takes `O(n)` because its predecessor must be found by walking the ring."
    ],
    "whenUsed": "Use a circular singly linked list when processing naturally wraps around in one direction—such as round-robin CPU scheduling, turn-based multiplayer games, repeating playlists, or simulations like the Josephus problem—and you want minimal per-node memory (one pointer)."
  },
  "algorithms": [
    {
      "name": "Insert & Traverse Ring",
      "explanation": "Maintain a `tail` pointer so appending at the back (`insertBack`) and prepending at the front (`insertFront`) both run in `O(1)`. If the list is empty, the new node points to itself. To traverse, start at `head = tail->next` and advance in a `do-while` loop until returning to `head`.",
      "pseudocode": "insertBack(tail, val):\n  node = new Node(val)\n  if tail == null:\n    node.next = node\n    tail = node\n  else:\n    node.next = tail.next\n    tail.next = node\n    tail = node\n\ntraverse(tail):\n  if tail == null: return\n  cur = tail.next\n  do:\n    print(cur.data)\n    cur = cur.next\n  while cur != tail.next",
      "timeComplexity": "O(1) insert, O(n) traverse",
      "spaceComplexity": "O(1) aux"
    },
    {
      "name": "Delete Node by Value",
      "explanation": "Track `prev = tail` and `cur = tail->next` (the head). Walk one full cycle looking for `target`. If found, bypass it with `prev->next = cur->next`. If it was the only node, set `tail = nullptr`; if it was `tail`, move `tail = prev`. Free the unlinked node.",
      "pseudocode": "deleteValue(tail, target):\n  if tail == null: return false\n  prev = tail\n  cur = tail.next\n  do:\n    if cur.data == target:\n      if cur == prev: tail = null\n      else:\n        prev.next = cur.next\n        if cur == tail: tail = prev\n      delete cur\n      return true\n    prev = cur\n    cur = cur.next\n  while cur != tail.next\n  return false",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Josephus Problem Simulation",
      "explanation": "Build a ring of `n` people numbered `1` to `n`. Starting before person `1`, repeatedly advance `k - 1` steps, remove and print the `k`-th person by rewiring `prev->next = cur->next`, and continue until a single survivor remains (`cur->next == cur`).",
      "pseudocode": "josephus(n, k):\n  build ring 1..n with tail pointing to n\n  prev = tail, cur = tail.next\n  while cur != cur.next:\n    for i = 1 to k - 1:\n      prev = cur\n      cur = cur.next\n    prev.next = cur.next\n    record cur.data and delete cur\n    cur = prev.next\n  return cur.data",
      "timeComplexity": "O(n * k)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Traverse Ring",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n    Node(int val) : data(val), next(nullptr) {}\n};\n\nvoid insertFront(Node*& tail, int val) {\n    Node* node = new Node(val);\n    if (!tail) {\n        node->next = node;\n        tail = node;\n        return;\n    }\n    node->next = tail->next;\n    tail->next = node;\n}\n\nvoid insertBack(Node*& tail, int val) {\n    insertFront(tail, val);\n    tail = tail->next;\n}\n\nvoid printRing(Node* tail) {\n    if (!tail) { cout << \"empty\\n\"; return; }\n    Node* head = tail->next;\n    Node* cur = head;\n    do {\n        cout << cur->data << \" -> \";\n        cur = cur->next;\n    } while (cur != head);\n    cout << \"(back to \" << head->data << \")\\n\";\n}\n\nvoid freeRing(Node*& tail) {\n    if (!tail) return;\n    Node* cur = tail->next;\n    tail->next = nullptr;\n    while (cur) {\n        Node* nxt = cur->next;\n        delete cur;\n        cur = nxt;\n    }\n    tail = nullptr;\n}\n\nint main() {\n    Node* tail = nullptr;\n    insertBack(tail, 20);\n    insertBack(tail, 30);\n    insertFront(tail, 10);\n    insertBack(tail, 40);\n    printRing(tail);\n    cout << \"Head: \" << tail->next->data << \", Tail: \" << tail->data << \"\\n\";\n    freeRing(tail);\n    return 0;\n}",
      "output": "10 -> 20 -> 30 -> 40 -> (back to 10)\nHead: 10, Tail: 40"
    },
    {
      "name": "Delete Node by Value",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n    Node(int val) : data(val), next(nullptr) {}\n};\n\nvoid pushBack(Node*& tail, int val) {\n    Node* node = new Node(val);\n    if (!tail) {\n        node->next = node;\n        tail = node;\n    } else {\n        node->next = tail->next;\n        tail->next = node;\n        tail = node;\n    }\n}\n\nbool deleteByValue(Node*& tail, int target) {\n    if (!tail) return false;\n    Node* prev = tail;\n    Node* cur = tail->next;\n    Node* head = tail->next;\n    do {\n        if (cur->data == target) {\n            if (cur == prev) tail = nullptr;\n            else {\n                prev->next = cur->next;\n                if (cur == tail) tail = prev;\n            }\n            delete cur;\n            return true;\n        }\n        prev = cur;\n        cur = cur->next;\n    } while (cur != head);\n    return false;\n}\n\nvoid printRing(Node* tail) {\n    if (!tail) { cout << \"empty\\n\"; return; }\n    Node* cur = tail->next;\n    do {\n        cout << cur->data << \" \";\n        cur = cur->next;\n    } while (cur != tail->next);\n    cout << \"\\n\";\n}\n\nint main() {\n    Node* tail = nullptr;\n    for (int x : {10, 20, 30, 40}) pushBack(tail, x);\n    cout << \"Initial: \"; printRing(tail);\n    deleteByValue(tail, 10);\n    cout << \"Delete 10 (head): \"; printRing(tail);\n    deleteByValue(tail, 40);\n    cout << \"Delete 40 (tail): \"; printRing(tail);\n    deleteByValue(tail, 20);\n    deleteByValue(tail, 30);\n    cout << \"After deleting rest: \"; printRing(tail);\n    return 0;\n}",
      "output": "Initial: 10 20 30 40 \nDelete 10 (head): 20 30 40 \nDelete 40 (tail): 20 30 \nAfter deleting rest: empty"
    },
    {
      "name": "Josephus Problem Simulation",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int id;\n    Node* next;\n    Node(int x) : id(x), next(nullptr) {}\n};\n\nint josephus(int n, int k) {\n    Node* tail = nullptr;\n    for (int i = 1; i <= n; ++i) {\n        Node* node = new Node(i);\n        if (!tail) {\n            node->next = node;\n            tail = node;\n        } else {\n            node->next = tail->next;\n            tail->next = node;\n            tail = node;\n        }\n    }\n\n    Node* prev = tail;\n    Node* cur = tail->next;\n    cout << \"Eliminated: \";\n    while (cur != cur->next) {\n        for (int step = 1; step < k; ++step) {\n            prev = cur;\n            cur = cur->next;\n        }\n        cout << cur->id << \" \";\n        prev->next = cur->next;\n        delete cur;\n        cur = prev->next;\n    }\n    cout << \"\\n\";\n    int winner = cur->id;\n    delete cur;\n    return winner;\n}\n\nint main() {\n    int n = 7, k = 3;\n    int winner = josephus(n, k);\n    cout << \"Winner (n=\" << n << \", k=\" << k << \"): \" << winner << \"\\n\";\n    return 0;\n}",
      "output": "Eliminated: 3 6 2 7 5 1 \nWinner (n=7, k=3): 4"
    }
  ],
  "problems": [
    {
      "name": "Check if Linked List is Circular",
      "description": "Determine whether a given singly linked list loops back to its head node instead of ending at `NULL`.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/check-if-circular-linked-list/1"
    },
    {
      "name": "Split Linked List Into Halves",
      "description": "Split a circular singly linked list into two separate circular lists using slow and fast pointers.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/split-a-circular-linked-list/1"
    },
    {
      "name": "Insert in Sorted Circular Linked List",
      "description": "Insert a new value into an ascending circular linked list while preserving both sorted order and circularity.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/sorted-insert-for-circular-linked-list/1"
    },
    {
      "name": "Find the Winner of the Circular Game",
      "description": "Simulate the Josephus elimination game with `n` friends in a circle counting `k` steps each round.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-winner-of-the-circular-game/"
    }
  ]
});
