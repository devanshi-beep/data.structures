window.DSA_REGISTER_DS({
  "id": "balanced-binary-trees",
  "num": 29,
  "category": "C",
  "title": "Balanced Binary Trees",
  "shortDesc": "A binary tree whose left and right subtrees differ in height by at most 1 at every node, guaranteeing O(log n) height and preventing worst-case linear degeneration.",
  "intro": {
    "what": "A **Balanced Binary Tree** (specifically a *height-balanced* binary tree) is a binary tree in which, for every node, the absolute difference between the heights of its left and right subtrees—its **balance factor**—is at most `1` (`|h(left) - h(right)| <= 1`).",
    "howItWorks": "Each node's height depends recursively on its two subtrees (`1 + max(h(left), h(right))`). A single bottom-up postorder traversal verifies balance in `O(n)` time by returning `-1` immediately whenever any subtree violates `|hl - hr| <= 1`. When constructing a balanced BST from sorted data, repeatedly picking the middle element splits the input evenly and yields minimal height `ceil(log2(n + 1))`.",
    "characteristics": [
      "**Height-balance invariant:** `|h(u->left) - h(u->right)| <= 1` holds for every node `u`.",
      "**Guaranteed logarithmic height:** An `n`-node balanced binary tree has height `O(log n)`.",
      "**Optimal static build:** Divide-and-conquer midpoint selection produces minimum height in `O(n)` time.",
      "**Single-pass verification:** Returning `-1` as an imbalance sentinel avoids the naive `O(n^2)` top-down height check.",
      "**Foundation for self-balancing trees:** Concrete structures like AVL Trees and Red-Black Trees maintain balance dynamically using rotations."
    ],
    "whenUsed": "Use balanced binary trees whenever you need predictable `O(log n)` worst-case search, insertion, deletion, or ordered traversal regardless of input order. They prevent plain BSTs from collapsing into `O(n)` linked lists on sorted or nearly sorted keys, making them ideal for ordered maps/sets, in-memory indexes, and static balanced tree construction."
  },
  "algorithms": [
    {
      "name": "Check Height-Balanced (O(n))",
      "explanation": "A naive top-down check recomputes subtree heights at every node, taking `O(n^2)` time. Instead, a bottom-up postorder DFS returns the subtree height if it is balanced, or `-1` as soon as any node has `|leftHeight - rightHeight| > 1`. The `-1` sentinel propagates straight back to the root without redundant work.",
      "pseudocode": "function checkHeight(node):\n  if node is null: return 0\n  lh = checkHeight(node.left)\n  if lh == -1: return -1\n  rh = checkHeight(node.right)\n  if rh == -1: return -1\n  if |lh - rh| > 1: return -1\n  return 1 + max(lh, rh)\n\nfunction isBalanced(root):\n  return checkHeight(root) != -1",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h)"
    },
    {
      "name": "Sorted Array to Balanced BST",
      "explanation": "Given a sorted array in ascending order, choose the middle element `mid = lo + (hi - lo) / 2` as the root, then recursively build the left subtree from `[lo, mid - 1]` and the right subtree from `[mid + 1, hi]`. Because every split divides remaining elements into two halves differing in size by at most 1, the resulting BST is guaranteed to be height-balanced with minimal height.",
      "pseudocode": "function buildBalanced(arr, lo, hi):\n  if lo > hi: return null\n  mid = lo + (hi - lo) / 2\n  node = new Node(arr[mid])\n  node.left  = buildBalanced(arr, lo, mid - 1)\n  node.right = buildBalanced(arr, mid + 1, hi)\n  return node",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(log n)"
    }
  ],
  "implementations": [
    {
      "name": "Check Height-Balanced (O(n))",
      "code": "#include <algorithm>\n#include <cstdlib>\n#include <iostream>\n\nusing namespace std;\n\nstruct Node {\n    int val;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}\n};\n\nint checkHeight(Node* node) {\n    if (!node) return 0;\n\n    int lh = checkHeight(node->left);\n    if (lh == -1) return -1;\n\n    int rh = checkHeight(node->right);\n    if (rh == -1) return -1;\n\n    if (abs(lh - rh) > 1) return -1;\n    return 1 + max(lh, rh);\n}\n\nbool isBalanced(Node* root) {\n    return checkHeight(root) != -1;\n}\n\nvoid freeTree(Node* node) {\n    if (!node) return;\n    freeTree(node->left);\n    freeTree(node->right);\n    delete node;\n}\n\nint main() {\n    // Balanced tree: root 3, left 2 (left 1), right 4\n    Node* balanced = new Node(3);\n    balanced->left = new Node(2);\n    balanced->right = new Node(4);\n    balanced->left->left = new Node(1);\n\n    // Unbalanced tree: 10 -> 20 -> 30 (right-heavy)\n    Node* unbalanced = new Node(10);\n    unbalanced->right = new Node(20);\n    unbalanced->right->right = new Node(30);\n\n    cout << \"Tree 1 balanced: \" << (isBalanced(balanced) ? \"Yes\" : \"No\")\n         << \" (height = \" << checkHeight(balanced) << \")\" << endl;\n    cout << \"Tree 2 balanced: \" << (isBalanced(unbalanced) ? \"Yes\" : \"No\")\n         << \" (sentinel = \" << checkHeight(unbalanced) << \")\" << endl;\n\n    freeTree(balanced);\n    freeTree(unbalanced);\n    return 0;\n}",
      "output": "Tree 1 balanced: Yes (height = 3)\nTree 2 balanced: No (sentinel = -1)"
    },
    {
      "name": "Sorted Array to Balanced BST",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nstruct Node {\n    int val;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}\n};\n\nNode* buildBalanced(const vector<int>& arr, int lo, int hi) {\n    if (lo > hi) return nullptr;\n    int mid = lo + (hi - lo) / 2;\n    Node* node = new Node(arr[mid]);\n    node->left = buildBalanced(arr, lo, mid - 1);\n    node->right = buildBalanced(arr, mid + 1, hi);\n    return node;\n}\n\nint height(Node* node) {\n    if (!node) return 0;\n    return 1 + max(height(node->left), height(node->right));\n}\n\nvoid inorder(Node* node) {\n    if (!node) return;\n    inorder(node->left);\n    cout << node->val << \" \";\n    inorder(node->right);\n}\n\nvoid preorder(Node* node) {\n    if (!node) return;\n    cout << node->val << \" \";\n    preorder(node->left);\n    preorder(node->right);\n}\n\nvoid freeTree(Node* node) {\n    if (!node) return;\n    freeTree(node->left);\n    freeTree(node->right);\n    delete node;\n}\n\nint main() {\n    vector<int> sorted = {10, 20, 30, 40, 50, 60, 70};\n    int n = static_cast<int>(sorted.size());\n\n    Node* root = buildBalanced(sorted, 0, n - 1);\n\n    cout << \"Preorder: \";\n    preorder(root);\n    cout << endl;\n\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << endl;\n\n    cout << \"Root: \" << root->val << \", Height: \" << height(root) << endl;\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Preorder: 40 20 10 30 60 50 70 \nInorder: 10 20 30 40 50 60 70 \nRoot: 40, Height: 3"
    }
  ],
  "problems": [
    {
      "name": "Balanced Binary Tree",
      "description": "Determine whether a given binary tree is height-balanced using a single bottom-up pass.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/balanced-binary-tree/"
    },
    {
      "name": "Convert Sorted Array to Binary Search Tree",
      "description": "Build a height-balanced BST from an ascending sorted integer array.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/"
    },
    {
      "name": "Balance a Binary Search Tree",
      "description": "Transform an arbitrary BST into a balanced BST containing the same node values.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/balance-a-binary-search-tree/"
    },
    {
      "name": "Convert Sorted List to Binary Search Tree",
      "description": "Convert a sorted singly linked list into a height-balanced binary search tree.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/convert-sorted-list-to-binary-search-tree/"
    }
  ]
});
