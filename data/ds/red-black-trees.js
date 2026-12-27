window.DSA_REGISTER_DS({
  "id": "red-black-trees",
  "num": 25,
  "category": "C",
  "title": "Red-Black Trees",
  "shortDesc": "Self-balancing BST using 1-bit node colors (RED/BLACK) to guarantee O(log n) height with at most O(1) rotations per insert or delete.",
  "intro": {
    "what": "A **Red-Black Tree** is a self-balancing Binary Search Tree where every node carries a single color bit (`RED` or `BLACK`) and obeys five invariants ensuring no root-to-leaf path is ever more than **twice as long** as any other.",
    "howItWorks": "All newly inserted nodes start `RED` so black-height stays unchanged. If the new node's parent is also `RED` (a red-red violation), an iterative fix-up loop inspects the **uncle** node: a `RED` uncle is resolved purely by recoloring up the tree, while a `BLACK` (or `nullptr`) uncle is resolved in at most **2 rotations** and final recoloring. The root is always forced `BLACK`.",
    "characteristics": [
      "Every node is either `RED` or `BLACK`; the root and all null leaves are `BLACK`.",
      "No two `RED` nodes may be adjacent (a `RED` node cannot have a `RED` parent or child).",
      "Every path from any node to its descendant null leaves contains the **same number of `BLACK` nodes** (black-height).",
      "Maximum height is guaranteed `h <= 2 * log2(n + 1)` — strictly `O(log n)` worst case.",
      "Insertion performs at most **2 rotations**; deletion performs at most **3 rotations** (making writes faster than AVL in practice)."
    ],
    "whenUsed": "Red-Black trees power most general-purpose ordered associative containers because they balance fast `O(log n)` lookups with minimal restructuring on inserts and deletes — including C++ `std::map`/`std::set`, Java `TreeMap`/`TreeSet`, and the Linux kernel's Completely Fair Scheduler (CFS)."
  },
  "algorithms": [
    {
      "name": "Left/Right Rotation & Insert Fix-Up",
      "explanation": "New nodes enter as `RED` leaves via standard BST insertion with `parent` pointers. While `z.parent` is `RED`, handle three symmetric cases based on the uncle `u`: **Case 1** (`u` is `RED`) — recolor parent and uncle `BLACK`, grandparent `RED`, and move `z` up to grandparent; **Case 2** (`u` is `BLACK`, inner triangle) — rotate `z.parent` to straighten into a line; **Case 3** (`u` is `BLACK`, outer line) — recolor parent `BLACK`, grandparent `RED`, and rotate grandparent.",
      "pseudocode": "RB_INSERT_FIXUP(root, z):\n  while z != root and z.parent.color == RED:\n    g = z.parent.parent\n    if z.parent == g.left:\n      u = g.right\n      if u != null and u.color == RED:       // Case 1: recolor\n        z.parent.color = BLACK; u.color = BLACK; g.color = RED; z = g\n      else:\n        if z == z.parent.right:              // Case 2: triangle -> line\n          z = z.parent; LEFT_ROTATE(root, z)\n        z.parent.color = BLACK; g.color = RED // Case 3: rotate\n        RIGHT_ROTATE(root, g)\n    else: (symmetric with left/right swapped)\n  root.color = BLACK",
      "timeComplexity": "O(log n) worst, at most 2 rotations",
      "spaceComplexity": "O(1) iterative"
    },
    {
      "name": "Search & Inorder Traversal",
      "explanation": "Because a Red-Black tree is still a valid Binary Search Tree, **Search** ignores node colors completely and walks down one root-to-leaf path guided by key comparisons. **Inorder traversal** visits keys in strictly ascending sorted order and can display each node's color (`R`/`B`) for debugging balance.",
      "pseudocode": "SEARCH(root, key):\n  curr = root\n  while curr != null:\n    if key == curr.data: return curr\n    curr = (key < curr.data) ? curr.left : curr.right\n  return null\n\nINORDER(node):\n  if node == null: return\n  INORDER(node.left)\n  print node.data, node.color\n  INORDER(node.right)",
      "timeComplexity": "Search: O(log n), Inorder: O(n)",
      "spaceComplexity": "Search: O(1), Inorder: O(log n) stack"
    },
    {
      "name": "Black-Height Verification",
      "explanation": "To verify all Red-Black invariants after mutations, check recursively that: (1) root is `BLACK`, (2) no `RED` node has a `RED` child, and (3) every null path from any node returns the exact same **black-height** `bh`. Returning `-1` as a sentinel immediately propagates any invariant violation up the call stack.",
      "pseudocode": "VERIFY_BH(node):\n  if node == null: return 1  // null leaf counts as 1 BLACK\n  if node.color == RED:\n    if color(node.left) == RED or color(node.right) == RED: return -1\n  lh = VERIFY_BH(node.left)\n  rh = VERIFY_BH(node.right)\n  if lh == -1 or rh == -1 or lh != rh: return -1\n  return lh + (node.color == BLACK ? 1 : 0)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(log n) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "Left/Right Rotation & Insert Fix-Up",
      "code": "#include <iostream>\nusing namespace std;\n\nenum Color { RED, BLACK };\n\nstruct Node {\n    int data;\n    Color color;\n    Node* left;\n    Node* right;\n    Node* parent;\n    explicit Node(int v)\n        : data(v), color(RED), left(nullptr), right(nullptr), parent(nullptr) {}\n};\n\nvoid leftRotate(Node*& root, Node* x) {\n    Node* y = x->right;\n    x->right = y->left;\n    if (y->left) y->left->parent = x;\n    y->parent = x->parent;\n    if (!x->parent) root = y;\n    else if (x == x->parent->left) x->parent->left = y;\n    else x->parent->right = y;\n    y->left = x;\n    x->parent = y;\n}\n\nvoid rightRotate(Node*& root, Node* y) {\n    Node* x = y->left;\n    y->left = x->right;\n    if (x->right) x->right->parent = y;\n    x->parent = y->parent;\n    if (!y->parent) root = x;\n    else if (y == y->parent->left) y->parent->left = x;\n    else y->parent->right = x;\n    x->right = y;\n    y->parent = x;\n}\n\nvoid fixInsert(Node*& root, Node* z) {\n    while (z != root && z->parent->color == RED) {\n        Node* g = z->parent->parent;\n        if (z->parent == g->left) {\n            Node* u = g->right;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->right) {\n                    z = z->parent;\n                    leftRotate(root, z);\n                }\n                z->parent->color = BLACK;\n                g->color = RED;\n                rightRotate(root, g);\n            }\n        } else {\n            Node* u = g->left;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->left) {\n                    z = z->parent;\n                    rightRotate(root, z);\n                }\n                z->parent->color = BLACK;\n                g->color = RED;\n                leftRotate(root, g);\n            }\n        }\n    }\n    root->color = BLACK;\n}\n\nvoid insertRB(Node*& root, int key) {\n    Node* z = new Node(key);\n    Node* p = nullptr;\n    Node* curr = root;\n    while (curr) {\n        p = curr;\n        if (key < curr->data) curr = curr->left;\n        else if (key > curr->data) curr = curr->right;\n        else { delete z; return; }\n    }\n    z->parent = p;\n    if (!p) root = z;\n    else if (key < p->data) p->left = z;\n    else p->right = z;\n    fixInsert(root, z);\n}\n\nvoid printPreorder(const Node* n) {\n    if (!n) return;\n    cout << n->data << (n->color == RED ? \"(R) \" : \"(B) \");\n    printPreorder(n->left);\n    printPreorder(n->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {10, 20, 30, 15, 25, 5, 1};\n    for (int k : keys) insertRB(root, k);\n\n    cout << \"Root: \" << root->data << (root->color == BLACK ? \"(B)\" : \"(R)\") << \"\\n\";\n    cout << \"Preorder: \";\n    printPreorder(root);\n    cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Root: 20(B)\nPreorder: 20(B) 10(R) 5(B) 1(R) 15(B) 30(B) 25(R)"
    },
    {
      "name": "Search & Inorder Traversal",
      "code": "#include <iostream>\nusing namespace std;\n\nenum Color { RED, BLACK };\n\nstruct Node {\n    int data;\n    Color color;\n    Node* left;\n    Node* right;\n    Node* parent;\n    explicit Node(int v)\n        : data(v), color(RED), left(nullptr), right(nullptr), parent(nullptr) {}\n};\n\nvoid leftRotate(Node*& root, Node* x) {\n    Node* y = x->right;\n    x->right = y->left;\n    if (y->left) y->left->parent = x;\n    y->parent = x->parent;\n    if (!x->parent) root = y;\n    else if (x == x->parent->left) x->parent->left = y;\n    else x->parent->right = y;\n    y->left = x;\n    x->parent = y;\n}\n\nvoid rightRotate(Node*& root, Node* y) {\n    Node* x = y->left;\n    y->left = x->right;\n    if (x->right) x->right->parent = y;\n    x->parent = y->parent;\n    if (!y->parent) root = x;\n    else if (y == y->parent->left) y->parent->left = x;\n    else y->parent->right = x;\n    x->right = y;\n    y->parent = x;\n}\n\nvoid insertRB(Node*& root, int key) {\n    Node* z = new Node(key);\n    Node* p = nullptr;\n    Node* curr = root;\n    while (curr) {\n        p = curr;\n        if (key < curr->data) curr = curr->left;\n        else if (key > curr->data) curr = curr->right;\n        else { delete z; return; }\n    }\n    z->parent = p;\n    if (!p) root = z;\n    else if (key < p->data) p->left = z;\n    else p->right = z;\n\n    while (z != root && z->parent->color == RED) {\n        Node* g = z->parent->parent;\n        if (z->parent == g->left) {\n            Node* u = g->right;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->right) { z = z->parent; leftRotate(root, z); }\n                z->parent->color = BLACK;\n                g->color = RED;\n                rightRotate(root, g);\n            }\n        } else {\n            Node* u = g->left;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->left) { z = z->parent; rightRotate(root, z); }\n                z->parent->color = BLACK;\n                g->color = RED;\n                leftRotate(root, g);\n            }\n        }\n    }\n    root->color = BLACK;\n}\n\nconst Node* searchRB(const Node* root, int key) {\n    const Node* curr = root;\n    while (curr) {\n        if (key == curr->data) return curr;\n        curr = (key < curr->data) ? curr->left : curr->right;\n    }\n    return nullptr;\n}\n\nvoid inorder(const Node* n) {\n    if (!n) return;\n    inorder(n->left);\n    cout << n->data << (n->color == RED ? \"(R) \" : \"(B) \");\n    inorder(n->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {40, 20, 60, 10, 30, 50, 70};\n    for (int k : keys) insertRB(root, k);\n\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\n\";\n\n    int queries[] = {30, 55};\n    for (int q : queries) {\n        const Node* hit = searchRB(root, q);\n        if (hit)\n            cout << \"Search \" << q << \": Found (\"\n                 << (hit->color == RED ? \"RED\" : \"BLACK\") << \")\\n\";\n        else\n            cout << \"Search \" << q << \": Not found\\n\";\n    }\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Inorder: 10(R) 20(B) 30(R) 40(B) 50(R) 60(B) 70(R) \nSearch 30: Found (RED)\nSearch 55: Not found"
    },
    {
      "name": "Black-Height Verification",
      "code": "#include <iostream>\nusing namespace std;\n\nenum Color { RED, BLACK };\n\nstruct Node {\n    int data;\n    Color color;\n    Node* left;\n    Node* right;\n    Node* parent;\n    explicit Node(int v)\n        : data(v), color(RED), left(nullptr), right(nullptr), parent(nullptr) {}\n};\n\nvoid leftRotate(Node*& root, Node* x) {\n    Node* y = x->right;\n    x->right = y->left;\n    if (y->left) y->left->parent = x;\n    y->parent = x->parent;\n    if (!x->parent) root = y;\n    else if (x == x->parent->left) x->parent->left = y;\n    else x->parent->right = y;\n    y->left = x;\n    x->parent = y;\n}\n\nvoid rightRotate(Node*& root, Node* y) {\n    Node* x = y->left;\n    y->left = x->right;\n    if (x->right) x->right->parent = y;\n    x->parent = y->parent;\n    if (!y->parent) root = x;\n    else if (y == y->parent->left) y->parent->left = x;\n    else y->parent->right = x;\n    x->right = y;\n    y->parent = x;\n}\n\nvoid insertRB(Node*& root, int key) {\n    Node* z = new Node(key);\n    Node* p = nullptr;\n    Node* curr = root;\n    while (curr) {\n        p = curr;\n        if (key < curr->data) curr = curr->left;\n        else if (key > curr->data) curr = curr->right;\n        else { delete z; return; }\n    }\n    z->parent = p;\n    if (!p) root = z;\n    else if (key < p->data) p->left = z;\n    else p->right = z;\n\n    while (z != root && z->parent->color == RED) {\n        Node* g = z->parent->parent;\n        if (z->parent == g->left) {\n            Node* u = g->right;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->right) { z = z->parent; leftRotate(root, z); }\n                z->parent->color = BLACK;\n                g->color = RED;\n                rightRotate(root, g);\n            }\n        } else {\n            Node* u = g->left;\n            if (u && u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                g->color = RED;\n                z = g;\n            } else {\n                if (z == z->parent->left) { z = z->parent; rightRotate(root, z); }\n                z->parent->color = BLACK;\n                g->color = RED;\n                leftRotate(root, g);\n            }\n        }\n    }\n    root->color = BLACK;\n}\n\nint verifyBlackHeight(const Node* n) {\n    if (!n) return 1;\n    if (n->color == RED) {\n        if ((n->left && n->left->color == RED) ||\n            (n->right && n->right->color == RED)) {\n            return -1;\n        }\n    }\n    int lh = verifyBlackHeight(n->left);\n    int rh = verifyBlackHeight(n->right);\n    if (lh == -1 || rh == -1 || lh != rh) return -1;\n    return lh + (n->color == BLACK ? 1 : 0);\n}\n\nbool isValidRBTree(const Node* root) {\n    if (!root) return true;\n    if (root->color != BLACK) return false;\n    return verifyBlackHeight(root) != -1;\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    for (int i = 1; i <= 10; ++i) insertRB(root, i * 10);\n\n    int bh = verifyBlackHeight(root);\n    cout << \"Valid RB-Tree: \" << (isValidRBTree(root) ? \"Yes\" : \"No\") << \"\\n\";\n    cout << \"Black-height (incl. NIL): \" << bh << \"\\n\";\n\n    // Corrupt a node color to confirm detector catches violations\n    root->left->color = RED;\n    if (root->left->left) root->left->left->color = RED;\n    cout << \"After corruption, Valid RB-Tree: \"\n         << (isValidRBTree(root) ? \"Yes\" : \"No\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Valid RB-Tree: Yes\nBlack-height (incl. NIL): 4\nAfter corruption, Valid RB-Tree: No"
    }
  ],
  "problems": [
    {
      "name": "Convert Sorted Array to Binary Search Tree",
      "description": "Construct a height-balanced BST from a strictly ascending sorted array in O(n) time.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/"
    },
    {
      "name": "My Calendar I",
      "description": "Book non-overlapping time intervals efficiently using a Red-Black tree backed ordered map/set.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/my-calendar-i/"
    },
    {
      "name": "Lowest Common Ancestor of a Binary Search Tree",
      "description": "Find the lowest common ancestor of two keys in a balanced BST in O(log n) time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/"
    },
    {
      "name": "Kth Smallest Element in a BST",
      "description": "Return the kth smallest element in a binary search tree using inorder traversal.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/kth-smallest-element-in-a-bst/"
    }
  ]
});
