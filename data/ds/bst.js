window.DSA_REGISTER_DS({
  "id": "bst",
  "num": 23,
  "category": "C",
  "title": "Binary Search Trees (BST)",
  "shortDesc": "Ordered binary tree where every left subtree holds smaller keys and every right subtree holds larger keys, enabling fast search and sorted traversal.",
  "intro": {
    "what": "A **Binary Search Tree (BST)** is a binary tree obeying the strict global ordering invariant: for every node `x`, every key in `x->left` is strictly **less than** `x->data`, and every key in `x->right` is strictly **greater than** `x->data` (duplicates are typically ignored or tracked with a counter).",
    "howItWorks": "At each step of search, insertion, or deletion, comparing the target key with `node->data` eliminates one entire subtree. This mirrors binary search on a sorted array, while keeping nodes linked dynamically via pointers so insertions and deletions do not require shifting elements.",
    "characteristics": [
      "Global invariant: ALL descendants in the left subtree are `< node`, and ALL in the right are `> node`.",
      "Inorder traversal always yields keys in strictly sorted ascending order.",
      "Minimum key sits at the leftmost node; maximum key sits at the rightmost node.",
      "Average time is `O(log n)` for search, insert, and delete on random input.",
      "Worst case degrades to `O(n)` height when keys arrive sorted (skewed chain) — motivating self-balancing trees (`AVL`, `Red-Black`)."
    ],
    "whenUsed": "BSTs fit dynamic ordered sets and lookup tables where data is frequently inserted/deleted and you need sorted iteration, predecessor/successor queries, or range queries without rebuilding sorted arrays. In production, self-balancing variants are preferred to avoid worst-case skew."
  },
  "algorithms": [
    {
      "name": "Search & Insert",
      "explanation": "Both operations walk down a single root-to-leaf path guided by key comparisons. **Search** returns the matching node or `nullptr` if it falls off a leaf. **Insert** attaches a new node at the first `nullptr` link where the search terminates, preserving the BST ordering invariant (ignoring duplicate keys).",
      "pseudocode": "SEARCH(root, key):\n  curr = root\n  while curr != null:\n    if key == curr.data: return curr\n    curr = (key < curr.data) ? curr.left : curr.right\n  return null\n\nINSERT(root, key):\n  if root == null: return new Node(key)\n  if key < root.data: root.left = INSERT(root.left, key)\n  else if key > root.data: root.right = INSERT(root.right, key)\n  return root",
      "timeComplexity": "O(h) — O(log n) avg, O(n) worst",
      "spaceComplexity": "O(1) iterative search, O(h) recursive insert"
    },
    {
      "name": "Delete Node (3 Cases)",
      "explanation": "Deleting a key first locates the target node recursively, then handles three structural cases: **(1) Leaf node** — delete and return `nullptr`; **(2) One child** — bypass the node by returning its sole child; **(3) Two children** — replace its key with its **inorder successor** (minimum node in the right subtree) and recursively delete that successor.",
      "pseudocode": "DELETE(root, key):\n  if root == null: return null\n  if key < root.data: root.left = DELETE(root.left, key)\n  else if key > root.data: root.right = DELETE(root.right, key)\n  else:\n    if root.left == null: return root.right\n    if root.right == null: return root.left\n    succ = MIN_NODE(root.right)\n    root.data = succ.data\n    root.right = DELETE(root.right, succ.data)\n  return root",
      "timeComplexity": "O(h) — O(log n) avg, O(n) worst",
      "spaceComplexity": "O(h) recursion stack"
    },
    {
      "name": "Validate BST & LCA",
      "explanation": "**Validate BST** checks the *global* invariant (not just local parent-child checks) by propagating valid open bounds `(minVal, maxVal)` down every subtree. **Lowest Common Ancestor (LCA)** uses the BST ordering directly: walk from `root`, stepping left if both targets are smaller, right if both are larger, and stopping at the first split point (or matching key).",
      "pseudocode": "IS_VALID_BST(node, low, high):\n  if node == null: return true\n  if node.data <= low or node.data >= high: return false\n  return IS_VALID_BST(node.left, low, node.data)\n     and IS_VALID_BST(node.right, node.data, high)\n\nLCA(root, p, q):\n  curr = root\n  while curr != null:\n    if p < curr.data and q < curr.data: curr = curr.left\n    else if p > curr.data and q > curr.data: curr = curr.right\n    else: return curr\n  return null",
      "timeComplexity": "Validate: O(n), LCA: O(h)",
      "spaceComplexity": "Validate: O(h), LCA: O(1) iterative"
    }
  ],
  "implementations": [
    {
      "name": "Search & Insert",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insertNode(Node* root, int key) {\n    if (!root) return new Node(key);\n    if (key < root->data) root->left = insertNode(root->left, key);\n    else if (key > root->data) root->right = insertNode(root->right, key);\n    return root;\n}\n\nNode* searchNode(Node* root, int key) {\n    Node* curr = root;\n    while (curr) {\n        if (key == curr->data) return curr;\n        curr = (key < curr->data) ? curr->left : curr->right;\n    }\n    return nullptr;\n}\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insertNode(root, k);\n\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\n\";\n\n    cout << \"Search 40: \" << (searchNode(root, 40) ? \"Found\" : \"Not found\") << \"\\n\";\n    cout << \"Search 25: \" << (searchNode(root, 25) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Inorder: 20 30 40 50 60 70 80 \nSearch 40: Found\nSearch 25: Not found"
    },
    {
      "name": "Delete Node (3 Cases)",
      "code": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nNode* insertNode(Node* root, int key) {\n    if (!root) return new Node(key);\n    if (key < root->data) root->left = insertNode(root->left, key);\n    else if (key > root->data) root->right = insertNode(root->right, key);\n    return root;\n}\n\nNode* findMin(Node* root) {\n    while (root && root->left) root = root->left;\n    return root;\n}\n\nNode* deleteNode(Node* root, int key) {\n    if (!root) return nullptr;\n    if (key < root->data) {\n        root->left = deleteNode(root->left, key);\n    } else if (key > root->data) {\n        root->right = deleteNode(root->right, key);\n    } else {\n        if (!root->left) {\n            Node* r = root->right;\n            delete root;\n            return r;\n        }\n        if (!root->right) {\n            Node* l = root->left;\n            delete root;\n            return l;\n        }\n        Node* succ = findMin(root->right);\n        root->data = succ->data;\n        root->right = deleteNode(root->right, succ->data);\n    }\n    return root;\n}\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = nullptr;\n    int keys[] = {50, 30, 70, 20, 40, 60, 80};\n    for (int k : keys) root = insertNode(root, k);\n\n    cout << \"Initial:       \"; inorder(root); cout << \"\\n\";\n    root = deleteNode(root, 20);\n    cout << \"Del 20 (leaf): \"; inorder(root); cout << \"\\n\";\n    root = deleteNode(root, 30);\n    cout << \"Del 30 (1 ch): \"; inorder(root); cout << \"\\n\";\n    root = deleteNode(root, 50);\n    cout << \"Del 50 (2 ch): \"; inorder(root); cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Initial:       20 30 40 50 60 70 80 \nDel 20 (leaf): 30 40 50 60 70 80 \nDel 30 (1 ch): 40 50 60 70 80 \nDel 50 (2 ch): 40 60 70 80"
    },
    {
      "name": "Validate BST & LCA",
      "code": "#include <climits>\n#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nbool isValidBST(const Node* node, long long low, long long high) {\n    if (!node) return true;\n    if (node->data <= low || node->data >= high) return false;\n    return isValidBST(node->left, low, node->data) &&\n           isValidBST(node->right, node->data, high);\n}\n\nconst Node* findLCA(const Node* root, int p, int q) {\n    const Node* curr = root;\n    while (curr) {\n        if (p < curr->data && q < curr->data) curr = curr->left;\n        else if (p > curr->data && q > curr->data) curr = curr->right;\n        else return curr;\n    }\n    return nullptr;\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(20);\n    root->left = new Node(10);\n    root->right = new Node(30);\n    root->left->left = new Node(5);\n    root->left->right = new Node(15);\n    root->right->right = new Node(40);\n\n    cout << \"Valid BST: \" << (isValidBST(root, LLONG_MIN, LLONG_MAX) ? \"Yes\" : \"No\") << \"\\n\";\n\n    const Node* lca1 = findLCA(root, 5, 15);\n    const Node* lca2 = findLCA(root, 5, 40);\n    cout << \"LCA(5, 15): \" << (lca1 ? lca1->data : -1) << \"\\n\";\n    cout << \"LCA(5, 40): \" << (lca2 ? lca2->data : -1) << \"\\n\";\n\n    root->left->right->data = 25;\n    cout << \"After corrupting 15->25, Valid BST: \"\n         << (isValidBST(root, LLONG_MIN, LLONG_MAX) ? \"Yes\" : \"No\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Valid BST: Yes\nLCA(5, 15): 10\nLCA(5, 40): 20\nAfter corrupting 15->25, Valid BST: No"
    }
  ],
  "problems": [
    {
      "name": "Search in a Binary Search Tree",
      "description": "Locate the node with a target value in a BST and return the subtree rooted at that node.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/search-in-a-binary-search-tree/"
    },
    {
      "name": "Insert into a Binary Search Tree",
      "description": "Insert a new integer key into a valid BST while preserving the BST ordering invariant.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/insert-into-a-binary-search-tree/"
    },
    {
      "name": "Delete Node in a BST",
      "description": "Remove a target key from a BST and return the updated root while handling 0, 1, or 2 children.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/delete-node-in-a-bst/"
    },
    {
      "name": "Validate Binary Search Tree",
      "description": "Determine whether a given binary tree satisfies the strict global BST ordering property.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/validate-binary-search-tree/"
    }
  ]
});
