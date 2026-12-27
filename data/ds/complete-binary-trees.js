window.DSA_REGISTER_DS({
  "id": "complete-binary-trees",
  "num": 27,
  "category": "C",
  "title": "Complete Binary Trees",
  "shortDesc": "Binary tree where every level is completely filled except possibly the last, which is filled strictly from left to right — enabling zero-pointer array storage.",
  "intro": {
    "what": "A **Complete Binary Tree** is a binary tree in which every level except possibly the bottom level is completely filled, and every node on the bottom level sits **as far left as possible** with no gaps.",
    "howItWorks": "Because there are no missing slots before the final node, a complete binary tree maps bijectively onto a contiguous 0-indexed array (or `std::vector`). For a node at index `i`, its parent is at `(i - 1) / 2`, its left child is at `2 * i + 1`, and its right child is at `2 * i + 2` — completely eliminating left/right child pointers.",
    "characteristics": [
      "Height is always strictly minimal: **`h = floor(log2(n))`**.",
      "Every node count `n >= 0` defines a **unique** complete binary tree shape.",
      "Indices `floor(n / 2)` through `n - 1` are all **leaves**.",
      "At most **one** node in the entire tree can have a single (left-only) child.",
      "All **Perfect** binary trees are complete, and zero-pointer array storage delivers superior CPU cache locality."
    ],
    "whenUsed": "Complete binary trees are the exact backbone of **Binary Heaps** (min-heaps, max-heaps, `std::priority_queue`), **Heap Sort**, and compact **implicit tree representations** where eliminating per-node pointer overhead saves memory and improves cache hit rates."
  },
  "algorithms": [
    {
      "name": "Check Completeness (BFS)",
      "explanation": "Perform a level-order (BFS) traversal that pushes **both** non-null and `nullptr` children into the queue. Once the very first `nullptr` is popped, every remaining entry in the queue must also be `nullptr`; seeing any non-null node afterwards proves there is a gap and the tree is not complete.",
      "pseudocode": "IS_COMPLETE(root):\n  if root == null: return true\n  queue q = [root]\n  seenNull = false\n  while q is not empty:\n    curr = q.pop()\n    if curr == null:\n      seenNull = true\n    else:\n      if seenNull: return false  // non-null after a gap!\n      q.push(curr.left)\n      q.push(curr.right)\n  return true",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n) queue"
    },
    {
      "name": "Array Index Mapping & Insert",
      "explanation": "Store nodes sequentially in a 0-indexed dynamic array. **Insert** simply appends the new value at index `n` (automatically occupying the leftmost open slot on the bottom level). Parent and children are computed in `O(1)` arithmetic: `parent(i) = (i - 1) / 2`, `left(i) = 2 * i + 1`, `right(i) = 2 * i + 2`. Reconstructing pointer nodes from the array follows the exact same formulas.",
      "pseudocode": "INSERT(arr, val):\n  arr.push_back(val)  // leftmost open bottom slot\n\nPARENT(i): return (i - 1) / 2   // for i > 0\nLEFT(i):   return 2 * i + 1\nRIGHT(i):  return 2 * i + 2\n\nBUILD_FROM_ARRAY(arr, i):\n  if i >= arr.size(): return null\n  node = new Node(arr[i])\n  node.left  = BUILD_FROM_ARRAY(arr, 2 * i + 1)\n  node.right = BUILD_FROM_ARRAY(arr, 2 * i + 2)\n  return node",
      "timeComplexity": "O(1) amortized insert, O(1) index lookup",
      "spaceComplexity": "O(n) contiguous array"
    }
  ],
  "implementations": [
    {
      "name": "Check Completeness (BFS)",
      "code": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nbool isComplete(Node* root) {\n    if (!root) return true;\n    queue<Node*> q;\n    q.push(root);\n    bool seenNull = false;\n\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        if (!curr) {\n            seenNull = true;\n        } else {\n            if (seenNull) return false;\n            q.push(curr->left);\n            q.push(curr->right);\n        }\n    }\n    return true;\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    Node* root = new Node(1);\n    root->left = new Node(2);\n    root->right = new Node(3);\n    root->left->left = new Node(4);\n    root->left->right = new Node(5);\n    root->right->left = new Node(6);\n\n    cout << \"Tree 1 (no gap) is complete: \" << (isComplete(root) ? \"Yes\" : \"No\") << \"\\n\";\n\n    // Remove node 6 and add right child 7 under 3 -> gap at left child of 3\n    delete root->right->left;\n    root->right->left = nullptr;\n    root->right->right = new Node(7);\n    cout << \"Tree 2 (gap at 3->left) is complete: \" << (isComplete(root) ? \"Yes\" : \"No\") << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "Tree 1 (no gap) is complete: Yes\nTree 2 (gap at 3->left) is complete: No"
    },
    {
      "name": "Array Index Mapping & Insert",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}\n};\n\nstruct CompleteBinaryTree {\n    vector<int> arr;\n\n    void insert(int val) { arr.push_back(val); }\n\n    void printMapping() const {\n        int n = static_cast<int>(arr.size());\n        for (int i = 0; i < n; ++i) {\n            int p = (i == 0) ? -1 : (i - 1) / 2;\n            int l = 2 * i + 1;\n            int r = 2 * i + 2;\n            cout << \"idx \" << i << \" (val=\" << arr[i] << \"): parent=\";\n            if (p >= 0) cout << arr[p]; else cout << \"none\";\n            cout << \", left=\";\n            if (l < n) cout << arr[l]; else cout << \"none\";\n            cout << \", right=\";\n            if (r < n) cout << arr[r]; else cout << \"none\";\n            cout << \"\\n\";\n        }\n    }\n};\n\nNode* buildFromArray(const vector<int>& arr, int idx) {\n    if (idx >= static_cast<int>(arr.size())) return nullptr;\n    Node* node = new Node(arr[idx]);\n    node->left = buildFromArray(arr, 2 * idx + 1);\n    node->right = buildFromArray(arr, 2 * idx + 2);\n    return node;\n}\n\nvoid inorder(const Node* root) {\n    if (!root) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid freeTree(Node* root) {\n    if (!root) return;\n    freeTree(root->left);\n    freeTree(root->right);\n    delete root;\n}\n\nint main() {\n    CompleteBinaryTree cbt;\n    int vals[] = {10, 20, 30, 40, 50, 60};\n    for (int v : vals) cbt.insert(v);\n\n    cbt.printMapping();\n\n    Node* root = buildFromArray(cbt.arr, 0);\n    cout << \"Pointer tree inorder: \";\n    inorder(root);\n    cout << \"\\n\";\n\n    freeTree(root);\n    return 0;\n}",
      "output": "idx 0 (val=10): parent=none, left=20, right=30\nidx 1 (val=20): parent=10, left=40, right=50\nidx 2 (val=30): parent=10, left=60, right=none\nidx 3 (val=40): parent=20, left=none, right=none\nidx 4 (val=50): parent=20, left=none, right=none\nidx 5 (val=60): parent=30, left=none, right=none\nPointer tree inorder: 40 20 50 10 60 30"
    }
  ],
  "problems": [
    {
      "name": "Check Completeness of a Binary Tree",
      "description": "Determine whether a binary tree has all levels fully filled except possibly the last packed left-to-right.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/check-completeness-of-a-binary-tree/"
    },
    {
      "name": "Complete Binary Tree Inserter",
      "description": "Design a data structure supporting O(1) amortized insertion into a complete binary tree while preserving completeness.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/complete-binary-tree-inserter/"
    },
    {
      "name": "Count Complete Tree Nodes",
      "description": "Count the total nodes in a complete binary tree faster than O(n) using subtree height comparisons.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/count-complete-tree-nodes/"
    },
    {
      "name": "Check Complete Binary Tree",
      "description": "Verify whether a given binary tree satisfies the complete binary tree property using level-order traversal.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/check-complete-binary-tree/1"
    }
  ]
});
