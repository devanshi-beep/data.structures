window.DSA_REGISTER_DS({
  "id": "doubly-linked-lists",
  "num": 7,
  "category": "A",
  "title": "Doubly Linked Lists",
  "shortDesc": "A chain of nodes with both prev and next pointers enabling bidirectional traversal and O(1) updates at both ends.",
  "intro": {
    "what": "A doubly linked list (DLL) connects nodes in both directions: every node stores a value, a pointer to the next node, and a pointer to the previous node.",
    "howItWorks": "Maintaining both head and tail pointers lets insertions and deletions happen in O(1) at either end. Given any node pointer, it can be removed in O(1) by directly linking its prev and next neighbors.",
    "characteristics": [
      "Supports forward (head to tail) and backward (tail to head) traversal",
      "O(1) insertion and deletion at both front and back",
      "O(1) deletion when given a direct pointer to the node",
      "Uses extra memory per node for the second pointer (prev)"
    ],
    "whenUsed": "Use doubly linked lists when you need backward navigation or O(1) removal from the middle with a node reference, such as in LRU caches, browser history, and undo/redo stacks."
  },
  "algorithms": [
    {
      "name": "Insert & Delete (Front/End)",
      "explanation": "Updates head, tail, prev, and next pointers to add or remove nodes at either end of the list in constant time while handling empty and single-node edge cases.",
      "pseudocode": "pushFront(val): link new node before head; update head (and tail if empty)\npushBack(val): link new node after tail; update tail (and head if empty)\npopFront(): advance head to head.next; clear new head.prev\npopBack(): move tail to tail.prev; clear new tail.next",
      "timeComplexity": "O(1)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Reverse DLL",
      "explanation": "Traverses every node once, swapping its prev and next pointers, then swaps the list's head and tail pointers.",
      "pseudocode": "curr = head\nwhile curr != null:\n    swap(curr.prev, curr.next)\n    curr = curr.prev\nswap(head, tail)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Search & Display Both Ways",
      "explanation": "Searches linearly from head for a target value and traverses forward using next pointers and backward using prev pointers.",
      "pseudocode": "forward: follow curr = curr.next from head until null\nbackward: follow curr = curr.prev from tail until null\nsearch(target): walk from head, return index on match or -1",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Delete (Front/End)",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nstruct DoublyList {\n    Node* head = nullptr;\n    Node* tail = nullptr;\n\n    void pushFront(int val) {\n        Node* node = new Node(val);\n        if (!head) { head = tail = node; return; }\n        node->next = head;\n        head->prev = node;\n        head = node;\n    }\n\n    void pushBack(int val) {\n        Node* node = new Node(val);\n        if (!tail) { head = tail = node; return; }\n        tail->next = node;\n        node->prev = tail;\n        tail = node;\n    }\n\n    void popFront() {\n        if (!head) return;\n        Node* temp = head;\n        head = head->next;\n        if (head) head->prev = nullptr; else tail = nullptr;\n        delete temp;\n    }\n\n    void popBack() {\n        if (!tail) return;\n        Node* temp = tail;\n        tail = tail->prev;\n        if (tail) tail->next = nullptr; else head = nullptr;\n        delete temp;\n    }\n\n    void print() const {\n        for (Node* c = head; c; c = c->next) cout << c->data << (c->next ? \" <-> \" : \"\");\n        cout << endl;\n    }\n    ~DoublyList() { while (head) popFront(); }\n};\n\nint main() {\n    DoublyList dll;\n    dll.pushFront(20);\n    dll.pushFront(10);\n    dll.pushBack(30);\n    dll.pushBack(40);\n    cout << \"After pushes: \"; dll.print();\n    dll.popFront();\n    dll.popBack();\n    cout << \"After pops:   \"; dll.print();\n    return 0;\n}",
      "output": "After pushes: 10 <-> 20 <-> 30 <-> 40\nAfter pops:   20 <-> 30"
    },
    {
      "name": "Reverse DLL",
      "code": "#include <iostream>\n#include <utility>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nvoid reverseDLL(Node*& head, Node*& tail) {\n    Node* curr = head;\n    while (curr) {\n        swap(curr->prev, curr->next);\n        curr = curr->prev;\n    }\n    swap(head, tail);\n}\n\nvoid printForward(Node* head) {\n    for (Node* curr = head; curr; curr = curr->next) {\n        cout << curr->data << (curr->next ? \" <-> \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    Node* n1 = new Node(1);\n    Node* n2 = new Node(2);\n    Node* n3 = new Node(3);\n    Node* n4 = new Node(4);\n    n1->next = n2; n2->prev = n1;\n    n2->next = n3; n3->prev = n2;\n    n3->next = n4; n4->prev = n3;\n    Node* head = n1;\n    Node* tail = n4;\n\n    cout << \"Original: \";\n    printForward(head);\n    reverseDLL(head, tail);\n    cout << \"Reversed: \";\n    printForward(head);\n\n    while (head) {\n        Node* temp = head;\n        head = head->next;\n        delete temp;\n    }\n    return 0;\n}",
      "output": "Original: 1 <-> 2 <-> 3 <-> 4\nReversed: 4 <-> 3 <-> 2 <-> 1"
    },
    {
      "name": "Search & Display Both Ways",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* prev;\n    Node* next;\n    Node(int val) : data(val), prev(nullptr), next(nullptr) {}\n};\n\nint searchDLL(Node* head, int target) {\n    int index = 0;\n    for (Node* curr = head; curr; curr = curr->next, index++) {\n        if (curr->data == target) {\n            return index;\n        }\n    }\n    return -1;\n}\n\nvoid displayBothWays(Node* head, Node* tail) {\n    cout << \"Forward:  \";\n    for (Node* curr = head; curr; curr = curr->next) {\n        cout << curr->data << (curr->next ? \" -> \" : \"\");\n    }\n    cout << endl;\n    cout << \"Backward: \";\n    for (Node* curr = tail; curr; curr = curr->prev) {\n        cout << curr->data << (curr->prev ? \" -> \" : \"\");\n    }\n    cout << endl;\n}\n\nint main() {\n    Node* n1 = new Node(15);\n    Node* n2 = new Node(25);\n    Node* n3 = new Node(35);\n    n1->next = n2; n2->prev = n1;\n    n2->next = n3; n3->prev = n2;\n\n    displayBothWays(n1, n3);\n    cout << \"Index of 25: \" << searchDLL(n1, 25) << endl;\n    cout << \"Index of 99: \" << searchDLL(n1, 99) << endl;\n\n    delete n1; delete n2; delete n3;\n    return 0;\n}",
      "output": "Forward:  15 -> 25 -> 35\nBackward: 35 -> 25 -> 15\nIndex of 25: 1\nIndex of 99: -1"
    }
  ],
  "problems": [
    {
      "name": "Design Linked List",
      "description": "Design and implement a singly or doubly linked list supporting get, add, and delete operations.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-linked-list/"
    },
    {
      "name": "Flatten a Multilevel Doubly Linked List",
      "description": "Flatten a multilevel doubly linked list with child pointers into a single-level doubly linked list.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/flatten-a-multilevel-doubly-linked-list/"
    },
    {
      "name": "LRU Cache",
      "description": "Build a Least Recently Used cache with O(1) get and put using a hash map and doubly linked list.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lru-cache/"
    },
    {
      "name": "Reverse a Doubly Linked List",
      "description": "Reverse a doubly linked list in place by swapping every node's prev and next pointers.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/reverse-a-doubly-linked-list/1"
    }
  ]
});
