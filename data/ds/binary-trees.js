window.DSA_REGISTER_DS({
  "id": "binary-trees",
  "num": 22,
  "category": "C",
  "title": "Binary Trees",
  "shortDesc": "Hierarchical node-based structure where every node has at most two children (left and right), forming the foundation for BSTs, heaps, and expression trees.",
  "intro": {
    "what": "A **Binary Tree** is a non-linear hierarchical data structure made of nodes connected by directed parent-to-child edges, where each node stores a value and **at most two children**: `left` and `right`. The topmost node is the `root`, and nodes with no children are **leaves**.",
    "howItWorks": "Each node is typically heap-allocated with a payload and two pointers (`left`, `right`) initialized to `nullptr`. A single `root` pointer anchors the structure. Because a general binary tree enforces no ordering or shape rule beyond degree <= 2, operations rely on **depth-first traversal (DFS)** via recursion/stack or **breadth-first traversal (BFS)** via a queue. Every subtree is itself a valid binary tree, making recursion natural.",
    "characteristics": [
      "A binary tree with `n` nodes has exactly `n - 1` edges.",
      "Maximum nodes at level `k` (root at level `0`) is `2^k`; maximum total nodes for edge-height `h` is `2^(h+1) - 1`.",
      "Minimum height for `n` nodes is `floor(log2(n))`; worst-case skewed height is `n - 1`.",
      "No inherent ordering invariant between parent and children — searching takes `O(n)` worst case.",
      "Recursive structure: every non-null `left` or `right` pointer roots a smaller binary tree."
    ],
    "whenUsed": "Binary trees are used whenever data is inherently hierarchical with two branches per decision or subproblem — such as compiler syntax/expression trees (ASTs), Huffman coding trees, decision trees, and as the base representation for BSTs, AVL/Red-Black trees, heaps, and segment trees."
  },
  "algorithms": [
    {
      "name": "DFS Traversals (Inorder, Preorder, Postorder)",
      "explanation": "Depth-First Search explores one branch as far as possible before backtracking. The three classic recursive orders differ only in when the current node is visited relative to its subtrees: **Inorder** (`Left -> Root -> Right`), **Preorder** (`Root -> Left -> Right`), and **Postorder** (`Left -> Right -> Root`).",
      "pseudocode": "INORDER(node):\n  if node == null: return\n  INORDER(node.left)\n  visit(node.data)\n  INORDER(node.right)\n\nPREORDER(node):\n  if node == null: return\n  visit(node.data)\n  PREORDER(node.left)\n  PREORDER(node.right)\n\nPOSTORDER(node):\n  if node == null: return\n  POSTORDER(node.left)\n  POSTORDER(node.right)\n  visit(node.data)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h) recursion stack"
    },
    {
      "name": "Level-Order Traversal (BFS)",
      "explanation": "Breadth-First Search visits nodes level by level from top to bottom and left to right. A FIFO queue stores discovered children so each level is completely processed before advancing deeper. Capturing the current queue size before each inner loop groups nodes cleanly by level.",
      "pseudocode": "LEVEL_ORDER(root):\n  if root == null: return\n  queue q = [root]\n  while q is not empty:\n    sz = q.size()\n    for i = 0 to sz - 1:\n      curr = q.pop()\n      visit(curr.data)\n      if curr.left != null: q.push(curr.left)\n      if curr.right != null: q.push(curr.right)\n    end line",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(w) max width, O(n) worst case"
    },
    {
      "name": "Height & Node Count",
      "explanation": "Both structural metrics follow direct postorder recursion. Using the edge-count convention, an empty tree has height `-1` and a single leaf has height `0`; each internal node's height is `1 + max(height(left), height(right))`. Total node count is `1 + count(left) + count(right)`, and leaf count sums `1` wherever both children are `nullptr`.",
      "pseudocode": "HEIGHT(node):\n  if node == null: return -1   // edge-based height\n  return 1 + max(HEIGHT(node.left), HEIGHT(node.right))\n\nCOUNT_NODES(node):\n  if node == null: return 0\n  return 1 + COUNT_NODES(node.left) + COUNT_NODES(node.right)\n\nCOUNT_LEAVES(node):\n  if node == null: return 0\n  if node.left == null and node.right == null: return 1\n  return COUNT_LEAVES(node.left) + COUNT_LEAVES(node.right)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "DFS Traversals (Inorder, Preorder, Postorder)",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid preorder(const Node* root) {\n    if (!root) return;\n    cout << root->data << \" \";\n    preorder(root->left);\n    preorder(root->right);\n}\n\nvoid postorder(const Node* root) {\n    if (!root) return;\n    postorder(root->left);\n    postorder(root->right);\n    cout << root->data << \" \";\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(1);\n    root->left = new Node(2);\n    root->right = new Node(3);\n    root->left->left = new Node(4);\n    root->left->right = new Node(5);\n    root->right->right = new Node(6);\n\n    cout << \"Inorder:   \"; inorder(root);   cout << \"\\n\";\n    cout << \"Preorder:  \"; preorder(root);  cout << \"\\n\";\n    cout << \"Postorder: \"; postorder(root); cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Inorder:   4 2 5 1 3 6 \nPreorder:  1 2 4 5 3 6 \nPostorder: 4 5 2 6 3 1"
    },
    {
      "name": "Level-Order Traversal (BFS)",
      "code": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nvoid levelOrder(Node* root) {\n    if (!root) return;\n    queue<Node*> q;\n    q.push(root);\n    int level = 0;\n    while (!q.empty()) {\n        int sz = static_cast<int>(q.size());\n        cout << \"Level \" << level++ << \": \";\n        for (int i = 0; i < sz; ++i) {\n            Node* curr = q.front();\n            q.pop();\n            cout << curr->data << \" \";\n            if (curr->left) q.push(curr->left);\n            if (curr->right) q.push(curr->right);\n        }\n        cout << \"\\n\";\n    }\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(10);\n    root->left = new Node(20);\n    root->right = new Node(30);\n    root->left->left = new Node(40);\n    root->left->right = new Node(50);\n    root->right->left = new Node(60);\n\n    levelOrder(root);\n    freeTree(root);\n    return 0;\n}",
      "output": "Level 0: 10 \nLevel 1: 20 30 \nLevel 2: 40 50 60"
    },
    {
      "name": "Height & Node Count",
      "code": "#include <algorithm>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nint height(const Node* root) {\n    if (!root) return -1;\n    return 1 + max(height(root->left), height(root->right));\n}\n\nint countNodes(const Node* root) {\n    if (!root) return 0;\n    return 1 + countNodes(root->left) + countNodes(root->right);\n}\n\nint countLeaves(const Node* root) {\n    if (!root) return 0;\n    if (!root->left && !root->right) return 1;\n    return countLeaves(root->left) + countLeaves(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(1);\n    root->left = new Node(2);\n    root->right = new Node(3);\n    root->left->left = new Node(4);\n    root->left->right = new Node(5);\n    root->left->left->left = new Node(6);\n\n    cout << \"Height (edges): \" << height(root) << \"\\n\";\n    cout << \"Total nodes:    \" << countNodes(root) << \"\\n\";\n    cout << \"Leaf nodes:     \" << countLeaves(root) << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Height (edges): 3\nTotal nodes:    6\nLeaf nodes:     3"
    }
  ],
  "problems": [
    {
      "name": "Binary Tree Inorder Traversal",
      "description": "Return the inorder traversal of a binary tree's node values using recursion or an explicit stack.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/binary-tree-inorder-traversal/"
    },
    {
      "name": "Binary Tree Level Order Traversal",
      "description": "Return the level-order (BFS) traversal of a binary tree grouped level by level from left to right.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/binary-tree-level-order-traversal/"
    },
    {
      "name": "Maximum Depth of Binary Tree",
      "description": "Find the number of nodes along the longest path from the root node down to the farthest leaf node.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximum-depth-of-binary-tree/"
    },
    {
      "name": "Diameter of Binary Tree",
      "description": "Compute the length (in edges) of the longest path between any two nodes in a binary tree.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/diameter-of-binary-tree/"
    }
  ]
});
