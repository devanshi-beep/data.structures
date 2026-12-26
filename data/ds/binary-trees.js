window.DSA_REGISTER_DS({
  "id": "binary-trees",
  "num": 22,
  "category": "C",
  "title": "Binary Trees",
  "shortDesc": "Hierarchical node-based structure where every node has at most two children (left and right), forming the foundation for BSTs, heaps, and expression trees.",
  "parentRelationship": "Root generalization of all binary tree variants (`BST`, `AVL`, `Red-Black`, `Full`, `Complete`, `Perfect`, `Heaps`, `Segment Trees`).",
  "tags": [
    "Hierarchical",
    "Non-Linear",
    "Pointer-Based",
    "BFS / DFS",
    "Base Tree"
  ],
  "intro": {
    "what": "A **Binary Tree** is a non-linear hierarchical data structure made of nodes connected by directed parent-to-child edges, where each node contains a value and **at most two children**: `left` and `right`. The topmost node is the `root`, and nodes without children are `leaves`.",
    "purpose": "Represent hierarchical relationships (parent/child, branching decisions, nested expressions) when linear arrays or linked lists cannot naturally express branching structure.",
    "whyDeveloped": "Early computing needed natural models for arithmetic expressions, syntax parsing, decision logic, and divide-and-conquer call hierarchies that strictly branch into two subproblems.",
    "problemSolved": "Models branching hierarchies cleanly with recursive subproblem structure — every subtree is itself a valid binary tree — enabling concise recursive and iterative traversals.",
    "whereUsed": [
      "Compiler ASTs and arithmetic expression trees",
      "Huffman coding trees for lossless compression",
      "Decision trees in rule engines and ML",
      "Base layout for BSTs, heaps, and segment trees"
    ],
    "whenToUse": [
      "Data is inherently hierarchical with at most two branches per node",
      "You need recursive divide-and-conquer processing over subtrees",
      "You are building a specialized tree (expression, Huffman, parse tree)"
    ],
    "whenToAvoid": [
      "You need fast sorted key lookup (`O(log n)`) — use a balanced `BST` (`AVL` / `Red-Black`)",
      "You need `O(1)` average key-value lookup — use a hash map",
      "Nodes regularly have arbitrarily many children — use an N-ary tree or graph"
    ]
  },
  "internalWorking": {
    "overview": "A general binary tree enforces **no ordering rule** between parent and children and **no shape constraint** beyond the degree limit of 2 children per node. Each node stores a payload plus two pointers (`left`, `right`). Structural operations like insertion and deletion typically use BFS (level-order queue) to keep the tree compact.",
    "memoryLayout": "Nodes are individually heap-allocated (`new Node(val)`) and scattered across memory rather than stored contiguously. Each `Node` typically occupies `sizeof(int)` + padding + two pointer fields (`2 * sizeof(Node*)`, so 24 bytes total on 64-bit platforms).",
    "organization": "A single `root` pointer anchors the entire tree. Each non-root node has exactly one parent and zero, one, or two children. Unlike a linked list (1 pointer per node), two pointers allow exponential fan-out per level.",
    "accessMechanism": "There is no random index access or ordering heuristic. Finding an element requires a full traversal — either BFS using a `std::queue<Node*>` or DFS (`inorder`, `preorder`, `postorder`) via recursion or an explicit stack.",
    "properties": [
      "A tree with `n` nodes has exactly `n - 1` edges",
      "Maximum nodes at level `k` (root at level `0`) is `2^k`",
      "Maximum nodes in a binary tree of height `h` (edge count) is `2^(h+1) - 1`",
      "Minimum height for `n` nodes is `floor(log2(n))`; maximum height (skewed) is `n - 1`",
      "Every subtree of a binary tree is itself a binary tree (recursive definition)"
    ],
    "allocation": "Dynamic per-node heap allocation via `new` on insertion and `delete` on deletion/destruction. Because nodes are raw-allocated, the class must implement a postorder destructor (and delete/define copy operations to prevent double-free).",
    "pointersRefs": "Each node holds two raw pointers (`left`, `right`), initialized to `nullptr`. Using `nullptr` cleanly marks absent children and acts as the recursion base case. Copy constructor and copy assignment are deleted to maintain exclusive ownership.",
    "diagram": "         [10]  <- root (level 0)\n        /    \\\n     [20]    [30]  (level 1)\n     /  \\    /  \\\n  [40] [50] null null  (level 2)\n\nNode Memory Layout (64-bit):\n+--------+---------+---------+----------+\n| data:4 | pad:4   | left:8  | right:8  |\n+--------+---------+---------+----------+"
  },
  "crud": {
    "create": {
      "summary": "Allocate a `root` node or insert new nodes at the first vacant slot found via level-order (BFS) traversal.",
      "details": [
        "Empty tree: `root = new Node(val)` in `O(1)`",
        "Non-empty tree: push `root` to a queue, pop nodes until one has `left == nullptr` or `right == nullptr`, and attach the new node there",
        "Bulk `create(values)` clears existing nodes and inserts each element in level order"
      ]
    },
    "read": {
      "summary": "No key ordering exists, so reading/searching scans nodes via BFS or DFS traversal.",
      "details": [
        "BFS (`levelOrder`) visits nodes level by level using a queue — ideal for shortest-depth hits",
        "DFS traversals: `inorder` (L-Root-R), `preorder` (Root-L-R), `postorder` (L-R-Root)",
        "All searches are `O(n)` worst case because target could reside in any subtree"
      ]
    },
    "update": {
      "summary": "Locate the node containing `oldVal` via traversal and overwrite `node->data = newVal` in place.",
      "details": [
        "Safe in-place because a general binary tree has no ordering invariant to violate",
        "Returns `false` if the tree is empty or `oldVal` does not exist",
        "If duplicate values exist, this implementation updates the first occurrence in level order"
      ]
    },
    "deleteOp": {
      "summary": "Replace the target node's value with the deepest rightmost node's value, then unlink and `delete` that deepest node.",
      "details": [
        "Single-node tree: if `root->data == key`, `delete root; root = nullptr;`",
        "Otherwise perform one BFS pass tracking `target`, `deepest`, and `parentOfDeepest`",
        "Unlink `deepest` from `parentOfDeepest`, `delete deepest`, and copy `deepestVal` into `target` (skip copy if `target == deepest`)"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "BinaryTree bt;",
        "state": "root = nullptr (empty)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 10, 20, 30, 40, 50",
        "state": "Level-order: [10, 20, 30, 40, 50]  (10->20,30; 20->40,50)"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(30), search(99)",
        "state": "30 -> Found (level 1); 99 -> Not found"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Level-order: [10, 20, 35, 40, 50]  (30 overwritten in place)"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20)",
        "state": "Deepest=50 moved to 20's slot; Level-order: [10, 50, 35, 40]"
      },
      {
        "step": "6. Final",
        "operation": "displayAll()",
        "state": "Inorder: [40, 50, 10, 35], Height = 2 edges"
      }
    ],
    "specialCases": {
      "summary": "General binary trees have no ordering guarantee, so callers must manage ownership, skewness, and duplicate ambiguity explicitly.",
      "limitations": [
        {
          "title": "Linear Search Time",
          "explanation": "Because children are unordered, searching cannot prune half the tree.",
          "workaround": "If fast lookup by key is needed, upgrade to a BST, AVL tree, or Red-Black tree.",
          "complexity": "O(n)"
        },
        {
          "title": "Deleting Target == Deepest Node",
          "explanation": "Copying `deepest->data` after `delete deepest` would cause use-after-free if `target == deepest`.",
          "workaround": "Save `deepestVal` before deleting and only assign to `target` when `target != deepest`.",
          "complexity": "O(1) guard"
        },
        {
          "title": "Memory Leaks & Double Free",
          "explanation": "Default C++ destructor ignores heap-allocated child nodes; default copy shallow-copies `root`.",
          "workaround": "Write a postorder destructor (`clearSubtree`) and `= delete` copy constructor/assignment (or deep-copy).",
          "complexity": "O(n) cleanup"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <vector>\n\nclass BinaryTree {\nprivate:\n    struct Node {\n        int data;\n        Node* left;\n        Node* right;\n        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    void clearSubtree(Node* node) {\n        if (!node) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\n    void preorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        out.push_back(node->data);\n        preorderHelper(node->left, out);\n        preorderHelper(node->right, out);\n    }\n\n    void postorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        postorderHelper(node->left, out);\n        postorderHelper(node->right, out);\n        out.push_back(node->data);\n    }\n\n    int heightHelper(Node* node) const {\n        if (!node) return -1;\n        int lh = heightHelper(node->left);\n        int rh = heightHelper(node->right);\n        return 1 + (lh > rh ? lh : rh);\n    }\n\n    static void printVec(const char* label, const std::vector<int>& v) {\n        std::cout << label << \": [\";\n        for (std::size_t i = 0; i < v.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << v[i];\n        }\n        std::cout << \"]\\n\";\n    }\n\npublic:\n    BinaryTree() : root(nullptr) {}\n    BinaryTree(const BinaryTree&) = delete;\n    BinaryTree& operator=(const BinaryTree&) = delete;\n\n    ~BinaryTree() {\n        clear();\n    }\n\n    void clear() {\n        clearSubtree(root);\n        root = nullptr;\n    }\n\n    bool empty() const {\n        return root == nullptr;\n    }\n\n    void create(const std::vector<int>& values) {\n        clear();\n        for (std::size_t i = 0; i < values.size(); ++i) {\n            insert(values[i]);\n        }\n    }\n\n    // Level-order insertion keeps the tree compact (fills left to right)\n    void insert(int val) {\n        Node* newNode = new Node(val);\n        if (!root) {\n            root = newNode;\n            return;\n        }\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (!cur->left) {\n                cur->left = newNode;\n                return;\n            }\n            q.push(cur->left);\n            if (!cur->right) {\n                cur->right = newNode;\n                return;\n            }\n            q.push(cur->right);\n        }\n    }\n\n    bool search(int target) const {\n        if (!root) return false;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (cur->data == target) return true;\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return false;\n    }\n\n    // Updates first level-order occurrence of oldVal to newVal\n    bool update(int oldVal, int newVal) {\n        if (!root) return false;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (cur->data == oldVal) {\n                cur->data = newVal;\n                return true;\n            }\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return false;\n    }\n\n    // Deletes first node matching key by replacing it with deepest rightmost node\n    bool deleteElement(int key) {\n        if (!root) return false;\n        if (!root->left && !root->right) {\n            if (root->data == key) {\n                delete root;\n                root = nullptr;\n                return true;\n            }\n            return false;\n        }\n\n        std::queue<Node*> q;\n        q.push(root);\n        Node* target = nullptr;\n        Node* deepest = nullptr;\n        Node* parentOfDeepest = nullptr;\n\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (!target && cur->data == key) {\n                target = cur;\n            }\n            if (cur->left) {\n                parentOfDeepest = cur;\n                deepest = cur->left;\n                q.push(cur->left);\n            }\n            if (cur->right) {\n                parentOfDeepest = cur;\n                deepest = cur->right;\n                q.push(cur->right);\n            }\n        }\n\n        if (!target) return false;\n\n        int deepestVal = deepest->data;\n        if (parentOfDeepest->right == deepest) {\n            parentOfDeepest->right = nullptr;\n        } else {\n            parentOfDeepest->left = nullptr;\n        }\n        delete deepest;\n\n        if (target != deepest) {\n            target->data = deepestVal;\n        }\n        return true;\n    }\n\n    std::vector<int> levelOrder() const {\n        std::vector<int> out;\n        if (!root) return out;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            out.push_back(cur->data);\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return out;\n    }\n\n    int height() const {\n        return heightHelper(root);\n    }\n\n    void displayAll() const {\n        std::vector<int> in, pre, post;\n        inorderHelper(root, in);\n        preorderHelper(root, pre);\n        postorderHelper(root, post);\n        printVec(\"Level-order\", levelOrder());\n        printVec(\"Inorder    \", in);\n        printVec(\"Preorder   \", pre);\n        printVec(\"Postorder  \", post);\n        std::cout << \"Height (edges): \" << height() << \"\\n\";\n    }\n};\n\nint main() {\n    BinaryTree bt;\n    std::cout << \"Empty tree? \" << (bt.empty() ? \"Yes\" : \"No\") << \"\\n\";\n\n    bt.create({10, 20, 30, 40, 50});\n    std::cout << \"\\nAfter create {10, 20, 30, 40, 50}:\\n\";\n    bt.displayAll();\n\n    std::cout << \"\\nSearch 30: \" << (bt.search(30) ? \"Found\" : \"Not found\") << \"\\n\";\n    std::cout << \"Search 99: \" << (bt.search(99) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    std::cout << \"\\nUpdate 30 -> 35: \" << (bt.update(30, 35) ? \"OK\" : \"Missing\") << \"\\n\";\n    std::cout << \"Level-order: \";\n    std::vector<int> lo = bt.levelOrder();\n    for (std::size_t i = 0; i < lo.size(); ++i) {\n        std::cout << lo[i] << (i + 1 < lo.size() ? \" \" : \"\\n\");\n    }\n\n    std::cout << \"\\nDelete 20 (replaced by deepest rightmost 50):\\n\";\n    bt.deleteElement(20);\n    bt.displayAll();\n\n    std::cout << \"\\nDelete missing 77: \" << (bt.deleteElement(77) ? \"Deleted\" : \"Not found\") << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "Empty tree? Yes\n\nAfter create {10, 20, 30, 40, 50}:\nLevel-order: [10, 20, 30, 40, 50]\nInorder    : [40, 20, 50, 10, 30]\nPreorder   : [10, 20, 40, 50, 30]\nPostorder  : [40, 50, 20, 30, 10]\nHeight (edges): 2\n\nSearch 30: Found\nSearch 99: Not found\n\nUpdate 30 -> 35: OK\nLevel-order: 10 20 35 40 50\n\nDelete 20 (replaced by deepest rightmost 50):\nLevel-order: [10, 50, 35, 40]\nInorder    : [40, 50, 10, 35]\nPreorder   : [10, 50, 40, 35]\nPostorder  : [40, 50, 35, 10]\nHeight (edges): 2\n\nDelete missing 77: Not found",
    "codeSections": [
      {
        "title": "Node & Ownership",
        "explanation": "Defines a pointer-based `Node` with `data`, `left`, `right`, a postorder `clearSubtree` destructor, and deleted copy operations to guarantee unique ownership."
      },
      {
        "title": "Level-Order Insert & Create",
        "explanation": "Uses a `std::queue<Node*>` to locate the first missing child slot from top to bottom, left to right, keeping the tree balanced in shape."
      },
      {
        "title": "Search & In-Place Update",
        "explanation": "BFS scans nodes to locate a target value. Because general binary trees impose no ordering rule, `update` simply overwrites `data`."
      },
      {
        "title": "Deepest-Node Deletion",
        "explanation": "Finds `target`, `deepest`, and `parentOfDeepest` in a single BFS pass, safely handles single-node and `target == deepest` edge cases, then deletes the deepest leaf."
      },
      {
        "title": "Traversals & Height",
        "explanation": "Provides all four canonical traversals (`levelOrder`, `inorder`, `preorder`, `postorder`) plus recursive edge-count `height()`."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (custom node structure)",
    "stlNote": "The C++17 STL does not ship a general unordered binary tree container. Ordered associative containers (`std::set`, `std::map`) use self-balancing Red-Black Trees, and `std::priority_queue` uses a heap-ordered array. For arbitrary binary trees, implement a custom `Node` class (or use an index-mapped `std::vector` if the tree is dense/complete).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n²)*",
        "worst": "O(n²)*",
        "space": "O(n)",
        "why": "Calling level-order `insert()` `n` times costs `O(n)` per insert (*or `O(n)` total if built in a single BFS pass keeping the queue open)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Root insert is `O(1)`; level-order search for first vacant slot scans up to `n` nodes with queue width `w`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w) / O(h)",
        "why": "No ordering constraint exists, so BFS (`O(w)` space) or DFS (`O(h)` stack) may visit every node."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1) / O(w)",
        "why": "Only `root` is `O(1)`; reaching any arbitrary node requires traversal."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Finds node via BFS then modifies `data` in place (`O(1)`)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Must locate both the target node and the deepest rightmost node via BFS."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w) / O(h)",
        "why": "Every node is visited exactly once; DFS uses `O(h)` recursion stack, BFS uses `O(w)` queue."
      }
    ],
    "note": "In a balanced binary tree, height `h = O(log n)` and max width `w = O(n/2)`. In a skewed binary tree, `h = O(n)` and `w = 1`."
  },
  "practicalUses": {
    "realWorld": [
      "Syntax trees in compilers and interpreters",
      "Huffman coding for ZIP/PNG compression",
      "Decision flowcharts and game AI trees",
      "Binary space partitioning (BSP) in graphics"
    ],
    "programming": [
      "Expression evaluation and formatting",
      "Recursive serialization/deserialization",
      "Hierarchical config and UI layout trees"
    ],
    "competitive": [
      "Lowest Common Ancestor (LCA)",
      "Tree diameter and path-sum DP",
      "Vertical/zigzag/boundary traversals",
      "Reconstructing trees from traversal pairs"
    ],
    "interviews": [
      "Recursive vs iterative DFS (stack)",
      "Level-order BFS and right/left views",
      "Mirror/invert tree & symmetry checks",
      "Serialize & deserialize a binary tree"
    ],
    "algorithms": [
      "DFS (Inorder, Preorder, Postorder)",
      "BFS (Level-Order)",
      "Morris Traversal (`O(1)` space)",
      "Binary Lifting (LCA)"
    ],
    "problems": [
      "Invert Binary Tree (LC 226)",
      "Maximum Depth of Binary Tree (LC 104)",
      "Lowest Common Ancestor (LC 236)",
      "Serialize and Deserialize Binary Tree (LC 297)"
    ]
  }
});
