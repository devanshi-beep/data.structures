window.DSA_REGISTER_DS({
  "id": "skewed-binary-trees",
  "num": 30,
  "category": "C",
  "title": "Skewed Binary Trees",
  "shortDesc": "A degenerate binary tree where every node has at most one child (all left or all right), collapsing into a linked list with O(n) height and worst-case O(n) operations.",
  "intro": {
    "what": "A **Skewed Binary Tree** is a pathological (degenerate) binary tree in which every internal node has exactly one child. In a **left-skewed** tree every node points only to its left child; in a **right-skewed** tree every node points only to its right child.",
    "howItWorks": "When sorted or reverse-sorted keys are inserted sequentially into an unbalanced BST, every new key attaches consistently to the same side, producing a linear chain of height `n`. Each pointer step reduces the remaining nodes by only `1` instead of half, degrading search, insert, and delete from `O(log n)` to `O(n)` and increasing recursion stack depth to `O(n)`.",
    "characteristics": [
      "**Maximum height:** An `n`-node skewed tree has height `n` (or `n - 1` edges), the worst possible for a binary tree.",
      "**Single-branch structure:** Every non-leaf node has degree 1; there is only 1 leaf node in the entire tree.",
      "**Two variants:** Left-skewed (only `left` pointers populated) and right-skewed (only `right` pointers populated).",
      "**Linear time complexity:** Search, insertion, and deletion degrade to `O(n)`—equivalent to a singly linked list.",
      "**Stack-overflow hazard:** Deep recursive traversals consume `O(n)` call-stack space."
    ],
    "whenUsed": "Skewed binary trees are rarely chosen for fast lookup; they are studied primarily to understand BST worst-case behavior, detect degraded trees in production, test self-balancing implementations with sorted input, or flatten a binary tree into a sequential linked-list structure (such as right-skewed pre-order or in-order chains)."
  },
  "algorithms": [
    {
      "name": "Detect Skewed Tree",
      "explanation": "Walk down the tree from the root, checking whether any node has **both** a left child and a right child (which immediately disqualifies it from being skewed). Tracking whether we have seen left links and/or right links also lets us classify the tree as strictly left-skewed, strictly right-skewed, or general degenerate (single-child zig-zag).",
      "pseudocode": "function classifySkewed(root):\n  if root is null: return \"Empty\"\n  hasLeft = false, hasRight = false\n  curr = root\n  while curr is not null:\n    if curr.left and curr.right: return \"Not Skewed\"\n    if curr.left:\n      hasLeft = true; curr = curr.left\n    else if curr.right:\n      hasRight = true; curr = curr.right\n    else:\n      break\n  if hasLeft and hasRight: return \"Degenerate (Mixed)\"\n  if hasLeft: return \"Left-Skewed\"\n  if hasRight: return \"Right-Skewed\"\n  return \"Single Node\"",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(1)"
    },
    {
      "name": "Convert Skewed BST to Balanced BST",
      "explanation": "Perform an inorder traversal of the skewed BST to collect all keys in ascending sorted order inside an array. Then recursively construct a new height-balanced BST by selecting the midpoint `mid = lo + (hi - lo) / 2` as each subtree root. Height drops dramatically from `O(n)` to `O(log n)`.",
      "pseudocode": "function collectInorder(node, vals):\n  if node is null: return\n  collectInorder(node.left, vals)\n  vals.append(node.val)\n  collectInorder(node.right, vals)\n\nfunction buildBalanced(vals, lo, hi):\n  if lo > hi: return null\n  mid = lo + (hi - lo) / 2\n  node = new Node(vals[mid])\n  node.left  = buildBalanced(vals, lo, mid - 1)\n  node.right = buildBalanced(vals, mid + 1, hi)\n  return node",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Detect Skewed Tree",
      "code": "#include <iostream>\n#include <string>\n\nusing namespace std;\n\nstruct Node {\n    int val;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}\n};\n\nstring classifySkewed(Node* root) {\n    if (!root) return \"Empty\";\n    bool hasLeft = false;\n    bool hasRight = false;\n    Node* curr = root;\n\n    while (curr) {\n        if (curr->left && curr->right) return \"Not Skewed\";\n        if (curr->left) {\n            hasLeft = true;\n            curr = curr->left;\n        } else if (curr->right) {\n            hasRight = true;\n            curr = curr->right;\n        } else {\n            break;\n        }\n    }\n\n    if (hasLeft && hasRight) return \"Degenerate (Mixed)\";\n    if (hasLeft) return \"Left-Skewed\";\n    if (hasRight) return \"Right-Skewed\";\n    return \"Single Node\";\n}\n\nvoid freeTree(Node* node) {\n    if (!node) return;\n    freeTree(node->left);\n    freeTree(node->right);\n    delete node;\n}\n\nint main() {\n    Node* rightSkew = new Node(10);\n    rightSkew->right = new Node(20);\n    rightSkew->right->right = new Node(30);\n\n    Node* leftSkew = new Node(30);\n    leftSkew->left = new Node(20);\n    leftSkew->left->left = new Node(10);\n\n    Node* mixed = new Node(20);\n    mixed->left = new Node(10);\n    mixed->left->right = new Node(15);\n\n    Node* normal = new Node(20);\n    normal->left = new Node(10);\n    normal->right = new Node(30);\n\n    cout << \"Tree 1: \" << classifySkewed(rightSkew) << endl;\n    cout << \"Tree 2: \" << classifySkewed(leftSkew) << endl;\n    cout << \"Tree 3: \" << classifySkewed(mixed) << endl;\n    cout << \"Tree 4: \" << classifySkewed(normal) << endl;\n\n    freeTree(rightSkew);\n    freeTree(leftSkew);\n    freeTree(mixed);\n    freeTree(normal);\n    return 0;\n}",
      "output": "Tree 1: Right-Skewed\nTree 2: Left-Skewed\nTree 3: Degenerate (Mixed)\nTree 4: Not Skewed"
    },
    {
      "name": "Convert Skewed BST to Balanced BST",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nusing namespace std;\n\nstruct Node {\n    int val;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}\n};\n\nvoid collectInorder(Node* node, vector<int>& vals) {\n    if (!node) return;\n    collectInorder(node->left, vals);\n    vals.push_back(node->val);\n    collectInorder(node->right, vals);\n}\n\nNode* buildBalanced(const vector<int>& vals, int lo, int hi) {\n    if (lo > hi) return nullptr;\n    int mid = lo + (hi - lo) / 2;\n    Node* node = new Node(vals[mid]);\n    node->left = buildBalanced(vals, lo, mid - 1);\n    node->right = buildBalanced(vals, mid + 1, hi);\n    return node;\n}\n\nint height(Node* node) {\n    if (!node) return 0;\n    return 1 + max(height(node->left), height(node->right));\n}\n\nvoid preorder(Node* node) {\n    if (!node) return;\n    cout << node->val << \" \";\n    preorder(node->left);\n    preorder(node->right);\n}\n\nvoid freeTree(Node* node) {\n    if (!node) return;\n    freeTree(node->left);\n    freeTree(node->right);\n    delete node;\n}\n\nint main() {\n    // Build a right-skewed BST: 10 -> 20 -> 30 -> 40 -> 50 -> 60 -> 70\n    vector<int> keys = {10, 20, 30, 40, 50, 60, 70};\n    Node* skewed = new Node(keys[0]);\n    Node* tail = skewed;\n    for (int i = 1; i < static_cast<int>(keys.size()); ++i) {\n        tail->right = new Node(keys[i]);\n        tail = tail->right;\n    }\n\n    cout << \"Skewed height: \" << height(skewed) << endl;\n\n    vector<int> sortedVals;\n    collectInorder(skewed, sortedVals);\n    Node* balanced = buildBalanced(sortedVals, 0, static_cast<int>(sortedVals.size()) - 1);\n\n    cout << \"Balanced height: \" << height(balanced) << endl;\n    cout << \"Balanced root: \" << balanced->val << endl;\n    cout << \"Balanced preorder: \";\n    preorder(balanced);\n    cout << endl;\n\n    freeTree(skewed);\n    freeTree(balanced);\n    return 0;\n}",
      "output": "Skewed height: 7\nBalanced height: 3\nBalanced root: 40\nBalanced preorder: 40 20 10 30 60 50 70 "
    }
  ],
  "problems": [
    {
      "name": "Flatten Binary Tree to Linked List",
      "description": "Rearrange a binary tree in place into a right-skewed linked list following preorder traversal.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/"
    },
    {
      "name": "Increasing Order Search Tree",
      "description": "Rearrange a BST into a right-skewed tree with values ordered strictly ascending.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/increasing-order-search-tree/"
    },
    {
      "name": "Balance a Binary Search Tree",
      "description": "Convert a potentially skewed BST into a height-balanced BST with the same values.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/balance-a-binary-search-tree/"
    },
    {
      "name": "Maximum Depth of Binary Tree",
      "description": "Measure tree height—which exposes `O(n)` depth when a binary tree degrades into a skewed chain.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximum-depth-of-binary-tree/"
    }
  ]
});
