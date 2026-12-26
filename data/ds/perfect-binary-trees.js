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
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <vector>\n\nclass PerfectBinaryTree {\nprivate:\n    struct Node {\n        int data;\n        Node* left;\n        Node* right;\n        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n    int heightVal; // edge-count height (-1 when empty)\n\n    void clearSubtree(Node* node) {\n        if (!node) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    static std::size_t expectedNodesForHeight(int h) {\n        if (h < 0) return 0;\n        return (static_cast<std::size_t>(1) << (h + 1)) - 1;\n    }\n\n    Node* findNode(int target) const {\n        if (!root) return nullptr;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (cur->data == target) return cur;\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return nullptr;\n    }\n\n    int leftSpineDepth(Node* node) const {\n        int d = 0;\n        while (node) {\n            ++d;\n            node = node->left;\n        }\n        return d;\n    }\n\n    bool isPerfectHelper(Node* node, int expectedDepth, int level) const {\n        if (!node) return true;\n        if (!node->left && !node->right) {\n            return (expectedDepth == level + 1); // leaf must sit at exact bottom level\n        }\n        if (!node->left || !node->right) {\n            return false; // internal node must have both children\n        }\n        return isPerfectHelper(node->left, expectedDepth, level + 1) &&\n               isPerfectHelper(node->right, expectedDepth, level + 1);\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\n    std::size_t countNodes(Node* node) const {\n        if (!node) return 0;\n        return 1 + countNodes(node->left) + countNodes(node->right);\n    }\n\npublic:\n    PerfectBinaryTree() : root(nullptr), heightVal(-1) {}\n    PerfectBinaryTree(const PerfectBinaryTree&) = delete;\n    PerfectBinaryTree& operator=(const PerfectBinaryTree&) = delete;\n    ~PerfectBinaryTree() { clear(); }\n\n    void clear() {\n        clearSubtree(root);\n        root = nullptr;\n        heightVal = -1;\n    }\n\n    // Builds a strictly perfect binary tree of edge-height h (requires 2^(h+1) - 1 values)\n    bool buildPerfect(int h, const std::vector<int>& values) {\n        std::size_t need = expectedNodesForHeight(h);\n        if (values.size() != need) {\n            std::cout << \"  [Reject] Height \" << h << \" requires exactly \" << need\n                      << \" nodes, got \" << values.size() << \".\\n\";\n            return false;\n        }\n        clear();\n        heightVal = h;\n        if (need == 0) return true;\n\n        std::vector<Node*> nodes(need, nullptr);\n        for (std::size_t i = 0; i < need; ++i) {\n            nodes[i] = new Node(values[i]);\n        }\n        for (std::size_t i = 0; i < need; ++i) {\n            std::size_t l = 2 * i + 1;\n            std::size_t r = 2 * i + 2;\n            if (l < need) nodes[i]->left = nodes[l];\n            if (r < need) nodes[i]->right = nodes[r];\n        }\n        root = nodes[0];\n        return true;\n    }\n\n    // Explains why single-node insert violates perfection\n    bool tryInsertSingle(int val) {\n        std::cout << \"  [Reject] Single-node insert(\" << val\n                  << \") breaks perfection: node count becomes N+1 != 2^(h+1)-1.\\n\";\n        return false;\n    }\n\n    // Explains why single-node delete violates perfection\n    bool tryDeleteSingle(int val) {\n        std::cout << \"  [Reject] Single-node delete(\" << val\n                  << \") breaks perfection: leaves would sit at mixed depths.\\n\";\n        return false;\n    }\n\n    // Valid structural deletion: remove the entire bottom level at once\n    bool trimLastLevel() {\n        if (!root) return false;\n        if (heightVal == 0) {\n            clear();\n            return true;\n        }\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            if (cur->left && !cur->left->left) {\n                delete cur->left;\n                delete cur->right;\n                cur->left = nullptr;\n                cur->right = nullptr;\n            } else if (cur->left) {\n                q.push(cur->left);\n                q.push(cur->right);\n            }\n        }\n        --heightVal;\n        return true;\n    }\n\n    bool search(int target) const {\n        return findNode(target) != nullptr;\n    }\n\n    bool update(int oldVal, int newVal) {\n        Node* n = findNode(oldVal);\n        if (!n) return false;\n        n->data = newVal;\n        return true;\n    }\n\n    bool isPerfect() const {\n        if (!root) return true;\n        int d = leftSpineDepth(root);\n        return isPerfectHelper(root, d, 0);\n    }\n\n    void display(const char* label) const {\n        std::vector<int> in;\n        inorderHelper(root, in);\n        std::cout << label << \"\\n  Level-order: [\";\n        if (root) {\n            std::queue<Node*> q;\n            q.push(root);\n            bool first = true;\n            while (!q.empty()) {\n                Node* cur = q.front();\n                q.pop();\n                if (!first) std::cout << \", \";\n                first = false;\n                std::cout << cur->data;\n                if (cur->left) q.push(cur->left);\n                if (cur->right) q.push(cur->right);\n            }\n        }\n        std::cout << \"]\\n  Inorder    : [\";\n        for (std::size_t i = 0; i < in.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << in[i];\n        }\n        std::size_t n = countNodes(root);\n        std::cout << \"]\\n  Height=\" << heightVal << \", Nodes=\" << n\n                  << \" (2^(h+1)-1=\" << expectedNodesForHeight(heightVal)\n                  << \"), Perfect? \" << (isPerfect() ? \"Yes\" : \"No\") << \"\\n\";\n    }\n};\n\nint main() {\n    PerfectBinaryTree pbt;\n\n    std::cout << \"Attempt buildPerfect with 5 nodes (10..50):\\n\";\n    pbt.buildPerfect(2, {10, 20, 30, 40, 50});\n\n    std::cout << \"\\nBuild valid height-2 perfect tree (7 nodes: 10..70):\\n\";\n    pbt.buildPerfect(2, {10, 20, 30, 40, 50, 60, 70});\n    pbt.display(\"Height-2 Perfect Binary Tree:\");\n\n    std::cout << \"\\nSearch 60: \" << (pbt.search(60) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    pbt.update(30, 35);\n    pbt.display(\"\\nAfter update 30 -> 35:\");\n\n    std::cout << \"\\nSingle-node mutation guards:\\n\";\n    pbt.tryInsertSingle(80);\n    pbt.tryDeleteSingle(20);\n\n    std::cout << \"\\nTrim entire bottom level (valid perfection-preserving delete):\\n\";\n    pbt.trimLastLevel();\n    pbt.display(\"Height-1 Perfect Binary Tree:\");\n    return 0;\n}\n",
    "scratchOutput": "Attempt buildPerfect with 5 nodes (10..50):\n  [Reject] Height 2 requires exactly 7 nodes, got 5.\n\nBuild valid height-2 perfect tree (7 nodes: 10..70):\nHeight-2 Perfect Binary Tree:\n  Level-order: [10, 20, 30, 40, 50, 60, 70]\n  Inorder    : [40, 20, 50, 10, 60, 30, 70]\n  Height=2, Nodes=7 (2^(h+1)-1=7), Perfect? Yes\n\nSearch 60: Found\n\nAfter update 30 -> 35:\n  Level-order: [10, 20, 35, 40, 50, 60, 70]\n  Inorder    : [40, 20, 50, 10, 60, 35, 70]\n  Height=2, Nodes=7 (2^(h+1)-1=7), Perfect? Yes\n\nSingle-node mutation guards:\n  [Reject] Single-node insert(80) breaks perfection: node count becomes N+1 != 2^(h+1)-1.\n  [Reject] Single-node delete(20) breaks perfection: leaves would sit at mixed depths.\n\nTrim entire bottom level (valid perfection-preserving delete):\nHeight-1 Perfect Binary Tree:\n  Level-order: [10, 20, 35]\n  Inorder    : [20, 10, 35]\n  Height=1, Nodes=3 (2^(h+1)-1=3), Perfect? Yes",
    "codeSections": [
      {
        "title": "Height-Checked Construction (`buildPerfect`)",
        "explanation": "Computes `2^(h+1) - 1` using bit shift `1 << (h + 1)`, rejects invalid counts (like `5`), and links all levels cleanly in `O(n)`."
      },
      {
        "title": "Mutation Guards (`tryInsertSingle`, `tryDeleteSingle`)",
        "explanation": "Explicitly documents and rejects single-node insert/delete to teach why perfection cannot survive single mutations."
      },
      {
        "title": "Level-Wise Deletion (`trimLastLevel`)",
        "explanation": "Frees the entire bottom level of `2^h` leaves together and decrements `heightVal`, preserving perfection."
      },
      {
        "title": "Exact Verifier (`isPerfect`)",
        "explanation": "Computes expected depth from the left spine and confirms every leaf matches that exact depth while every internal node has both children."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (fixed-size vector/array model)",
    "stlNote": "The C++17 STL has no perfect binary tree container. Because valid sizes are strictly `2^(h+1) - 1`, static perfect binary trees are typically represented with a fixed-size `std::vector<T>((1 << (h + 1)) - 1)` using complete-tree index math (`2*i + 1`, `2*i + 2`).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
