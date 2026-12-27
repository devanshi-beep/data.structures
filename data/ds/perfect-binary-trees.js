window.DSA_REGISTER_DS({
  "id": "perfect-binary-trees",
  "num": 28,
  "category": "C",
  "title": "Perfect Binary Trees",
  "shortDesc": "Ideal symmetric binary tree where every internal node has 2 children AND every leaf sits at the exact same depth, holding exactly 2^(h+1) - 1 nodes.",
  "intro": {
    "what": "A **Perfect Binary Tree** is a binary tree in which **every internal node has exactly two children** AND **every leaf resides at the exact same depth `h`**. Every single level `k ∈ [0, h]` is completely saturated with `2^k` nodes.",
    "howItWorks": "Because the shape is completely symmetric, every structural formula is exact rather than bounded: height, node count, leaf count, and internal node count uniquely determine each other. A tree is verified perfect by finding the depth of its leftmost leaf and checking that every node is either a leaf at that exact depth or has two children.",
    "characteristics": [
      "Exact total nodes (edge-height `h`): **`N = 2^(h+1) - 1`** (e.g., `h=0 -> 1`, `h=1 -> 3`, `h=2 -> 7`, `h=3 -> 15`).",
      "Exact leaves: **`L = 2^h`**; exact internal nodes: **`I = 2^h - 1`** (`L = I + 1`).",
      "Exact height from node count: **`h = log2(N + 1) - 1`**.",
      "Every Perfect Binary Tree is **both Full and Complete**.",
      "Inserting or deleting even a single node makes `N` even and immediately breaks perfection."
    ],
    "whenUsed": "Perfect binary trees model balanced **single-elimination tournaments**, **static segment trees** padded to a power of two, ideal **Merkle hash trees**, and provide the theoretical tight lower bound for height (`log2(N + 1) - 1`) in algorithm analysis."
  },
  "algorithms": [
    {
      "name": "Check Perfect Binary Tree",
      "explanation": "First walk down the leftmost spine to measure the expected leaf depth `d` (counting nodes along the path, so a single root has depth `1`). Then recursively check every node: leaves must sit at `level + 1 == d`, and non-leaves must have **both** children non-null and recursively pass the same check.",
      "pseudocode": "LEFT_DEPTH(node):\n  d = 0\n  while node != null: d++; node = node.left\n  return d\n\nIS_PERFECT(node, depth, level=0):\n  if node == null: return true\n  if node.left == null and node.right == null:\n    return depth == level + 1\n  if node.left == null or node.right == null:\n    return false\n  return IS_PERFECT(node.left, depth, level + 1)\n     and IS_PERFECT(node.right, depth, level + 1)",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(h) = O(log n) recursion stack"
    },
    {
      "name": "Build Perfect Tree of Height H",
      "explanation": "Construct a symmetric perfect tree of edge-height `H` recursively: create a node with the next sequential value, and if `H > 0`, recursively build its left and right subtrees each of height `H - 1`. The resulting tree always contains exactly `2^(H+1) - 1` nodes, with `2^H` leaves all at depth `H`.",
      "pseudocode": "BUILD_PERFECT(h, nextVal):  // edge-based height h >= 0\n  if h < 0: return null\n  node = new Node(nextVal++)\n  if h == 0: return node\n  node.left  = BUILD_PERFECT(h - 1, nextVal)\n  node.right = BUILD_PERFECT(h - 1, nextVal)\n  return node",
      "timeComplexity": "O(2^H) = O(N)",
      "spaceComplexity": "O(H) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "Check Perfect Binary Tree",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nint leftmostDepth(const Node* node) {\n    int d = 0;\n    while (node) {\n        ++d;\n        node = node->left;\n    }\n    return d;\n}\n\nbool isPerfectRec(const Node* node, int depth, int level) {\n    if (!node) return true;\n    if (!node->left && !node->right) return depth == level + 1;\n    if (!node->left || !node->right) return false;\n    return isPerfectRec(node->left, depth, level + 1) &&\n           isPerfectRec(node->right, depth, level + 1);\n}\n\nbool isPerfect(const Node* root) {\n    int d = leftmostDepth(root);\n    return isPerfectRec(root, d, 0);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(1);\n    root->left = new Node(2);\n    root->right = new Node(3);\n    root->left->left = new Node(4);\n    root->left->right = new Node(5);\n    root->right->left = new Node(6);\n    root->right->right = new Node(7);\n\n    cout << \"Tree 1 (7 nodes, h=2) is perfect: \" << (isPerfect(root) ? \"Yes\" : \"No\") << \"\\n\";\n\n    // Remove one leaf -> now 6 nodes (complete, but not perfect)\n    delete root->right->right;\n    root->right->right = nullptr;\n    cout << \"Tree 2 (6 nodes) is perfect: \" << (isPerfect(root) ? \"Yes\" : \"No\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Tree 1 (7 nodes, h=2) is perfect: Yes\nTree 2 (6 nodes) is perfect: No"
    },
    {
      "name": "Build Perfect Tree of Height H",
      "code": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nNode* buildPerfect(int h, int& nextVal) {\n    if (h < 0) return nullptr;\n    Node* node = new Node(nextVal++);\n    if (h == 0) return node;\n    node->left = buildPerfect(h - 1, nextVal);\n    node->right = buildPerfect(h - 1, nextVal);\n    return node;\n}\n\nvoid printLevels(Node* root) {\n    if (!root) return;\n    queue<Node*> q;\n    q.push(root);\n    int level = 0;\n    while (!q.empty()) {\n        int sz = static_cast<int>(q.size());\n        cout << \"Level \" << level++ << \": \";\n        for (int i = 0; i < sz; ++i) {\n            Node* curr = q.front();\n            q.pop();\n            cout << curr->data << \" \";\n            if (curr->left) q.push(curr->left);\n            if (curr->right) q.push(curr->right);\n        }\n        cout << \"\\n\";\n    }\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    int H = 3;\n    int nextVal = 1;\n    Node* root = buildPerfect(H, nextVal);\n\n    int total = (1 << (H + 1)) - 1;\n    int leaves = 1 << H;\n    int internal = leaves - 1;\n\n    cout << \"Height (edges): \" << H << \"\\n\";\n    cout << \"Total nodes:    \" << total << \" (formula 2^(H+1) - 1)\\n\";\n    cout << \"Internal nodes: \" << internal << \", Leaves: \" << leaves << \"\\n\";\n    printLevels(root);\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Height (edges): 3\nTotal nodes:    15 (formula 2^(H+1) - 1)\nInternal nodes: 7, Leaves: 8\nLevel 0: 1 \nLevel 1: 2 9 \nLevel 2: 3 6 10 13 \nLevel 3: 4 5 7 8 11 12 14 15"
    }
  ],
  "problems": [
    {
      "name": "Perfect Binary Tree",
      "description": "Determine whether all internal nodes have two children and every leaf lies at the same depth.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/perfect-binary-tree/1"
    },
    {
      "name": "Populating Next Right Pointers in Each Node",
      "description": "Given a perfect binary tree, link every node's next pointer to its immediate right neighbor on the same level.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/"
    },
    {
      "name": "Symmetric Tree",
      "description": "Check whether a binary tree is a mirror image of itself around its root center.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/symmetric-tree/"
    },
    {
      "name": "Invert Binary Tree",
      "description": "Mirror a binary tree in place by swapping the left and right child pointers of every node.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/invert-binary-tree/"
    }
  ]
});
