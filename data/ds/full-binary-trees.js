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
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->left = nullptr;\n    n->right = nullptr;\n    return n;\n}\n\nNode* search(Node* root, int key) {\n    if (root == nullptr) return nullptr;\n    if (root->data == key) return root;\n    Node* found = search(root->left, key);\n    return found != nullptr ? found : search(root->right, key);\n}\n\nbool insertPair(Node* root, int parentVal, int leftVal, int rightVal) {\n    Node* p = search(root, parentVal);\n    if (p == nullptr || p->left != nullptr || p->right != nullptr)\n        return false; // parent must exist and be a leaf\n    p->left = createNode(leftVal);\n    p->right = createNode(rightVal);\n    return true;\n}\n\nbool isLeaf(Node* n) {\n    return n != nullptr && n->left == nullptr && n->right == nullptr;\n}\n\nbool deleteLeafPair(Node* root, int parentVal) {\n    Node* p = search(root, parentVal);\n    if (p == nullptr || !isLeaf(p->left) || !isLeaf(p->right))\n        return false; // both children must exist and be leaves\n    delete p->left;\n    delete p->right;\n    p->left = nullptr;\n    p->right = nullptr;\n    return true;\n}\n\nbool update(Node* root, int oldVal, int newVal) {\n    Node* target = search(root, oldVal);\n    if (target == nullptr) return false;\n    target->data = newVal;\n    return true;\n}\n\nbool isFull(Node* root) {\n    if (root == nullptr) return true;\n    if (isLeaf(root)) return true;\n    if (root->left != nullptr && root->right != nullptr)\n        return isFull(root->left) && isFull(root->right);\n    return false;\n}\n\nvoid countNodes(Node* root, int& leaves, int& internal) {\n    if (root == nullptr) return;\n    if (isLeaf(root)) leaves++;\n    else internal++;\n    countNodes(root->left, leaves, internal);\n    countNodes(root->right, leaves, internal);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid levelOrder(Node* root) {\n    if (root == nullptr) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \" \";\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n}\n\nvoid showStats(Node* root) {\n    int leaves = 0, internal = 0;\n    countNodes(root, leaves, internal);\n    cout << \"Level-order: \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Inorder    : \"; inorder(root); cout << \"\\n\";\n    cout << \"Leaves=\" << leaves << \", Internal=\" << internal\n         << \", L==I+1? \" << (leaves == internal + 1 ? \"Yes\" : \"No\")\n         << \", Full? \" << (isFull(root) ? \"Yes\" : \"No\") << \"\\n\";\n}\n\nint main() {\n    Node* root = createNode(10);\n    insertPair(root, 10, 20, 30);\n    insertPair(root, 20, 40, 50);\n    showStats(root);\n\n    cout << \"Try insertPair on internal node 10: \"\n         << (insertPair(root, 10, 60, 70) ? \"OK\" : \"Rejected\") << \"\\n\";\n\n    update(root, 30, 35);\n    cout << \"After update 30 -> 35: \"; levelOrder(root); cout << \"\\n\";\n\n    deleteLeafPair(root, 20);\n    cout << \"After deleteLeafPair(20):\\n\";\n    showStats(root);\n    return 0;\n}\n",
    "scratchOutput": "Level-order: 10 20 30 40 50 \nInorder    : 40 20 50 10 30 \nLeaves=3, Internal=2, L==I+1? Yes, Full? Yes\nTry insertPair on internal node 10: Rejected\nAfter update 30 -> 35: 10 20 35 40 50 \nAfter deleteLeafPair(20):\nLevel-order: 10 20 35 \nInorder    : 20 10 35 \nLeaves=2, Internal=1, L==I+1? Yes, Full? Yes",
    "codeSections": [
      {
        "title": "Paired Insert (`insertPair`)",
        "explanation": "Adds a left and right child together only if the parent exists and is currently a leaf, preserving fullness."
      },
      {
        "title": "Paired Delete (`deleteLeafPair`)",
        "explanation": "Deletes both children of a parent only when both are leaves, preventing single-child nodes from ever appearing."
      },
      {
        "title": "Fullness Check & Theorem",
        "explanation": "`isFull()` verifies every node has 0 or 2 children, and `countNodes()` checks the Full Binary Tree theorem `L = I + 1`."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (custom structural tree)",
    "stlNote": "The C++17 STL has no container enforcing the full binary tree invariant. Model it with a custom pointer-based `Node` class exposing paired mutation methods.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a Full (Strict) Binary Tree where every node has either 0 or 2 children, enforcing paired inserts and deletes.",
      "approach": [
        "Start with a single root node (which is a valid full tree with 0 children).",
        "Allow adding children only in pairs to a leaf (`insertPair`) and removing children only in leaf pairs (`deleteLeafPair`).",
        "Verify fullness recursively and check `leaves == internal + 1`."
      ],
      "explanation": [
        {
          "line": "if (p == nullptr || p->left != nullptr || p->right != nullptr) return false;",
          "note": "Refuses to overwrite existing children or attach under a missing node."
        },
        {
          "line": "if (p == nullptr || !isLeaf(p->left) || !isLeaf(p->right)) return false;",
          "note": "Ensures deleting children never orphans deeper subtrees or leaves a 1-child node."
        },
        {
          "line": "if (root->left != nullptr && root->right != nullptr) return isFull(root->left) && isFull(root->right);",
          "note": "A node is valid only when it has 0 children (leaf) or both children and both subtrees are full."
        },
        {
          "line": "leaves == internal + 1",
          "note": "In any non-empty full binary tree, the number of leaves is always one more than internal nodes."
        }
      ],
      "dryRun": [
        {
          "step": "Root 10 + pairs (20,30) & (40,50)",
          "detail": "Leaves = {40, 50, 30} (3), Internal = {10, 20} (2). 3 == 2 + 1, Full = Yes."
        },
        {
          "step": "Try insertPair on 10",
          "detail": "Rejected because node 10 is already an internal node."
        },
        {
          "step": "update(30, 35)",
          "detail": "Changes leaf 30 to 35; structure stays full."
        },
        {
          "step": "deleteLeafPair(20)",
          "detail": "Both 40 and 50 are leaves, so both are removed. Now Leaves = {20, 35} (2), Internal = {10} (1). Full = Yes."
        }
      ],
      "timeComplexity": "InsertPair / DeleteLeafPair / Search / Update / isFull: O(n) | Space: O(n)."
    }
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
