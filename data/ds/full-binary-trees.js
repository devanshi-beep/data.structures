window.DSA_REGISTER_DS({
  "id": "full-binary-trees",
  "num": 26,
  "category": "C",
  "title": "Full Binary Trees",
  "shortDesc": "Strict binary tree where every node has either 0 children (leaf) or 2 children (internal) — never exactly 1 child.",
  "parentRelationship": "Shape-constrained variant of `Binary Trees` (#22). Distinct from `Complete Binary Trees` (#27) (which fills left-to-right) and `Perfect Binary Trees` (#28) (which is both full and all leaves at the same depth).",
  "tags": [
    "Shape Constraint",
    "0 or 2 Children",
    "L = I + 1 Theorem",
    "Expression Trees"
  ],
  "intro": {
    "what": "A **Full Binary Tree** (also called a *strict* or *proper* binary tree) is a binary tree in which every node has **strictly either 0 or 2 children**. No node is permitted to have a single child.",
    "purpose": "Model strictly binary branching decisions or operators where every internal split produces exactly two subproblems (left operand and right operand).",
    "whyDeveloped": "Binary operators (`+`, `-`, `*`, `/`), binary compression codes (Huffman), and true/false decision splits naturally require paired children rather than unary branches.",
    "problemSolved": "Eliminates degenerate unary chains and guarantees strict combinatorial bounds between leaves (`L`), internal nodes (`I`), and total nodes (`N`).",
    "whereUsed": [
      "Arithmetic expression trees for binary operators",
      "Huffman coding trees (every symbol is a leaf; every merge combines 2 subtrees)",
      "Tournament / knockout bracket trees",
      "Spatial binary decision trees"
    ],
    "whenToUse": [
      "Every branch represents a binary split or binary operator",
      "You rely on the `L = I + 1` theorem or prefix-free binary coding",
      "Structural validation requires rejecting single-child nodes"
    ],
    "whenToAvoid": [
      "Data arrives one element at a time with arbitrary count — a full tree always has an **odd** number of nodes (`N = 2I + 1`), so even counts are impossible",
      "You need sorted key lookup — use `BST` / `AVL` / `Red-Black`"
    ]
  },
  "internalWorking": {
    "overview": "Each internal node acts as a binary junction with both `left` and `right` non-null; each leaf has both `nullptr`. Valid structural modifications must add or remove **pairs of children** simultaneously to maintain `hasLeft == hasRight` at every node.",
    "memoryLayout": "Heap-allocated nodes (`data`, `left`, `right`) identical to general binary trees. A full tree can still be unbalanced (a slanted 'full zigzag' tree is still full!).",
    "organization": "No ordering constraint between keys, and leaves do NOT have to reside at the same depth — only the per-node child count (`0` or `2`) is restricted.",
    "accessMechanism": "Because keys are unordered, lookup scans via BFS or DFS traversal (`O(n)` worst case).",
    "properties": [
      "**Fundamental Theorem:** Number of leaves `L = I + 1`, where `I` is the number of internal nodes",
      "Total node count `N = 2I + 1 = 2L - 1` — always **odd** for any non-empty full binary tree!",
      "Given `N` nodes: `I = (N - 1) / 2` and `L = (N + 1) / 2`",
      "A full binary tree can still have height up to `I = (N - 1) / 2` (it is NOT automatically balanced!)",
      "Every `Perfect Binary Tree` is full, but a full tree need not be complete or perfect"
    ],
    "allocation": "Dynamic per-node allocation performed in pairs during `insertPair()` and freed in pairs during `deleteLeafPair()` (plus full postorder cleanup in the destructor).",
    "pointersRefs": "Standard `left` and `right` pointers. The invariant checker simply tests `(node->left != nullptr) == (node->right != nullptr)` recursively.",
    "diagram": "         [10]         I = 2 internal (10, 20)\n        /    \\        L = 3 leaves (40, 50, 30)\n     [20]    [30]     Check: L == I + 1  (3 == 2 + 1) ✓\n     /  \\             Total N = 5 (odd!)\n  [40] [50]\n\nINVALID example: node with only 1 child violates fullness."
  },
  "crud": {
    "create": {
      "summary": "Create a single `root` node (`N = 1`, trivially full), then expand using **`insertPair(parent, left, right)`** at leaf nodes.",
      "details": [
        "Attaching a single child would break fullness and is rejected",
        "`insertPair` verifies the target exists and is currently a leaf (`!left && !right`)",
        "Each valid expansion adds `+2` nodes (`+1` internal, `+1` net leaf), preserving `L = I + 1`"
      ]
    },
    "read": {
      "summary": "Traverse via BFS (`findNode`) or DFS (`inorder`) — `O(n)` because keys are unordered.",
      "details": [
        "`isFullBinaryTree()` recursively verifies every node has 0 or 2 children",
        "`countHelper()` verifies `L == I + 1` dynamically"
      ]
    },
    "update": {
      "summary": "Locate node by value and overwrite `node->data` in place (shape is unchanged).",
      "details": [
        "Does not alter child pointers, so fullness is guaranteed to remain valid"
      ]
    },
    "deleteOp": {
      "summary": "Remove **paired leaf children** via `deleteLeafPair(parentVal)` — never delete a single child.",
      "details": [
        "Checks that `parent` has two children AND both children are leaves",
        "Frees both children and sets `parent->left = parent->right = nullptr`, turning `parent` back into a leaf",
        "Subtracts `2` nodes, preserving odd `N` and `L = I + 1`"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "FullBinaryTree fbt;",
        "state": "root = nullptr (empty, Full = Yes)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "createRoot(10); insertPair(10,20,30); insertPair(20,40,50)",
        "state": "N=5, L=3, I=2 (L==I+1 ✓); Level: [10, 20, 30, 40, 50]"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(50)",
        "state": "50 -> Found (Full = Yes)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Level: [10, 20, 35, 40, 50] (shape unchanged)"
      },
      {
        "step": "5. Delete",
        "operation": "deleteLeafPair(20) [removes 40 & 50]",
        "state": "Level: [10, 20, 35]; N=3, L=2, I=1 (Full = Yes)"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "Inorder: [20, 10, 35]; invariant preserved throughout"
      }
    ],
    "specialCases": {
      "summary": "Single-node insertions or deletions break the strict `0 or 2 children` rule.",
      "limitations": [
        {
          "title": "Even Node Counts Are Impossible",
          "explanation": "Every non-empty full binary tree has `N = 2I + 1`, which is strictly odd.",
          "workaround": "Always add or remove children in pairs (or leave a dummy/sentinel leaf if modeling even inputs).",
          "complexity": "O(1) invariant"
        },
        {
          "title": "Not Automatically Balanced",
          "explanation": "A slanted chain where each left child splits into `(internal, leaf)` is still full with height `O(n)`.",
          "workaround": "Combine with completeness (`Complete`/`Perfect`) or balancing (`AVL`/`RB`) when height matters.",
          "complexity": "O(n) worst height"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <vector>\n\nclass FullBinaryTree {\nprivate:\n    struct Node {\n        int data;\n        Node* left;\n        Node* right;\n        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    void clearSubtree(Node* node) {\n        if (!node) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    Node* findNode(int target) const {\n        if (!root) return nullptr;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (cur->data == target) return cur;\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return nullptr;\n    }\n\n    bool isFullHelper(Node* node) const {\n        if (!node) return true;\n        bool hasLeft = (node->left != nullptr);\n        bool hasRight = (node->right != nullptr);\n        if (hasLeft != hasRight) return false; // exactly 1 child violates fullness!\n        return isFullHelper(node->left) && isFullHelper(node->right);\n    }\n\n    void countHelper(Node* node, int& leaves, int& internal) const {\n        if (!node) return;\n        if (!node->left && !node->right) {\n            ++leaves;\n        } else {\n            ++internal;\n            countHelper(node->left, leaves, internal);\n            countHelper(node->right, leaves, internal);\n        }\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\npublic:\n    FullBinaryTree() : root(nullptr) {}\n    FullBinaryTree(const FullBinaryTree&) = delete;\n    FullBinaryTree& operator=(const FullBinaryTree&) = delete;\n    ~FullBinaryTree() { clear(); }\n\n    void clear() {\n        clearSubtree(root);\n        root = nullptr;\n    }\n\n    bool createRoot(int val) {\n        clear();\n        root = new Node(val);\n        return true;\n    }\n\n    // Preserves Full Binary Tree property: attaches BOTH left and right to a LEAF node\n    bool insertPair(int parentVal, int leftVal, int rightVal) {\n        Node* p = findNode(parentVal);\n        if (!p) {\n            std::cout << \"  [Reject] Parent \" << parentVal << \" not found.\\n\";\n            return false;\n        }\n        if (p->left || p->right) {\n            std::cout << \"  [Reject] Node \" << parentVal << \" already has children.\\n\";\n            return false;\n        }\n        p->left = new Node(leftVal);\n        p->right = new Node(rightVal);\n        return true;\n    }\n\n    bool search(int target) const {\n        return findNode(target) != nullptr;\n    }\n\n    bool update(int oldVal, int newVal) {\n        Node* n = findNode(oldVal);\n        if (!n) return false;\n        n->data = newVal;\n        return true;\n    }\n\n    // Preserves Full Binary Tree property: deletes BOTH children only if both are leaves\n    bool deleteLeafPair(int parentVal) {\n        Node* p = findNode(parentVal);\n        if (!p || !p->left || !p->right) {\n            std::cout << \"  [Reject] Node \" << parentVal << \" does not have a pair of children.\\n\";\n            return false;\n        }\n        bool leftIsLeaf = (!p->left->left && !p->left->right);\n        bool rightIsLeaf = (!p->right->left && !p->right->right);\n        if (!leftIsLeaf || !rightIsLeaf) {\n            std::cout << \"  [Reject] Children of \" << parentVal << \" are not both leaves.\\n\";\n            return false;\n        }\n        delete p->left;\n        delete p->right;\n        p->left = nullptr;\n        p->right = nullptr;\n        return true;\n    }\n\n    bool isFullBinaryTree() const {\n        return isFullHelper(root);\n    }\n\n    void display(const char* label) const {\n        std::vector<int> in;\n        inorderHelper(root, in);\n        int leaves = 0, internal = 0;\n        countHelper(root, leaves, internal);\n\n        std::cout << label << \"\\n  Level-order: [\";\n        if (root) {\n            std::queue<Node*> q;\n            q.push(root);\n            bool first = true;\n            while (!q.empty()) {\n                Node* cur = q.front();\n                q.pop();\n                if (!first) std::cout << \", \";\n                first = false;\n                std::cout << cur->data;\n                if (cur->left) q.push(cur->left);\n                if (cur->right) q.push(cur->right);\n            }\n        }\n        std::cout << \"]\\n  Inorder    : [\";\n        for (std::size_t i = 0; i < in.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << in[i];\n        }\n        std::cout << \"]\\n  Leaves(L)=\" << leaves << \", Internal(I)=\" << internal\n                  << \", Total(N)=\" << (leaves + internal)\n                  << \" | L==I+1? \" << (leaves == internal + 1 ? \"Yes\" : \"No\")\n                  << \" | Full? \" << (isFullBinaryTree() ? \"Yes\" : \"No\") << \"\\n\";\n    }\n};\n\nint main() {\n    FullBinaryTree fbt;\n    fbt.createRoot(10);\n    fbt.insertPair(10, 20, 30);\n    fbt.insertPair(20, 40, 50);\n    fbt.display(\"After creating root 10 and inserting pairs (20,30) & (40,50):\");\n\n    std::cout << \"\\nSearch 50: \" << (fbt.search(50) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    std::cout << \"\\nUpdate 30 -> 35:\\n\";\n    fbt.update(30, 35);\n    fbt.display(\"After update 30 -> 35:\");\n\n    std::cout << \"\\nAttempt invalid deleteLeafPair(10) (child 20 is internal):\\n\";\n    fbt.deleteLeafPair(10);\n\n    std::cout << \"\\nValid deleteLeafPair(20) (removes 40 and 50 together):\\n\";\n    fbt.deleteLeafPair(20);\n    fbt.display(\"Final Full Binary Tree:\");\n    return 0;\n}\n",
    "scratchOutput": "After creating root 10 and inserting pairs (20,30) & (40,50):\n  Level-order: [10, 20, 30, 40, 50]\n  Inorder    : [40, 20, 50, 10, 30]\n  Leaves(L)=3, Internal(I)=2, Total(N)=5 | L==I+1? Yes | Full? Yes\n\nSearch 50: Found\n\nUpdate 30 -> 35:\nAfter update 30 -> 35:\n  Level-order: [10, 20, 35, 40, 50]\n  Inorder    : [40, 20, 50, 10, 35]\n  Leaves(L)=3, Internal(I)=2, Total(N)=5 | L==I+1? Yes | Full? Yes\n\nAttempt invalid deleteLeafPair(10) (child 20 is internal):\n  [Reject] Children of 10 are not both leaves.\n\nValid deleteLeafPair(20) (removes 40 and 50 together):\nFinal Full Binary Tree:\n  Level-order: [10, 20, 35]\n  Inorder    : [20, 10, 35]\n  Leaves(L)=2, Internal(I)=1, Total(N)=3 | L==I+1? Yes | Full? Yes",
    "codeSections": [
      {
        "title": "Paired Insert (`insertPair`)",
        "explanation": "Strictly rejects missing parents or non-leaf parents so every expansion turns one leaf into one internal node with two new leaf children."
      },
      {
        "title": "Paired Delete (`deleteLeafPair`)",
        "explanation": "Refuses deletion unless both children exist and are themselves leaves, guaranteeing no dangling single-child node can ever appear."
      },
      {
        "title": "Fullness & Theorem Verifier",
        "explanation": "`isFullHelper` validates `(left != nullptr) == (right != nullptr)` recursively, while `countHelper` verifies `L == I + 1`."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (custom structural tree)",
    "stlNote": "The C++17 STL has no container enforcing the full binary tree invariant. Model it with a custom pointer-based `Node` class exposing paired mutation methods.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(n²)*",
        "worst": "O(n²)*",
        "space": "O(n)",
        "why": "Creating `root` is `O(1)`; calling `insertPair` (with BFS lookup) `I` times costs `O(n²)` total (*`O(n)` if you hold parent pointers)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Finds parent leaf by BFS (or `O(1)` given direct pointer) and allocates 2 child nodes."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "No key ordering exists, so search may visit all nodes."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Only `root` is `O(1)`; arbitrary nodes require traversal."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "BFS lookup followed by `O(1)` in-place payload update."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "BFS locates parent, validates both children are leaves, and deletes both."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(h) / O(w)",
        "why": "Every node is visited once in DFS or BFS."
      }
    ],
    "note": "If callers pass a `Node*` handle directly to `insertPair` / `deleteLeafPair`, those structural edits run in `O(1)` time."
  },
  "practicalUses": {
    "realWorld": [
      "Huffman compression trees",
      "Expression parse trees for binary operators",
      "Single-elimination tournament brackets"
    ],
    "programming": [
      "Generating all structurally distinct full binary trees (Catalan numbers)",
      "Serialization with explicit leaf/internal bit markers"
    ],
    "competitive": [
      "Counting full binary trees (`DP`) and Catalan number problems",
      "Segment tree shapes (note: a standard recursive segment tree is a full binary tree!)"
    ],
    "interviews": [
      "Distinguish Full vs Complete vs Perfect binary trees",
      "Prove `L = I + 1` by induction",
      "Generate all possible FBT of size `n`"
    ],
    "algorithms": [
      "Huffman Tree construction",
      "Bottom-up DP over pairs of subtrees",
      "Expression tree evaluation"
    ],
    "problems": [
      "All Possible Full Binary Trees (LC 894)",
      "Verify Preorder Serialization (LC 331)",
      "Check Completeness vs Fullness variants"
    ]
  }
});
