window.DSA_REGISTER_DS({
  "id": "avl-trees",
  "num": 24,
  "category": "C",
  "title": "AVL Trees",
  "shortDesc": "Strictly height-balanced BST where every node's balance factor stays in {-1, 0, +1} via LL, RR, LR, and RL rotations.",
  "intro": {
    "what": "An **AVL Tree** (Adelson-Velsky and Landis, 1962) is the first self-balancing Binary Search Tree. Each node stores its cached subtree height, and after every insertion or deletion the tree enforces the **balance factor invariant** `bf(node) = height(left) - height(right) ∈ {-1, 0, +1}`.",
    "howItWorks": "When an update pushes a node's balance factor to `+2` or `-2`, the tree restores balance locally using constant-time pointer **rotations** (`LL`, `RR`, `LR`, or `RL`) that preserve inorder key order while shortening the heavier subtree. Heights are recomputed bottom-up as recursion unwinds.",
    "characteristics": [
      "Balance factor `bf = height(left) - height(right)` is strictly `-1`, `0`, or `+1` at every node.",
      "Tight worst-case height bound: `h < 1.4404 * log2(n + 2) - 0.328` (even shorter than Red-Black trees).",
      "Insertion performs at most **1 single or 1 double rotation** (`O(1)` rotations total).",
      "Deletion may trigger up to **`O(log n)` rotations** while unwinding back to the root.",
      "Search, insert, and delete are all guaranteed **`O(log n)` worst case**."
    ],
    "whenUsed": "AVL trees excel in **read-heavy** workloads where lookups vastly outnumber writes, because their tighter height bound yields slightly fewer comparisons per search than Red-Black trees. For write-heavy workloads, Red-Black trees are often preferred due to fewer rotations on deletion."
  },
  "algorithms": [
    {
      "name": "LL, RR, LR & RL Rotations",
      "explanation": "Rotations rebalance an unbalanced subtree in `O(1)` time without breaking BST order. **Right Rotate** fixes **LL** (left-heavy left child) and **Left Rotate** fixes **RR** (right-heavy right child). **LR** rotates the left child left then the root right; **RL** rotates the right child right then the root left.",
      "pseudocode": "RIGHT_ROTATE(y):\n  x = y.left; T2 = x.right\n  x.right = y; y.left = T2\n  updateHeight(y); updateHeight(x)\n  return x\n\nLEFT_ROTATE(x):\n  y = x.right; T2 = y.left\n  y.left = x; x.right = T2\n  updateHeight(x); updateHeight(y)\n  return y\n\n// LL: bf > 1 && bf(left) >= 0  -> RIGHT_ROTATE(n)\n// LR: bf > 1 && bf(left) < 0   -> n.left = LEFT_ROTATE(n.left); RIGHT_ROTATE(n)\n// RR: bf < -1 && bf(right) <= 0 -> LEFT_ROTATE(n)\n// RL: bf < -1 && bf(right) > 0  -> n.right = RIGHT_ROTATE(n.right); LEFT_ROTATE(n)",
      "timeComplexity": "O(1) per rotation",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "AVL Insertion",
      "explanation": "Perform a standard recursive BST insertion. On the way back up the recursion stack, update each ancestor's height and compute its balance factor. At the first ancestor with `|bf| > 1`, apply the matching `LL`, `RR`, `LR`, or `RL` rotation; this restores the subtree's original height, so no higher ancestor needs rotation.",
      "pseudocode": "AVL_INSERT(node, key):\n  if node == null: return new Node(key, height=1)\n  if key < node.data: node.left = AVL_INSERT(node.left, key)\n  else if key > node.data: node.right = AVL_INSERT(node.right, key)\n  else: return node  // ignore duplicate\n  updateHeight(node)\n  bf = height(node.left) - height(node.right)\n  if bf > 1 and key < node.left.data: return RIGHT_ROTATE(node)     // LL\n  if bf < -1 and key > node.right.data: return LEFT_ROTATE(node)    // RR\n  if bf > 1 and key > node.left.data:                               // LR\n    node.left = LEFT_ROTATE(node.left); return RIGHT_ROTATE(node)\n  if bf < -1 and key < node.right.data:                             // RL\n    node.right = RIGHT_ROTATE(node.right); return LEFT_ROTATE(node)\n  return node",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(log n) recursion stack"
    },
    {
      "name": "AVL Deletion",
      "explanation": "Delete the node using standard BST 3-case deletion (leaf, one child, or swap with inorder successor). While unwinding back to the root, update each node's height and check its balance factor. Unlike insertion, checking the **child's balance factor** determines LL vs LR (and RR vs RL), and rebalancing may continue all the way to the root.",
      "pseudocode": "AVL_DELETE(node, key):\n  if node == null: return null\n  if key < node.data: node.left = AVL_DELETE(node.left, key)\n  else if key > node.data: node.right = AVL_DELETE(node.right, key)\n  else:\n    standard BST 3-case delete (replace with inorder successor if 2 children)\n  if node == null: return null\n  updateHeight(node)\n  bf = height(node.left) - height(node.right)\n  if bf > 1 and getBF(node.left) >= 0: return RIGHT_ROTATE(node)\n  if bf > 1 and getBF(node.left) < 0:\n    node.left = LEFT_ROTATE(node.left); return RIGHT_ROTATE(node)\n  if bf < -1 and getBF(node.right) <= 0: return LEFT_ROTATE(node)\n  if bf < -1 and getBF(node.right) > 0:\n    node.right = RIGHT_ROTATE(node.right); return LEFT_ROTATE(node)\n  return node",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(log n) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "LL, RR, LR & RL Rotations",
      "code": "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    int height;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(const Node* n) { return n ? n->height : 0; }\nint getBF(const Node* n) { return n ? h(n->left) - h(n->right) : 0; }\nvoid updateH(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rightRotate(Node* y) {\n    Node* x = y->left;\n    Node* T2 = x->right;\n    x->right = y;\n    y->left = T2;\n    updateH(y);\n    updateH(x);\n    return x;\n}\n\nNode* leftRotate(Node* x) {\n    Node* y = x->right;\n    Node* T2 = y->left;\n    y->left = x;\n    x->right = T2;\n    updateH(x);\n    updateH(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    updateH(n);\n    int bf = getBF(n);\n    if (bf > 1 && getBF(n->left) >= 0) return rightRotate(n);        // LL\n    if (bf > 1 && getBF(n->left) < 0) {                              // LR\n        n->left = leftRotate(n->left);\n        return rightRotate(n);\n    }\n    if (bf < -1 && getBF(n->right) <= 0) return leftRotate(n);       // RR\n    if (bf < -1 && getBF(n->right) > 0) {                            // RL\n        n->right = rightRotate(n->right);\n        return leftRotate(n);\n    }\n    return n;\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nvoid testCase(const char* label, int a, int b, int c) {\n    Node* root = new Node(a);\n    if (b < a) {\n        root->left = new Node(b);\n        if (c < b) root->left->left = new Node(c);\n        else root->left->right = new Node(c);\n        updateH(root->left);\n    } else {\n        root->right = new Node(b);\n        if (c > b) root->right->right = new Node(c);\n        else root->right->left = new Node(c);\n        updateH(root->right);\n    }\n    root = rebalance(root);\n    cout << label << \" -> root=\" << root->data\n         << \" (L=\" << root->left->data << \", R=\" << root->right->data\n         << \", h=\" << root->height << \")\\n\";\n    freeTree(root);\n}\n\nint main() {\n    testCase(\"LL (30,20,10)\", 30, 20, 10);\n    testCase(\"RR (10,20,30)\", 10, 20, 30);\n    testCase(\"LR (30,10,20)\", 30, 10, 20);\n    testCase(\"RL (10,30,20)\", 10, 30, 20);\n    return 0;\n}",
      "output": "LL (30,20,10) -> root=20 (L=10, R=30, h=2)\nRR (10,20,30) -> root=20 (L=10, R=30, h=2)\nLR (30,10,20) -> root=20 (L=10, R=30, h=2)\nRL (10,30,20) -> root=20 (L=10, R=30, h=2)"
    },
    {
      "name": "AVL Insertion",
      "code": "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    int height;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(const Node* n) { return n ? n->height : 0; }\nint getBF(const Node* n) { return n ? h(n->left) - h(n->right) : 0; }\nvoid updateH(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rightRotate(Node* y) {\n    Node* x = y->left;\n    Node* T2 = x->right;\n    x->right = y;\n    y->left = T2;\n    updateH(y);\n    updateH(x);\n    return x;\n}\n\nNode* leftRotate(Node* x) {\n    Node* y = x->right;\n    Node* T2 = y->left;\n    y->left = x;\n    x->right = T2;\n    updateH(x);\n    updateH(y);\n    return y;\n}\n\nNode* insertAVL(Node* node, int key) {\n    if (!node) return new Node(key);\n    if (key < node->data) node->left = insertAVL(node->left, key);\n    else if (key > node->data) node->right = insertAVL(node->right, key);\n    else return node;\n\n    updateH(node);\n    int bf = getBF(node);\n    if (bf > 1 && key < node->left->data) return rightRotate(node);\n    if (bf < -1 && key > node->right->data) return leftRotate(node);\n    if (bf > 1 && key > node->left->data) {\n        node->left = leftRotate(node->left);\n        return rightRotate(node);\n    }\n    if (bf < -1 && key < node->right->data) {\n        node->right = rightRotate(node->right);\n        return leftRotate(node);\n    }\n    return node;\n}\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \"(bf=\" << getBF(root) << \") \";\n    inorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {10, 20, 30, 40, 50, 25};\n    for (int k : keys) root = insertAVL(root, k);\n\n    cout << \"Root: \" << root->data << \", Height: \" << root->height << \"\\n\";\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Root: 30, Height: 3\nInorder: 10(bf=0) 20(bf=0) 25(bf=0) 30(bf=0) 40(bf=-1) 50(bf=0)"
    },
    {
      "name": "AVL Deletion",
      "code": "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    int height;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), height(1), left(nullptr), right(nullptr) {}\n};\n\nint h(const Node* n) { return n ? n->height : 0; }\nint getBF(const Node* n) { return n ? h(n->left) - h(n->right) : 0; }\nvoid updateH(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }\n\nNode* rightRotate(Node* y) {\n    Node* x = y->left;\n    Node* T2 = x->right;\n    x->right = y;\n    y->left = T2;\n    updateH(y);\n    updateH(x);\n    return x;\n}\n\nNode* leftRotate(Node* x) {\n    Node* y = x->right;\n    Node* T2 = y->left;\n    y->left = x;\n    x->right = T2;\n    updateH(x);\n    updateH(y);\n    return y;\n}\n\nNode* rebalance(Node* n) {\n    updateH(n);\n    int bf = getBF(n);\n    if (bf > 1 && getBF(n->left) >= 0) return rightRotate(n);\n    if (bf > 1 && getBF(n->left) < 0) {\n        n->left = leftRotate(n->left);\n        return rightRotate(n);\n    }\n    if (bf < -1 && getBF(n->right) <= 0) return leftRotate(n);\n    if (bf < -1 && getBF(n->right) > 0) {\n        n->right = rightRotate(n->right);\n        return leftRotate(n);\n    }\n    return n;\n}\n\nNode* insertAVL(Node* node, int key) {\n    if (!node) return new Node(key);\n    if (key < node->data) node->left = insertAVL(node->left, key);\n    else if (key > node->data) node->right = insertAVL(node->right, key);\n    else return node;\n    return rebalance(node);\n}\n\nNode* findMin(Node* n) {\n    while (n->left) n = n->left;\n    return n;\n}\n\nNode* deleteAVL(Node* node, int key) {\n    if (!node) return nullptr;\n    if (key < node->data) {\n        node->left = deleteAVL(node->left, key);\n    } else if (key > node->data) {\n        node->right = deleteAVL(node->right, key);\n    } else {\n        if (!node->left || !node->right) {\n            Node* temp = node->left ? node->left : node->right;\n            delete node;\n            return temp;\n        }\n        Node* succ = findMin(node->right);\n        node->data = succ->data;\n        node->right = deleteAVL(node->right, succ->data);\n    }\n    return rebalance(node);\n}\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {9, 5, 10, 0, 6, 11, -1, 1, 2};\n    for (int k : keys) root = insertAVL(root, k);\n\n    cout << \"Before delete (root=\" << root->data << \", h=\" << root->height << \"): \";\n    inorder(root); cout << \"\\n\";\n\n    root = deleteAVL(root, 10);\n    cout << \"After del 10  (root=\" << root->data << \", h=\" << root->height << \"): \";\n    inorder(root); cout << \"\\n\";\n\n    root = deleteAVL(root, 9);\n    cout << \"After del 9   (root=\" << root->data << \", h=\" << root->height << \"): \";\n    inorder(root); cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Before delete (root=9, h=4): -1 0 1 2 5 6 9 10 11 \nAfter del 10  (root=1, h=4): -1 0 1 2 5 6 9 11 \nAfter del 9   (root=1, h=4): -1 0 1 2 5 6 11"
    }
  ],
  "problems": [
    {
      "name": "Balanced Binary Tree",
      "description": "Determine whether a binary tree is height-balanced so the two subtree depths of every node differ by at most 1.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/balanced-binary-tree/"
    },
    {
      "name": "Balance a Binary Search Tree",
      "description": "Rebuild an arbitrary BST into a height-balanced BST containing the same node values.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/balance-a-binary-search-tree/"
    },
    {
      "name": "AVL Tree Insertion",
      "description": "Insert keys into an AVL tree while preserving strict height balance using LL, RR, LR, and RL rotations.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/avl-tree-insertion/1"
    },
    {
      "name": "AVL Tree Deletion",
      "description": "Delete a key from an AVL tree and rebalance every affected ancestor back to the root.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/avl-tree-deletion/1"
    }
  ]
});
