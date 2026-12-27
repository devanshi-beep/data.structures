window.DSA_REGISTER_DS({
  "id": "singly-linked-lists",
  "num": 6,
  "category": "A",
  "title": "Singly Linked Lists",
  "shortDesc": "A chain of nodes where each node stores a value and a pointer to the next node.",
  "intro": {
    "what": "A singly linked list stores elements in separate heap-allocated nodes connected by one-way pointers. The list is accessed starting from a head pointer.",
    "howItWorks": "Each node holds a data field and a next pointer pointing to the following node (or nullptr at the tail). Inserting or removing at the front only updates a pointer, while reaching index i requires walking from head.",
    "characteristics": [
      "Dynamic size with no contiguous buffer or capacity resizing",
      "O(1) insertion and deletion at the head",
      "O(n) access and search because pointers must be followed sequentially",
      "Extra memory per element for the next pointer"
    ],
    "whenUsed": "Use singly linked lists when you frequently insert or delete at the front or middle (once you hold a node pointer) and do not need fast random access by index."
  },
  "algorithms": [
    {
      "name": "Insert & Delete Node",
      "explanation": "Inserts new nodes at the head in O(1) or tail in O(n), and removes the first node matching a target value by relinking its predecessor's next pointer.",
      "pseudocode": "insertFront(head, val):\n    node = new Node(val, head)\n    return node\ndeleteValue(head, val):\n    if head.data == val: return head.next\n    curr = head\n    while curr.next and curr.next.data != val: curr = curr.next\n    if curr.next: curr.next = curr.next.next",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Reverse Linked List",
      "explanation": "Iterates through the list with three pointers (prev, curr, nextNode), flipping each node's next pointer to point backward until the entire list is reversed.",
      "pseudocode": "prev = null, curr = head\nwhile curr != null:\n    nextNode = curr.next\n    curr.next = prev\n    prev = curr\n    curr = nextNode\nreturn prev",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Cycle Detection (Floyd's)",
      "explanation": "Moves a slow pointer by one step and a fast pointer by two steps. If the list contains a cycle, the fast pointer eventually laps and meets the slow pointer.",
      "pseudocode": "slow = head, fast = head\nwhile fast != null and fast.next != null:\n    slow = slow.next\n    fast = fast.next.next\n    if slow == fast: return true\nreturn false",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    }
  ],
  "implementations": [
    {
      "name": "Insert & Delete Node",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n    Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}\n};\n\nvoid insertFront(Node*& head, int val) {\n    head = new Node(val, head);\n}\n\nvoid deleteValue(Node*& head, int target) {\n    if (!head) return;\n    if (head->data == target) {\n        Node* temp = head;\n        head = head->next;\n        delete temp;\n        return;\n    }\n    Node* curr = head;\n    while (curr->next && curr->next->data != target) {\n        curr = curr->next;\n    }\n    if (curr->next) {\n        Node* temp = curr->next;\n        curr->next = temp->next;\n        delete temp;\n    }\n}\n\nvoid printList(Node* head) {\n    while (head) {\n        cout << head->data << (head->next ? \" -> \" : \"\");\n        head = head->next;\n    }\n    cout << \" -> null\" << endl;\n}\n\nvoid freeList(Node*& head) {\n    while (head) {\n        Node* temp = head;\n        head = head->next;\n        delete temp;\n    }\n}\n\nint main() {\n    Node* head = nullptr;\n    insertFront(head, 30);\n    insertFront(head, 20);\n    insertFront(head, 10);\n    cout << \"After inserts: \";\n    printList(head);\n\n    deleteValue(head, 20);\n    cout << \"After deleting 20: \";\n    printList(head);\n    freeList(head);\n    return 0;\n}",
      "output": "After inserts: 10 -> 20 -> 30 -> null\nAfter deleting 20: 10 -> 30 -> null"
    },
    {
      "name": "Reverse Linked List",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n    Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}\n};\n\nNode* reverseList(Node* head) {\n    Node* prev = nullptr;\n    Node* curr = head;\n    while (curr) {\n        Node* nextNode = curr->next;\n        curr->next = prev;\n        prev = curr;\n        curr = nextNode;\n    }\n    return prev;\n}\n\nvoid printList(Node* head) {\n    while (head) {\n        cout << head->data << (head->next ? \" -> \" : \"\");\n        head = head->next;\n    }\n    cout << \" -> null\" << endl;\n}\n\nint main() {\n    Node* head = new Node(1, new Node(2, new Node(3, new Node(4))));\n    cout << \"Original: \";\n    printList(head);\n\n    head = reverseList(head);\n    cout << \"Reversed: \";\n    printList(head);\n\n    while (head) {\n        Node* temp = head;\n        head = head->next;\n        delete temp;\n    }\n    return 0;\n}",
      "output": "Original: 1 -> 2 -> 3 -> 4 -> null\nReversed: 4 -> 3 -> 2 -> 1 -> null"
    },
    {
      "name": "Cycle Detection (Floyd's)",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* next;\n    Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}\n};\n\nbool hasCycle(Node* head) {\n    Node* slow = head;\n    Node* fast = head;\n    while (fast && fast->next) {\n        slow = slow->next;\n        fast = fast->next->next;\n        if (slow == fast) {\n            return true;\n        }\n    }\n    return false;\n}\n\nint main() {\n    Node* n1 = new Node(10);\n    Node* n2 = new Node(20);\n    Node* n3 = new Node(30);\n    Node* n4 = new Node(40);\n    n1->next = n2;\n    n2->next = n3;\n    n3->next = n4;\n\n    cout << \"Cycle before link: \" << (hasCycle(n1) ? \"Yes\" : \"No\") << endl;\n    n4->next = n2;\n    cout << \"Cycle after link:  \" << (hasCycle(n1) ? \"Yes\" : \"No\") << endl;\n\n    n4->next = nullptr;\n    delete n1;\n    delete n2;\n    delete n3;\n    delete n4;\n    return 0;\n}",
      "output": "Cycle before link: No\nCycle after link:  Yes"
    }
  ],
  "problems": [
    {
      "name": "Reverse Linked List",
      "description": "Reverse a singly linked list iteratively or recursively and return the new head.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/reverse-linked-list/"
    },
    {
      "name": "Linked List Cycle",
      "description": "Determine whether a singly linked list contains a cycle using O(1) extra space.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/linked-list-cycle/"
    },
    {
      "name": "Merge Two Sorted Lists",
      "description": "Combine two sorted singly linked lists into a single sorted linked list.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/merge-two-sorted-lists/"
    },
    {
      "name": "Remove Nth Node From End of List",
      "description": "Remove the node located n positions from the end of a linked list in one pass.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/remove-nth-node-from-end-of-list/"
    }
  ]
});
