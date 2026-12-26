window.DSA_REGISTER_DS({
  "id": "red-black-trees",
  "num": 25,
  "category": "C",
  "title": "Red-Black Trees",
  "shortDesc": "Self-balancing BST using 1-bit node colors (RED/BLACK) and a NIL sentinel to guarantee O(log n) height with at most O(1) rotations per insert or delete.",
  "parentRelationship": "Self-balancing specialization of `Binary Search Trees (BST)` (#23) and sibling of `AVL Trees` (#24). Powers C++ STL's `std::set`, `std::map`, `std::multiset`, and `std::multimap`.",
  "tags": [
    "Self-Balancing",
    "STL Backing",
    "NIL Sentinel",
    "Color Rules",
    "O(1) Rotations"
  ],
  "intro": {
    "what": "A **Red-Black Tree** is a self-balancing Binary Search Tree where each node carries one extra bit of color (`RED` or `BLACK`) and obeys five invariants ensuring no root-to-leaf path is more than **twice as long** as any other.",
    "purpose": "Guarantee `O(log n)` worst-case search, insertion, and deletion while capping structural rotations to a small constant (`≤ 2` on insert, `≤ 3` on delete) — ideal for general-purpose libraries.",
    "whyDeveloped": "AVL trees require up to `O(log n)` rotations during deletion. Red-Black trees (Bayer 1972; Guibas & Sedgewick 1978) relax the balance constraint slightly using coloring so updates stay fast with minimal pointer churn.",
    "problemSolved": "Delivers predictable `O(log n)` worst-case performance across arbitrary mixed read/write workloads without the deletion rotation overhead of AVL trees.",
    "whereUsed": [
      "C++ STL `std::set`, `std::map`, `std::multiset`, `std::multimap`",
      "Linux kernel Completely Fair Scheduler (CFS) and `rbtree` subsystem",
      "Java `TreeMap` / `TreeSet` and `HashMap` bucket treeification (JDK 8+)",
      "Database query planners and memory allocators"
    ],
    "whenToUse": [
      "General-purpose ordered dictionary with mixed reads, inserts, and deletes",
      "Write-heavy ordered workloads where minimizing rotations matters",
      "In C++ production code, simply use `std::set` / `std::map`!"
    ],
    "whenToAvoid": [
      "Purely read-heavy index where every nanosecond of lookup depth counts — `AVL` or sorted `std::vector` can be faster",
      "You don't need sorted order — hash tables give `O(1)` average lookup"
    ]
  },
  "internalWorking": {
    "overview": "Red-Black trees use a shared **black `NIL` sentinel node** representing every external null leaf, eliminating null-pointer checks during fix-ups. Newly inserted nodes start `RED` (preserving black-height immediately), then `insertFixup` resolves red-red conflicts. Deletions that remove a `BLACK` node create a 'double-black' deficit resolved by `deleteFixup` across 4 sibling cases.",
    "memoryLayout": "Each node stores `data`, `color` (enum/bit), `left`, `right`, and `parent` pointers (32–40 bytes on 64-bit). All absent children and the root's parent point to the single heap-allocated `NIL` sentinel node (`color = BLACK`).",
    "organization": "Five invariants enforce balance: (1) Every node is RED or BLACK. (2) Root is BLACK. (3) Every `NIL` leaf is BLACK. (4) No RED node has a RED child (no consecutive reds). (5) Every root-to-NIL path contains the exact same number of BLACK nodes (**black-height** `bh`).",
    "accessMechanism": "Standard BST descent comparing keys against `cur->data` until reaching `target` or `NIL`. Because the longest path alternates B-R-B-R and the shortest is all B, max height is strictly `<= 2 * log2(n + 1)`.",
    "properties": [
      "Maximum height `h <= 2 * log2(n + 1)` (guarantees `O(log n)` worst case)",
      "Insert performs at most **2 rotations** (and `O(log n)` recolorings in worst case)",
      "Delete performs at most **3 rotations** (Case 1 + Case 3 + Case 4)",
      "Equivalent isomorphic model: **2-3-4 B-Tree** (a black node plus red children forms one 2/3/4-node)",
      "Parent pointers enable iterative `insertFixup`, `deleteFixup`, and `O(1)` amortized iterator increment (`++it`)"
    ],
    "allocation": "One `NIL` sentinel allocated in the constructor and freed in the destructor after freeing all real nodes. Regular nodes are heap-allocated on insert and freed on delete.",
    "pointersRefs": "Four structural pointers per node (`left`, `right`, `parent`, plus shared `NIL`). Note the critical CLRS line on 2-child delete when `y->parent == z`: explicitly set `x->parent = y` even when `x == NIL`, so `deleteFixup(x)` finds its sibling!",
    "diagram": "         [20:B]           Black-height (incl. NIL) = 3\n        /      \\          Every path from root to NIL\n    [10:B]    [40:R]      contains exactly 3 BLACK nodes!\n    /   \\     /    \\\n  NIL   NIL [30:B] [50:B]\n            /   \\  /   \\\n          NIL  NIL NIL NIL\n\nAll NIL pointers share ONE BLACK sentinel node."
  },
  "crud": {
    "create": {
      "summary": "BST-insert a new **`RED`** node (children & parent wired to `NIL`), then run **`insertFixup(z)`** to restore invariants.",
      "details": [
        "**Case 1 (Red uncle):** Recolor parent & uncle `BLACK`, grandparent `RED`, move `z` up to grandparent",
        "**Case 2 (Black uncle, triangle LR/RL):** Rotate parent to turn triangle into a line (falls directly into Case 3)",
        "**Case 3 (Black uncle, line LL/RR):** Recolor parent `BLACK` & grandparent `RED`, rotate grandparent — loop terminates",
        "Always force `root->color = BLACK` after the loop"
      ]
    },
    "read": {
      "summary": "Standard iterative BST lookup stopping at `NIL` in guaranteed `O(log n)` worst-case time.",
      "details": [
        "Color bits are ignored during search",
        "Inorder traversal outputs keys in strictly ascending order",
        "`verifyRBProperties()` validates ALL 5 RB invariants plus strict BST bounds"
      ]
    },
    "update": {
      "summary": "Delete `oldKey` (running full `deleteFixup` if black) and insert `newKey` (running full `insertFixup`).",
      "details": [
        "Safely preserves both BST ordering and all 5 RB coloring invariants",
        "When using `std::map<K, V>`, updating only the *value* `V` is direct `O(log n)` without deletion or rebalancing"
      ]
    },
    "deleteOp": {
      "summary": "Use `transplant()` for BST removal (3 cases), record `yOriginalColor`, and if `BLACK`, run full **`deleteFixup(x)`** across all **4 sibling cases**.",
      "details": [
        "**Case 1 (Red sibling `w`):** Recolor `w` BLACK, `x->parent` RED, rotate parent toward `x`, refresh `w` (guarantees `w` is now BLACK)",
        "**Case 2 (Black `w`, both children BLACK):** Recolor `w` RED, push extra-black problem up to `x = x->parent`",
        "**Case 3 (Black `w`, near child RED, far child BLACK):** Recolor near child BLACK, `w` RED, rotate `w` away from `x`, refresh `w` (falls into Case 4)",
        "**Case 4 (Black `w`, far child RED):** Copy parent color to `w`, set parent & far child BLACK, rotate parent toward `x`, set `x = root` to finish"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "RedBlackTree rbt;",
        "state": "root = NIL (BLACK sentinel)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 10, 20, 30, 40, 50",
        "state": "Rotations + recolors keep root=20:B; Level: [20:B, 10:B, 40:B, 30:R, 50:R], bh=3"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(30)",
        "state": "30 -> Found (RB Valid = Yes)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Delete red leaf 30 (no fixup) + insert 35; Inorder: [10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20)",
        "state": "20 replaced by succ 35; full RB fix-up if black removed; RB Valid = Yes"
      },
      {
        "step": "6. Final",
        "operation": "12-key stress test",
        "state": "All 5 RB invariants held after every single insert and delete"
      }
    ],
    "specialCases": {
      "summary": "Red-Black trees are notoriously subtle to code from scratch — the `NIL` parent pointer and symmetric cases must be exact.",
      "limitations": [
        {
          "title": "Writing `x->parent = y` When `x == NIL`",
          "explanation": "If `z`'s inorder successor `y` is `z`'s direct right child and `y->right == NIL`, `deleteFixup(NIL)` reads `NIL->parent` to find the sibling.",
          "workaround": "Always execute `x->parent = y;` unconditionally when `y->parent == z` (safe because `NIL` is a real heap object, not `nullptr`).",
          "complexity": "O(1)"
        },
        {
          "title": "Higher Memory Overhead per Node",
          "explanation": "Storing `parent` + `color` makes each node larger than a raw BST/AVL node.",
          "workaround": "Pack color into the low alignment bit of a pointer in low-level engines (like Linux kernel `rb_node`).",
          "complexity": "8–16 bytes/node"
        },
        {
          "title": "Implementation Complexity",
          "explanation": "Mirror symmetry bugs in `insertFixup` / `deleteFixup` are easy to introduce without an invariant checker.",
          "workaround": "Always test against `verifyRBProperties()` across many insertions and deletions, or use `std::set` / `std::map`.",
          "complexity": "Testing safety"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <vector>\n\nclass RedBlackTree {\nprivate:\n    enum Color { RED, BLACK };\n\n    struct Node {\n        int data;\n        Color color;\n        Node* left;\n        Node* right;\n        Node* parent;\n        Node(int val, Color c, Node* nil)\n            : data(val), color(c), left(nil), right(nil), parent(nil) {}\n    };\n\n    Node* NIL;\n    Node* root;\n\n    void leftRotate(Node* x) {\n        Node* y = x->right;\n        x->right = y->left;\n        if (y->left != NIL) {\n            y->left->parent = x;\n        }\n        y->parent = x->parent;\n        if (x->parent == NIL) {\n            root = y;\n        } else if (x == x->parent->left) {\n            x->parent->left = y;\n        } else {\n            x->parent->right = y;\n        }\n        y->left = x;\n        x->parent = y;\n    }\n\n    void rightRotate(Node* y) {\n        Node* x = y->left;\n        y->left = x->right;\n        if (x->right != NIL) {\n            x->right->parent = y;\n        }\n        x->parent = y->parent;\n        if (y->parent == NIL) {\n            root = x;\n        } else if (y == y->parent->right) {\n            y->parent->right = x;\n        } else {\n            y->parent->left = x;\n        }\n        x->right = y;\n        y->parent = x;\n    }\n\n    void transplant(Node* u, Node* v) {\n        if (u->parent == NIL) {\n            root = v;\n        } else if (u == u->parent->left) {\n            u->parent->left = v;\n        } else {\n            u->parent->right = v;\n        }\n        v->parent = u->parent;\n    }\n\n    Node* minimum(Node* node) const {\n        while (node->left != NIL) {\n            node = node->left;\n        }\n        return node;\n    }\n\n    Node* findNode(int key) const {\n        Node* cur = root;\n        while (cur != NIL) {\n            if (key == cur->data) return cur;\n            cur = (key < cur->data) ? cur->left : cur->right;\n        }\n        return NIL;\n    }\n\n    // Complete Insert Fix-Up (all 3 symmetric cases)\n    void insertFixup(Node* z) {\n        while (z->parent->color == RED) {\n            if (z->parent == z->parent->parent->left) {\n                Node* uncle = z->parent->parent->right;\n                if (uncle->color == RED) {\n                    // Case 1: Red uncle -> recolor parent, uncle, grandparent\n                    z->parent->color = BLACK;\n                    uncle->color = BLACK;\n                    z->parent->parent->color = RED;\n                    z = z->parent->parent;\n                } else {\n                    if (z == z->parent->right) {\n                        // Case 2: Triangle (LR) -> rotate left into line\n                        z = z->parent;\n                        leftRotate(z);\n                    }\n                    // Case 3: Line (LL) -> recolor and rotate right\n                    z->parent->color = BLACK;\n                    z->parent->parent->color = RED;\n                    rightRotate(z->parent->parent);\n                }\n            } else {\n                Node* uncle = z->parent->parent->left;\n                if (uncle->color == RED) {\n                    // Mirror Case 1: Red uncle\n                    z->parent->color = BLACK;\n                    uncle->color = BLACK;\n                    z->parent->parent->color = RED;\n                    z = z->parent->parent;\n                } else {\n                    if (z == z->parent->left) {\n                        // Mirror Case 2: Triangle (RL) -> rotate right into line\n                        z = z->parent;\n                        rightRotate(z);\n                    }\n                    // Mirror Case 3: Line (RR) -> recolor and rotate left\n                    z->parent->color = BLACK;\n                    z->parent->parent->color = RED;\n                    leftRotate(z->parent->parent);\n                }\n            }\n        }\n        root->color = BLACK;\n    }\n\n    // Complete Delete Fix-Up (all 4 symmetric sibling cases)\n    void deleteFixup(Node* x) {\n        while (x != root && x->color == BLACK) {\n            if (x == x->parent->left) {\n                Node* w = x->parent->right; // sibling\n                if (w->color == RED) {\n                    // Case 1: Red sibling -> recolor & left-rotate parent\n                    w->color = BLACK;\n                    x->parent->color = RED;\n                    leftRotate(x->parent);\n                    w = x->parent->right;\n                }\n                if (w->left->color == BLACK && w->right->color == BLACK) {\n                    // Case 2: Black sibling with 2 black children\n                    w->color = RED;\n                    x = x->parent;\n                } else {\n                    if (w->right->color == BLACK) {\n                        // Case 3: Black sibling, near child red, far child black\n                        w->left->color = BLACK;\n                        w->color = RED;\n                        rightRotate(w);\n                        w = x->parent->right;\n                    }\n                    // Case 4: Black sibling, far child red\n                    w->color = x->parent->color;\n                    x->parent->color = BLACK;\n                    w->right->color = BLACK;\n                    leftRotate(x->parent);\n                    x = root;\n                }\n            } else {\n                Node* w = x->parent->left; // mirror sibling\n                if (w->color == RED) {\n                    // Mirror Case 1\n                    w->color = BLACK;\n                    x->parent->color = RED;\n                    rightRotate(x->parent);\n                    w = x->parent->left;\n                }\n                if (w->right->color == BLACK && w->left->color == BLACK) {\n                    // Mirror Case 2\n                    w->color = RED;\n                    x = x->parent;\n                } else {\n                    if (w->left->color == BLACK) {\n                        // Mirror Case 3\n                        w->right->color = BLACK;\n                        w->color = RED;\n                        leftRotate(w);\n                        w = x->parent->left;\n                    }\n                    // Mirror Case 4\n                    w->color = x->parent->color;\n                    x->parent->color = BLACK;\n                    w->left->color = BLACK;\n                    rightRotate(x->parent);\n                    x = root;\n                }\n            }\n        }\n        x->color = BLACK;\n    }\n\n    void clearSubtree(Node* node) {\n        if (node == NIL) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (node == NIL) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\n    // Returns black-height if valid, or -1 on any RB/BST violation\n    int verifySubtree(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {\n        if (node == NIL) return 1; // NIL counts as 1 black node\n        if (node->color != RED && node->color != BLACK) return -1;\n        if (hasMin && node->data <= minVal) return -1;\n        if (hasMax && node->data >= maxVal) return -1;\n        if (node->color == RED) {\n            if (node->left->color == RED || node->right->color == RED) return -1;\n        }\n        int lbh = verifySubtree(node->left, hasMin, minVal, true, node->data);\n        int rbh = verifySubtree(node->right, true, node->data, hasMax, maxVal);\n        if (lbh == -1 || rbh == -1 || lbh != rbh) return -1;\n        return lbh + (node->color == BLACK ? 1 : 0);\n    }\n\npublic:\n    RedBlackTree() {\n        NIL = new Node(0, BLACK, nullptr);\n        NIL->left = NIL;\n        NIL->right = NIL;\n        NIL->parent = NIL;\n        root = NIL;\n    }\n\n    RedBlackTree(const RedBlackTree&) = delete;\n    RedBlackTree& operator=(const RedBlackTree&) = delete;\n\n    ~RedBlackTree() {\n        clear();\n        delete NIL;\n    }\n\n    void clear() {\n        clearSubtree(root);\n        root = NIL;\n    }\n\n    bool insert(int key) {\n        Node* z = new Node(key, RED, NIL);\n        Node* y = NIL;\n        Node* x = root;\n        while (x != NIL) {\n            y = x;\n            if (key == x->data) {\n                delete z;\n                return false; // ignore duplicates\n            }\n            x = (key < x->data) ? x->left : x->right;\n        }\n        z->parent = y;\n        if (y == NIL) {\n            root = z;\n        } else if (key < y->data) {\n            y->left = z;\n        } else {\n            y->right = z;\n        }\n        insertFixup(z);\n        return true;\n    }\n\n    void create(const std::vector<int>& keys) {\n        clear();\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            insert(keys[i]);\n        }\n    }\n\n    bool search(int key) const {\n        return findNode(key) != NIL;\n    }\n\n    bool deleteElement(int key) {\n        Node* z = findNode(key);\n        if (z == NIL) return false;\n\n        Node* y = z;\n        Color yOriginalColor = y->color;\n        Node* x = NIL;\n\n        if (z->left == NIL) {\n            x = z->right;\n            transplant(z, z->right);\n        } else if (z->right == NIL) {\n            x = z->left;\n            transplant(z, z->left);\n        } else {\n            y = minimum(z->right);\n            yOriginalColor = y->color;\n            x = y->right;\n            if (y->parent == z) {\n                x->parent = y; // essential when x == NIL\n            } else {\n                transplant(y, y->right);\n                y->right = z->right;\n                y->right->parent = y;\n            }\n            transplant(z, y);\n            y->left = z->left;\n            y->left->parent = y;\n            y->color = z->color;\n        }\n\n        delete z;\n        if (yOriginalColor == BLACK) {\n            deleteFixup(x);\n        }\n        return true;\n    }\n\n    bool update(int oldKey, int newKey) {\n        if (!search(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (search(newKey)) return false;\n        deleteElement(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    bool verifyRBProperties() const {\n        if (NIL->color != BLACK) return false;\n        if (root->color != BLACK) return false;\n        return verifySubtree(root, false, 0, false, 0) != -1;\n    }\n\n    void display(const char* label) const {\n        std::vector<int> in;\n        inorderHelper(root, in);\n        std::cout << label << \"\\n  Inorder: [\";\n        for (std::size_t i = 0; i < in.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << in[i];\n        }\n        std::cout << \"]\\n  Level-order (val:C): [\";\n        if (root != NIL) {\n            std::queue<Node*> q;\n            q.push(root);\n            bool first = true;\n            while (!q.empty()) {\n                Node* cur = q.front();\n                q.pop();\n                if (!first) std::cout << \", \";\n                first = false;\n                std::cout << cur->data << \":\" << (cur->color == RED ? \"R\" : \"B\");\n                if (cur->left != NIL) q.push(cur->left);\n                if (cur->right != NIL) q.push(cur->right);\n            }\n        }\n        int bh = verifySubtree(root, false, 0, false, 0);\n        std::cout << \"]\\n  RB Valid? \" << (verifyRBProperties() ? \"Yes\" : \"No\")\n                  << \" (black-height incl. NIL = \" << bh << \")\\n\";\n    }\n};\n\nint main() {\n    RedBlackTree rbt;\n    rbt.create({10, 20, 30, 40, 50});\n    rbt.display(\"After create {10, 20, 30, 40, 50}:\");\n\n    std::cout << \"\\nSearch 30: \" << (rbt.search(30) ? \"Found\" : \"Not found\") << \"\\n\";\n    rbt.update(30, 35);\n    rbt.display(\"After update 30 -> 35:\");\n\n    rbt.deleteElement(20);\n    rbt.display(\"After delete 20:\");\n\n    // Stress-test all insert & delete fix-up paths\n    RedBlackTree stress;\n    int inserts[] = {41, 38, 31, 12, 19, 8, 25, 60, 55, 70, 5, 15};\n    bool allValid = true;\n    for (int i = 0; i < 12; ++i) {\n        stress.insert(inserts[i]);\n        if (!stress.verifyRBProperties()) allValid = false;\n    }\n    int deletes[] = {8, 12, 19, 31, 38, 41, 55, 60, 25, 70, 5, 15};\n    for (int i = 0; i < 12; ++i) {\n        stress.deleteElement(deletes[i]);\n        if (!stress.verifyRBProperties()) allValid = false;\n    }\n    std::cout << \"\\nStress test (12 inserts + 12 full deletes): \"\n              << (allValid ? \"ALL RB INVARIANTS HELD\" : \"VIOLATION\") << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "After create {10, 20, 30, 40, 50}:\n  Inorder: [10, 20, 30, 40, 50]\n  Level-order (val:C): [20:B, 10:B, 40:B, 30:R, 50:R]\n  RB Valid? Yes (black-height incl. NIL = 3)\n\nSearch 30: Found\nAfter update 30 -> 35:\n  Inorder: [10, 20, 35, 40, 50]\n  Level-order (val:C): [20:B, 10:B, 40:B, 35:R, 50:R]\n  RB Valid? Yes (black-height incl. NIL = 3)\nAfter delete 20:\n  Inorder: [10, 35, 40, 50]\n  Level-order (val:C): [35:B, 10:B, 40:B, 50:R]\n  RB Valid? Yes (black-height incl. NIL = 3)\n\nStress test (12 inserts + 12 full deletes): ALL RB INVARIANTS HELD",
    "codeSections": [
      {
        "title": "NIL Sentinel & Rotations",
        "explanation": "Allocates one shared `BLACK` `NIL` sentinel so rotations and fix-ups never dereference `nullptr`. `leftRotate` and `rightRotate` carefully maintain all `parent` links and `root`."
      },
      {
        "title": "Complete `insertFixup` (3 Cases)",
        "explanation": "Handles red uncle recoloring (Case 1), triangle-to-line rotation (Case 2), and line rotation + recolor (Case 3) symmetrically for both left and right parents."
      },
      {
        "title": "`transplant` & Complete `deleteFixup` (4 Cases)",
        "explanation": "Implements full CLRS deletion including `x->parent = y` for `NIL`, and all 4 symmetric sibling fix-up cases whenever a `BLACK` node is removed."
      },
      {
        "title": "Full 5-Invariant Verifier (`verifyRBProperties`)",
        "explanation": "Recursively verifies BST ordering, color validity, BLACK root & NIL, no red-red edges, and identical black-height across every root-to-NIL path."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> / std::map<K, V>",
    "stlNote": "In GCC (`libstdc++`), Clang (`libc++`), and MSVC STL, **`std::set`, `std::map`, `std::multiset`, and `std::multimap` are literally implemented as Red-Black Trees**.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <set>\n#include <string>\n\nint main() {\n    // In GCC libstdc++, Clang libc++, and MSVC STL, std::set and std::map\n    // are implemented directly as Red-Black Trees!\n    std::set<int> rbtSet = {10, 20, 30, 40, 50};\n    std::cout << \"std::set: \";\n    for (std::set<int>::const_iterator it = rbtSet.begin(); it != rbtSet.end(); ++it) {\n        std::cout << *it << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Update 30 -> 35 (erase + insert)\n    rbtSet.erase(30);\n    rbtSet.insert(35);\n    rbtSet.erase(20);\n    std::cout << \"After update(30->35) & delete(20): \";\n    for (std::set<int>::const_iterator it = rbtSet.begin(); it != rbtSet.end(); ++it) {\n        std::cout << *it << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Key-value Red-Black Tree via std::map\n    std::map<int, std::string> labels;\n    labels[10] = \"root-low\";\n    labels[35] = \"mid\";\n    labels[50] = \"high\";\n    labels[35] = \"mid-updated\"; // value update is O(log n) without rebalancing\n    std::cout << \"std::map[35] = \" << labels[35] << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "std::set: 10 20 30 40 50 \nAfter update(30->35) & delete(20): 10 35 40 50 \nstd::map[35] = mid-updated",
    "stlHighlights": [
      {
        "aspect": "Exact Data Structure",
        "detail": "Red-Black Tree with header sentinel node storing `begin()`, `rbegin()`, and `root`."
      },
      {
        "aspect": "Iterator Stability",
        "detail": "Inserting or erasing other keys does NOT invalidate iterators or references to untouched nodes."
      },
      {
        "aspect": "Key vs Value Update",
        "detail": "Keys are immutable (`erase` + `insert` or C++17 `extract()`). In `std::map`, modifying the mapped value `m[k] = v` is direct and needs zero rebalancing."
      },
      {
        "aspect": "Complexity Guarantee",
        "detail": "Strict `O(log n)` worst-case insert, erase, find, `lower_bound`, and `upper_bound`."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n)",
        "why": "Inserting `n` keys into an RB tree guarantees `O(n log n)` regardless of input order."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Iterative descent + iterative fix-up; at most 2 rotations."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Height strictly `<= 2 log2(n + 1)`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Key-based descent from `root` to target node or `NIL`."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Delete old key + insert new key (both iterative `O(log n)` time, `O(1)` space)."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Transplant + iterative fix-up; at most 3 rotations."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n)",
        "why": "Recursive inorder uses `O(log n)` stack (or `O(1)` space using `parent` pointers)."
      }
    ],
    "note": "Red-Black trees use **`O(1)` extra space** for iterative insert and delete (thanks to `parent` pointers) and cap structural rotations at 2 (insert) and 3 (delete)."
  },
  "practicalUses": {
    "realWorld": [
      "Linux kernel CFS CPU scheduler",
      "C++ `std::map` / `std::set` standard library",
      "Java `TreeMap` & `HashMap` bucket trees",
      "Nginx timers and virtual memory trackers"
    ],
    "programming": [
      "Any sorted associative dictionary with frequent updates",
      "Persistent / functional ordered maps (left-leaning RB trees)"
    ],
    "competitive": [
      "Used constantly via `std::set` / `std::map` / `std::multiset`",
      "Sweep-line events & sliding-window medians"
    ],
    "interviews": [
      "Explain the 5 Red-Black invariants & black-height proof",
      "AVL vs Red-Black trade-offs (reads vs writes)",
      "Why C++ STL chose Red-Black over AVL"
    ],
    "algorithms": [
      "Isomorphic 2-3-4 B-Tree mapping",
      "Left-Leaning Red-Black (LLRB) simplification",
      "Color-flip & double-black elimination"
    ],
    "problems": [
      "Contains Duplicate III (LC 220 - using `std::set`)",
      "My Calendar I / II (LC 729 - using `std::map`)",
      "Range Module (LC 715)"
    ]
  }
});
