window.DSA_REGISTER_DS({
  "id": "perfect-binary-trees",
  "num": 28,
  "category": "C",
  "title": "Perfect Binary Trees",
  "shortDesc": "Ideal symmetric binary tree where every internal node has 2 children AND every leaf sits at the exact same depth, holding exactly 2^(h+1) - 1 nodes.",
  "parentRelationship": "Strictest shape constraint in the `Binary Trees` (#22) family — simultaneously a `Full Binary Tree` (#26) AND a `Complete Binary Tree` (#27).",
  "tags": [
    "Fully Symmetric",
    "2^(h+1)-1 Nodes",
    "All Leaves Same Depth",
    "Static Structure"
  ],
  "intro": {
    "what": "A **Perfect Binary Tree** is a binary tree in which **every internal node has exactly two children** AND **every leaf resides at the exact same depth `h`**. Every single level `k ∈ [0, h]` is completely saturated with `2^k` nodes.",
    "purpose": "Serve as the theoretical ideal baseline for tree height/node bounds and model fixed symmetric hierarchies such as knockout brackets and balanced power-of-two layouts.",
    "whyDeveloped": "Provides exact closed-form formulas relating height `h`, leaves `L`, internal nodes `I`, and total nodes `N`, forming the benchmark against which BST, AVL, and heap efficiency are measured.",
    "problemSolved": "Eliminates all shape irregularity — every root-to-leaf path has identical length `h`, maximizing packing density for a given height.",
    "whereUsed": [
      "Theoretical upper/lower bound proofs in algorithm analysis",
      "Power-of-two knockout tournaments (2, 4, 8, 16 teams)",
      "Static full-level segment trees (when `n` is padded to a power of 2)",
      "Balanced recursive call trees (e.g. merge sort on power-of-two sizes)"
    ],
    "whenToUse": [
      "Input size is fixed to `2^(h+1) - 1` (or padded with identity elements)",
      "Every leaf must sit at an exact uniform distance from `root`",
      "Teaching exact tree formulas and recursive symmetry"
    ],
    "whenToAvoid": [
      "Data requires arbitrary single-node insertions or deletions — **any single add/remove instantly destroys perfection!**",
      "Input sizes are arbitrary non-(2^k - 1) counts without padding"
    ]
  },
  "internalWorking": {
    "overview": "A perfect binary tree of edge-height `h` has strictly **`N = 2^(h+1) - 1`** nodes: `2^h` leaves at level `h` and `2^h - 1` internal nodes across levels `0..h-1`. Because valid node counts grow exponentially (`1, 3, 7, 15, 31, ...`), mutating a single node always breaks the invariant.",
    "memoryLayout": "Can be stored either with pointers (`data`, `left`, `right`) as shown in the class below (explicitly checking leaf depths) OR compactly in an array of exact size `2^(h+1) - 1` with zero wasted slots.",
    "organization": "Every level `k` (`0 <= k <= h`) contains exactly `2^k` nodes. Notice that the bottom level alone holds **more than half** of the entire tree (`2^h` leaves vs `2^h - 1` internal nodes!).",
    "accessMechanism": "With pointers, value search scans nodes via BFS/DFS (`O(n)`). With an array layout, index access is `O(1)` and level `k` starts cleanly at index `2^k - 1`.",
    "properties": [
      "Exact total nodes (edge-height `h`): **`N = 2^(h+1) - 1`** (e.g. `h=0 → 1`, `h=1 → 3`, `h=2 → 7`, `h=3 → 15`)",
      "Exact leaves: **`L = 2^h`**; exact internal nodes: **`I = 2^h - 1`** (`L = I + 1` holds!)",
      "Exact height from node count: **`h = log2(N + 1) - 1`**",
      "Every Perfect Binary Tree is BOTH **Full** and **Complete**",
      "Any single-node insertion or deletion makes `N` even and destroys perfection immediately"
    ],
    "allocation": "Allocates exactly `2^(h+1) - 1` nodes during `buildPerfect(h, values)`. Structural deletion trims an entire bottom level (`trimLastLevel()`) so `h` drops by 1 and perfection survives.",
    "pointersRefs": "Standard `left` and `right` pointers wired in level-order during `buildPerfect`. `isPerfect()` walks the leftmost spine to find `expectedDepth`, then verifies every leaf equals it and every internal node has two children.",
    "diagram": "Height h = 2  ->  N = 2^(2+1) - 1 = 7 nodes\n\n           [10]           level 0: 2^0 = 1 node\n         /      \\\n      [20]      [30]      level 1: 2^1 = 2 nodes\n     /   \\     /   \\\n   [40] [50] [60] [70]    level 2: 2^2 = 4 leaves\n\nI = 3 internal, L = 4 leaves, ALL leaves at depth 2."
  },
  "crud": {
    "create": {
      "summary": "Build the entire level-complete tree at once via **`buildPerfect(h, values)`** requiring strictly `2^(h+1) - 1` values.",
      "details": [
        "Rejects counts like `5` (for `h=2`, needs `7` nodes) because perfection cannot hold",
        "Single-node `insert()` is explicitly invalid on a perfect binary tree (`N + 1` is even and breaks uniform leaf depth)",
        "To grow validly, you must expand an entire new level of `2^(h+1)` nodes simultaneously"
      ]
    },
    "read": {
      "summary": "Search via BFS/DFS (`O(n)`) and verify perfection by comparing every leaf's depth against the left-spine depth.",
      "details": [
        "`isPerfect()` checks both full (`0` or `2` children) and equal leaf depths",
        "`expectedNodesForHeight(h)` confirms `N == 2^(h+1) - 1`"
      ]
    },
    "update": {
      "summary": "Locate any existing node by value and overwrite `node->data` in place.",
      "details": [
        "Safe in-place because structure and depths do not change"
      ]
    },
    "deleteOp": {
      "summary": "Single-node deletion breaks perfection; valid deletion **removes an entire bottom level** (`trimLastLevel()`).",
      "details": [
        "Deleting one node leaves `N - 1` (even) and creates mixed leaf depths",
        "`trimLastLevel()` frees all `2^h` leaves together and decrements `heightVal`, leaving a perfect tree of height `h - 1`",
        "On a height-0 tree (single root), `trimLastLevel()` clears the tree to empty"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "buildPerfect(2, {10..50}) [5 nodes]",
        "state": "REJECTED — height 2 requires exactly 7 nodes (2^3 - 1)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "buildPerfect(2, {10,20,30,40,50,60,70})",
        "state": "h=2, N=7, L=4, I=3 (Perfect = Yes)"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(60)",
        "state": "60 -> Found (level 2)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Level-order: [10, 20, 35, 40, 50, 60, 70] (Perfect = Yes)"
      },
      {
        "step": "5. Delete",
        "operation": "tryDeleteSingle(20) -> trimLastLevel()",
        "state": "Single delete REJECTED; trim removes {40,50,60,70} -> [10, 20, 35]"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "h=1, N=3 (2^2 - 1), Perfect = Yes"
      }
    ],
    "specialCases": {
      "summary": "Perfect binary trees are **rigid static shapes** — dynamic element-by-element mutations violate the definition.",
      "limitations": [
        {
          "title": "Single-Node Insert Breaks Perfection",
          "explanation": "Adding 1 node changes `N` from `2^(h+1) - 1` to `2^(h+1)`, placing a lone leaf one level deeper than all others.",
          "workaround": "Use a `Complete Binary Tree` (array/heap) or `AVL`/`Red-Black` tree for dynamic single-node inserts, or buffer an entire level of `2^(h+1)` nodes before attaching.",
          "complexity": "O(2^h) level batch"
        },
        {
          "title": "Single-Node Delete Breaks Perfection",
          "explanation": "Removing 1 leaf creates mixed depths; removing 1 internal node leaves a gap.",
          "workaround": "Only remove entire bottom levels (`trimLastLevel()`) or replace deleted slots with a sentinel/tombstone value.",
          "complexity": "O(n) trim / O(1) tombstone"
        },
        {
          "title": "Exponential Level Growth",
          "explanation": "Each additional height level doubles the total memory required.",
          "workaround": "Store in a flat array of size `2^(h+1) - 1` when padding is acceptable (as in iterative segment trees).",
          "complexity": "O(2^h) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->left = nullptr;\n    n->right = nullptr;\n    return n;\n}\n\nNode* buildFromArray(int vals[], int n, int i) {\n    if (i >= n) return nullptr;\n    Node* node = createNode(vals[i]);\n    node->left = buildFromArray(vals, n, 2 * i + 1);\n    node->right = buildFromArray(vals, n, 2 * i + 2);\n    return node;\n}\n\nNode* buildPerfect(int vals[], int n, int h) {\n    int required = (1 << (h + 1)) - 1;\n    if (n != required) {\n        cout << \"Reject: height \" << h << \" needs \" << required\n             << \" nodes, got \" << n << \"\\n\";\n        return nullptr;\n    }\n    return buildFromArray(vals, n, 0);\n}\n\nint leftDepth(Node* root) {\n    int d = 0;\n    while (root != nullptr) {\n        d++;\n        root = root->left;\n    }\n    return d;\n}\n\nbool isPerfect(Node* root, int depth, int level) {\n    if (root == nullptr) return true;\n    if (root->left == nullptr && root->right == nullptr)\n        return depth == level + 1;\n    if (root->left == nullptr || root->right == nullptr)\n        return false;\n    return isPerfect(root->left, depth, level + 1) &&\n           isPerfect(root->right, depth, level + 1);\n}\n\nbool search(Node* root, int key) {\n    if (root == nullptr) return false;\n    if (root->data == key) return true;\n    return search(root->left, key) || search(root->right, key);\n}\n\nbool update(Node* root, int oldVal, int newVal) {\n    if (root == nullptr) return false;\n    if (root->data == oldVal) { root->data = newVal; return true; }\n    return update(root->left, oldVal, newVal) || update(root->right, oldVal, newVal);\n}\n\nvoid trimLastLevel(Node* root) {\n    if (root == nullptr || root->left == nullptr) return;\n    if (root->left->left == nullptr && root->right->right == nullptr) {\n        delete root->left;\n        delete root->right;\n        root->left = nullptr;\n        root->right = nullptr;\n        return;\n    }\n    trimLastLevel(root->left);\n    trimLastLevel(root->right);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid levelOrder(Node* root) {\n    if (root == nullptr) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \" \";\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n}\n\nvoid showInfo(Node* root, int h) {\n    int d = leftDepth(root);\n    cout << \"Level-order: \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Inorder    : \"; inorder(root); cout << \"\\n\";\n    cout << \"Height=\" << h << \", Expected nodes=\" << ((1 << (h + 1)) - 1)\n         << \", Perfect? \" << (isPerfect(root, d, 0) ? \"Yes\" : \"No\") << \"\\n\";\n}\n\nint main() {\n    int badVals[] = {10, 20, 30, 40, 50};\n    buildPerfect(badVals, 5, 2);\n\n    int vals[] = {10, 20, 30, 40, 50, 60, 70};\n    int h = 2;\n    Node* root = buildPerfect(vals, 7, h);\n    showInfo(root, h);\n\n    cout << \"Search 60: \" << (search(root, 60) ? \"Found\" : \"Not found\") << \"\\n\";\n    update(root, 30, 35);\n    cout << \"After update 30 -> 35: \"; levelOrder(root); cout << \"\\n\";\n\n    // Remove entire bottom level to keep the tree perfect\n    trimLastLevel(root);\n    h--;\n    cout << \"After trimLastLevel:\\n\";\n    showInfo(root, h);\n    return 0;\n}\n",
    "scratchOutput": "Reject: height 2 needs 7 nodes, got 5\nLevel-order: 10 20 30 40 50 60 70 \nInorder    : 40 20 50 10 60 30 70 \nHeight=2, Expected nodes=7, Perfect? Yes\nSearch 60: Found\nAfter update 30 -> 35: 10 20 35 40 50 60 70 \nAfter trimLastLevel:\nLevel-order: 10 20 35 \nInorder    : 20 10 35 \nHeight=1, Expected nodes=3, Perfect? Yes",
    "codeSections": [
      {
        "title": "Height-Checked Builder (`buildPerfect`)",
        "explanation": "Computes the exact required count `2^(h+1) - 1`, rejects invalid inputs (like 5 nodes for height 2), and links all nodes recursively."
      },
      {
        "title": "Perfection Verifier (`isPerfect`)",
        "explanation": "Measures depth along the leftmost path, then verifies every leaf sits at that exact depth and every internal node has two children."
      },
      {
        "title": "Search & In-Place Update",
        "explanation": "Simple recursive DFS finds keys and updates node values without changing tree shape."
      },
      {
        "title": "Level-Wise Delete (`trimLastLevel`)",
        "explanation": "Deletes the entire bottom row of leaves together because removing a single node would break perfection."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (fixed-size vector/array model)",
    "stlNote": "The C++17 STL has no perfect binary tree container. Because valid sizes are strictly `2^(h+1) - 1`, static perfect binary trees are typically represented with a fixed-size `std::vector<T>((1 << (h + 1)) - 1)` using complete-tree index math (`2*i + 1`, `2*i + 2`).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Build, verify, search, update, and trim a Perfect Binary Tree where every internal node has 2 children and all leaves share the exact same depth.",
      "approach": [
        "Check that the input array has exactly `2^(h+1) - 1` nodes before building the tree.",
        "Build recursively with heap-style indices (`2*i+1`, `2*i+2`) so every level fills completely.",
        "Verify perfection by comparing every leaf's level against the leftmost leaf's depth, and trim an entire bottom level when shrinking."
      ],
      "explanation": [
        {
          "line": "int required = (1 << (h + 1)) - 1;",
          "note": "Uses bit shifting to compute `2^(h+1) - 1` accurately for integer heights."
        },
        {
          "line": "node->left = buildFromArray(vals, n, 2 * i + 1);",
          "note": "Links each node to its left and right children directly from the input array."
        },
        {
          "line": "if (root->left == nullptr && root->right == nullptr) return depth == level + 1;",
          "note": "Every leaf must lie on the exact same bottom level."
        },
        {
          "line": "if (root->left->left == nullptr && root->right->right == nullptr)",
          "note": "Stops one level above the bottom so both leaf children can be deleted together."
        }
      ],
      "dryRun": [
        {
          "step": "buildPerfect(badVals, 5, 2)",
          "detail": "Height 2 needs `2^3 - 1 = 7` nodes, so 5 nodes are rejected."
        },
        {
          "step": "buildPerfect(vals, 7, 2)",
          "detail": "Builds root 10, level-1 (20,30), leaves (40,50,60,70). `leftDepth` = 3, all leaves at depth 3 -> Perfect = Yes."
        },
        {
          "step": "search(60) & update(30, 35)",
          "detail": "Finds 60, then overwrites 30 with 35 in place."
        },
        {
          "step": "trimLastLevel()",
          "detail": "Deletes leaves (40,50) and (60,70), leaving height-1 perfect tree {10, 20, 35}."
        }
      ],
      "timeComplexity": "buildPerfect / isPerfect / search / update / trimLastLevel: O(n) | Space: O(n)."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Builds all `n = 2^(h+1) - 1` nodes and wires children in a single pass."
      },
      {
        "op": "Insertion",
        "best": "O(2^h)",
        "avg": "O(2^h)",
        "worst": "O(2^h)",
        "space": "O(2^h)",
        "why": "Single insert is invalid; adding a valid full bottom level attaches `2^(h+1)` nodes."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Unordered payloads require traversal (`O(log n)` only if values are also BST-ordered)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "`root` is `O(1)` in pointer layout; arbitrary nodes are `O(1)` if stored in a flat array."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Find node via BFS then overwrite `data` in place."
      },
      {
        "op": "Deletion",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(w)",
        "why": "Single delete is invalid; `trimLastLevel()` visits and removes all `2^h ≈ n/2` leaves."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(h) / O(w)",
        "why": "Visits every node once; exact height `h = log2(n + 1) - 1`."
      }
    ],
    "note": "In a perfect binary tree, the bottom level holds `2^h = (n + 1) / 2` nodes — strictly **more than half** of the entire tree."
  },
  "practicalUses": {
    "realWorld": [
      "Knockout sports tournament brackets",
      "Symmetric binary decision networks",
      "Worst-case capacity planning & tree height bounds"
    ],
    "programming": [
      "Power-of-two padded segment trees",
      "Populating `next` right pointers level by level",
      "Proving recursion tree costs in Master Theorem"
    ],
    "competitive": [
      "Exact `2^k` divide-and-conquer trees",
      "Complete-vs-perfect node counting math"
    ],
    "interviews": [
      "Differentiate Full, Complete, Perfect, and Balanced trees",
      "State exact formulas `N = 2^(h+1) - 1`, `L = 2^h`, `I = 2^h - 1`",
      "Connect every level's `next` pointer in `O(1)` extra space"
    ],
    "algorithms": [
      "Level-pointer linking (LC 116)",
      "Master Theorem recursion tree analysis",
      "Static array-indexed binary trees"
    ],
    "problems": [
      "Populating Next Right Pointers in Each Node (LC 116)",
      "Count Complete Tree Nodes (LC 222)",
      "Maximum Depth / Symmetry checks (LC 101, 104)"
    ]
  }
});
