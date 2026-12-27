window.DSA_REGISTER_DS({
  "id": "full-binary-trees",
  "num": 26,
  "category": "C",
  "title": "Full Binary Trees",
  "shortDesc": "Strict binary tree where every node has either 0 children (leaf) or 2 children (internal) — never exactly 1 child.",
  "intro": {
    "what": "A **Full Binary Tree** (also called a *strict* or *proper* binary tree) is a binary tree in which every node has **strictly either 0 or 2 children**. No node is permitted to have a single child.",
    "howItWorks": "Nodes fall cleanly into two disjoint roles: **internal nodes** (degree 2, representing operators, splits, or merged frequencies) and **leaf nodes** (degree 0, storing operands or symbols). Adding two children to any leaf converts that leaf into an internal node and adds 2 new leaves — increasing total nodes by 2 and preserving the exact invariant `L = I + 1`.",
    "characteristics": [
      "**Fundamental Theorem:** Leaves `L = I + 1`, where `I` is the number of internal nodes.",
      "Total node count `N = 2I + 1 = 2L - 1` is always **odd** for any non-empty full binary tree.",
      "Given `N` nodes: `I = (N - 1) / 2` internal nodes and `L = (N + 1) / 2` leaves.",
      "A full binary tree is **not** automatically balanced — it can still reach height `I = (N - 1) / 2`.",
      "Every **Perfect** binary tree is full, but a full tree need not be complete or perfect."
    ],
    "whenUsed": "Full binary trees appear naturally whenever every branch must split cleanly into two alternatives: **Huffman coding trees**, binary **expression trees** for binary operators (`+`, `-`, `*`, `/`), **decision trees**, and tournament elimination brackets."
  },
  "algorithms": [
    {
      "name": "Check Full Binary Tree",
      "explanation": "A binary tree is full if and only if every node has either zero children or two children. A simple recursive check returns `true` for `nullptr` and leaf nodes, recursively verifies both subtrees when both children exist, and returns `false` the moment any single-child node is encountered.",
      "pseudocode": "IS_FULL(node):\n  if node == null: return true\n  if node.left == null and node.right == null: return true\n  if node.left != null and node.right != null:\n    return IS_FULL(node.left) and IS_FULL(node.right)\n  return false  // exactly one child",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h) recursion stack"
    },
    {
      "name": "Build & Count Leaf/Internal Nodes",
      "explanation": "Every non-empty full binary tree has an odd number of nodes `N`. Splitting one leaf into two children grows the tree by 2 nodes per step. During a single traversal, tally leaves (`left == null && right == null`) and internal nodes (both children non-null) to confirm the theorem `L = I + 1` and `N = 2I + 1`.",
      "pseudocode": "BUILD_FULL(n, nextVal):  // assumes odd n >= 1\n  if n <= 0: return null\n  root = new Node(nextVal++)\n  if n == 1: return root\n  leftSize = (n - 1) / 2\n  if leftSize is even: leftSize -= 1  // keep odd subtree sizes\n  rightSize = n - 1 - leftSize\n  root.left = BUILD_FULL(leftSize, nextVal)\n  root.right = BUILD_FULL(rightSize, nextVal)\n  return root\n\nCOUNT_STATS(node, leaves, internal):\n  if node == null: return\n  if node.left == null and node.right == null: leaves++\n  else:\n    internal++\n    COUNT_STATS(node.left, leaves, internal)\n    COUNT_STATS(node.right, leaves, internal)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "Check Full Binary Tree",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nbool isFull(const Node* root) {\n    if (!root) return true;\n    if (!root->left && !root->right) return true;\n    if (root->left && root->right) {\n        return isFull(root->left) && isFull(root->right);\n    }\n    return false;\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* full = new Node(1);\n    full->left = new Node(2);\n    full->right = new Node(3);\n    full->left->left = new Node(4);\n    full->left->right = new Node(5);\n\n    cout << \"Tree 1 is full: \" << (isFull(full) ? \"Yes\" : \"No\") << \"\\n\";\n\n    // Add a single child to node 3 -> violates full property\n    full->right->left = new Node(6);\n    cout << \"Tree 2 (after adding 6) is full: \" << (isFull(full) ? \"Yes\" : \"No\") << \"\\n\";\n\n    freeTree(full);\n    return 0;\n}",
      "output": "Tree 1 is full: Yes\nTree 2 (after adding 6) is full: No"
    },
    {
      "name": "Build & Count Leaf/Internal Nodes",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nNode* buildFullTree(int n, int& nextVal) {\n    if (n <= 0) return nullptr;\n    Node* root = new Node(nextVal++);\n    if (n == 1) return root;\n\n    int leftSize = (n - 1) / 2;\n    if (leftSize % 2 == 0) leftSize -= 1;\n    int rightSize = n - 1 - leftSize;\n\n    root->left = buildFullTree(leftSize, nextVal);\n    root->right = buildFullTree(rightSize, nextVal);\n    return root;\n}\n\nvoid countStats(const Node* root, int& leaves, int& internal) {\n    if (!root) return;\n    if (!root->left && !root->right) {\n        ++leaves;\n        return;\n    }\n    ++internal;\n    countStats(root->left, leaves, internal);\n    countStats(root->right, leaves, internal);\n}\n\nvoid preorder(const Node* root) {\n    if (!root) return;\n    cout << root->data << \" \";\n    preorder(root->left);\n    preorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    int nextVal = 1;\n    int totalNodes = 9;\n    Node* root = buildFullTree(totalNodes, nextVal);\n\n    int leaves = 0, internal = 0;\n    countStats(root, leaves, internal);\n\n    cout << \"Preorder: \"; preorder(root); cout << \"\\n\";\n    cout << \"Total (N):    \" << totalNodes << \"\\n\";\n    cout << \"Internal (I): \" << internal << \"\\n\";\n    cout << \"Leaves (L):   \" << leaves << \"\\n\";\n    cout << \"Theorem L == I + 1: \" << (leaves == internal + 1 ? \"Holds\" : \"Violated\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Preorder: 1 2 3 4 5 6 7 8 9 \nTotal (N):    9\nInternal (I): 4\nLeaves (L):   5\nTheorem L == I + 1: Holds"
    }
  ],
  "problems": [
    {
      "name": "Full Binary Tree",
      "description": "Check whether every node in a given binary tree has either zero or two children.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/full-binary-tree/1"
    },
    {
      "name": "All Possible Full Binary Trees",
      "description": "Return a list of all structurally unique full binary trees containing exactly n nodes.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/all-possible-full-binary-trees/"
    },
    {
      "name": "Construct Tree from Preorder & Postorder",
      "description": "Reconstruct a full binary tree uniquely given its preorder and postorder traversal arrays.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/construct-tree-from-preorder-and-postorder/1"
    },
    {
      "name": "Construct Binary Tree from Preorder and Postorder Traversal",
      "description": "Build a binary tree matching given preorder and postorder traversal sequences.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-postorder-traversal/"
    }
  ]
});
