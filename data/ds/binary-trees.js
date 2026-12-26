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
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->left = nullptr;\n    n->right = nullptr;\n    return n;\n}\n\nNode* insert(Node* root, int val) {\n    if (root == nullptr) return createNode(val);\n\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        if (curr->left == nullptr) {\n            curr->left = createNode(val);\n            return root;\n        }\n        q.push(curr->left);\n        if (curr->right == nullptr) {\n            curr->right = createNode(val);\n            return root;\n        }\n        q.push(curr->right);\n    }\n    return root;\n}\n\nNode* search(Node* root, int key) {\n    if (root == nullptr) return nullptr;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        if (curr->data == key) return curr;\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n    return nullptr;\n}\n\nbool update(Node* root, int oldVal, int newVal) {\n    Node* target = search(root, oldVal);\n    if (target == nullptr) return false;\n    target->data = newVal;\n    return true;\n}\n\nNode* deleteNode(Node* root, int key) {\n    if (root == nullptr) return nullptr;\n    if (root->left == nullptr && root->right == nullptr) {\n        if (root->data == key) {\n            delete root;\n            return nullptr;\n        }\n        return root;\n    }\n\n    queue<Node*> q;\n    q.push(root);\n    Node* target = nullptr;\n    Node* deepest = nullptr;\n    Node* parent = nullptr;\n\n    while (!q.empty()) {\n        deepest = q.front();\n        q.pop();\n        if (deepest->data == key) target = deepest;\n        if (deepest->left != nullptr) {\n            parent = deepest;\n            q.push(deepest->left);\n        }\n        if (deepest->right != nullptr) {\n            parent = deepest;\n            q.push(deepest->right);\n        }\n    }\n\n    if (target != nullptr) {\n        target->data = deepest->data;\n        if (parent->right == deepest) parent->right = nullptr;\n        else parent->left = nullptr;\n        delete deepest;\n    }\n    return root;\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid preorder(Node* root) {\n    if (root == nullptr) return;\n    cout << root->data << \" \";\n    preorder(root->left);\n    preorder(root->right);\n}\n\nvoid postorder(Node* root) {\n    if (root == nullptr) return;\n    postorder(root->left);\n    postorder(root->right);\n    cout << root->data << \" \";\n}\n\nvoid levelOrder(Node* root) {\n    if (root == nullptr) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \" \";\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n}\n\nint height(Node* root) {\n    if (root == nullptr) return -1;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    return (lh > rh ? lh : rh) + 1;\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++) {\n        root = insert(root, values[i]);\n    }\n\n    cout << \"Level-order: \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Inorder    : \"; inorder(root); cout << \"\\n\";\n    cout << \"Preorder   : \"; preorder(root); cout << \"\\n\";\n    cout << \"Postorder  : \"; postorder(root); cout << \"\\n\";\n    cout << \"Height (edges): \" << height(root) << \"\\n\";\n\n    cout << \"Search 30: \" << (search(root, 30) != nullptr ? \"Found\" : \"Not found\") << \"\\n\";\n    cout << \"Search 99: \" << (search(root, 99) != nullptr ? \"Found\" : \"Not found\") << \"\\n\";\n\n    update(root, 30, 35);\n    cout << \"After update 30 -> 35: \"; levelOrder(root); cout << \"\\n\";\n\n    root = deleteNode(root, 20);\n    cout << \"After delete 20: \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Inorder        : \"; inorder(root); cout << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "Level-order: 10 20 30 40 50 \nInorder    : 40 20 50 10 30 \nPreorder   : 10 20 40 50 30 \nPostorder  : 40 50 20 30 10 \nHeight (edges): 2\nSearch 30: Found\nSearch 99: Not found\nAfter update 30 -> 35: 10 20 35 40 50 \nAfter delete 20: 10 50 35 40 \nInorder        : 40 50 10 35 ",
    "codeSections": [
      {
        "title": "Node Structure & Helper",
        "explanation": "Defines a simple `Node` struct with `data`, `left`, and `right` pointers, plus `createNode()` to allocate a new leaf."
      },
      {
        "title": "Level-Order Insert",
        "explanation": "Uses a `queue<Node*>` to scan top-to-bottom, left-to-right and attach the new node at the first empty child slot."
      },
      {
        "title": "Search & Update",
        "explanation": "BFS visits every node until the key is found. Because a general binary tree has no ordering rule, `update()` overwrites `data` directly."
      },
      {
        "title": "Deepest-Node Delete",
        "explanation": "A single BFS finds `target`, the `deepest` rightmost node, and its `parent`, copies the deepest value into `target`, and deletes the deepest leaf."
      },
      {
        "title": "Traversals & Height",
        "explanation": "Implements recursive `inorder`, `preorder`, `postorder`, queue-based `levelOrder`, and recursive edge-count `height()`."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (custom node structure)",
    "stlNote": "The C++17 STL does not ship a general unordered binary tree container. Ordered associative containers (`std::set`, `std::map`) use self-balancing Red-Black Trees, and `std::priority_queue` uses a heap-ordered array. For arbitrary binary trees, implement a custom `Node` class (or use an index-mapped `std::vector` if the tree is dense/complete).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a general binary tree supporting level-order insertion, search, in-place update, deepest-node deletion, all four traversals, and height calculation.",
      "approach": [
        "Represent each node with `data`, `left`, and `right` pointers.",
        "Use a `queue<Node*>` (BFS) for level-order insert, search, and finding the deepest rightmost node during deletion.",
        "Use recursion for `inorder`, `preorder`, `postorder`, and `height` because every subtree is itself a smaller binary tree."
      ],
      "explanation": [
        {
          "line": "struct Node { int data; Node* left; Node* right; };",
          "note": "Each node stores one integer and links to at most two children."
        },
        {
          "line": "if (curr->left == nullptr) { curr->left = createNode(val); return root; }",
          "note": "Insert fills the first missing child slot found by BFS, keeping the tree compact."
        },
        {
          "line": "if (target != nullptr) { target->data = deepest->data; ... delete deepest; }",
          "note": "Swapping in the deepest node avoids leaving holes in the tree when deleting an internal node."
        },
        {
          "line": "if (root == nullptr) return -1;",
          "note": "Returning -1 for an empty tree makes a single-node tree have height 0 (number of edges)."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30, 40, 50",
          "detail": "Level-order tree becomes root 10; children (20, 30); children of 20 are (40, 50)."
        },
        {
          "step": "Traversals & height",
          "detail": "Inorder prints 40 20 50 10 30; Preorder 10 20 40 50 30; Postorder 40 50 20 30 10; height is 2 edges."
        },
        {
          "step": "update(30, 35)",
          "detail": "BFS finds node 30 and changes its data to 35 in place."
        },
        {
          "step": "deleteNode(20)",
          "detail": "BFS finds target=20, deepest=50, parent=20. Node 20's data becomes 50 and leaf 50 is deleted."
        }
      ],
      "timeComplexity": "Insert / Search / Update / Delete: O(n) | Traversals & Height: O(n) | Space: O(n) for queue or recursion stack."
    }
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
