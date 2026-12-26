window.DSA_REGISTER_DS({
  "id": "avl-trees",
  "num": 24,
  "category": "C",
  "title": "AVL Trees",
  "shortDesc": "Strictly height-balanced BST where every node's balance factor stays in {-1, 0, +1} via LL, RR, LR, and RL rotations.",
  "parentRelationship": "Strict self-balancing specialization of `Binary Search Trees (BST)` (#23). Sibling to `Red-Black Trees` (#25), trading slightly more rotations for tighter height bounds.",
  "tags": [
    "Self-Balancing",
    "BST",
    "Strict Height",
    "Rotations",
    "O(log n) Guaranteed"
  ],
  "intro": {
    "what": "An **AVL Tree** (Adelson-Velsky and Landis, 1962) is the first self-balancing Binary Search Tree. After every insertion or deletion, it maintains the **balance invariant** `balanceFactor(node) = height(left) - height(right) ∈ {-1, 0, +1}` for every node using local pointer rotations.",
    "purpose": "Guarantee strict `O(log n)` worst-case time for search, insert, and delete regardless of input arrival order, while keeping tree height as tight as possible (`≤ 1.44 log2(n)`).",
    "whyDeveloped": "Plain BSTs collapse into `O(n)` chains on sorted or adversarial input. AVL trees enforce a strict height invariant so performance never degrades.",
    "problemSolved": "Eliminates worst-case skew in BSTs and minimizes average search depth compared to more loosely balanced trees like Red-Black trees.",
    "whereUsed": [
      "Read-heavy in-memory indexes where lookups far outnumber writes",
      "Real-time systems requiring tight deterministic lookup latency",
      "Geometry / sweep-line interval structures needing fast ordered queries"
    ],
    "whenToUse": [
      "Lookups dominate modifications (tighter height `1.44 log n` beats Red-Black's `2 log n`)",
      "You need guaranteed worst-case `O(log n)` height with simple balance-factor logic",
      "Sorted or adversarial insertion orders are expected"
    ],
    "whenToAvoid": [
      "Workload is heavily insert/delete dominated — `Red-Black Trees` perform fewer rotations on deletion",
      "You want standard library convenience — C++ STL provides Red-Black (`std::set`/`std::map`), not AVL"
    ]
  },
  "internalWorking": {
    "overview": "Every node caches its subtree `height` (leaf = `1`, null = `0`). After a standard BST insert or delete unwinds along the ancestor path, each ancestor recomputes `height` and checks `bf = h(left) - h(right)`. Whenever `|bf| == 2`, one of four rotation cases (`LL`, `RR`, `LR`, `RL`) restores `|bf| ≤ 1` without violating BST ordering.",
    "memoryLayout": "Same heap-allocated node layout as BST plus one integer `height` field (4 bytes). On 64-bit systems, `data` (4) + `height` (4) fills the 8 bytes before `left` (8) and `right` (8) — **zero extra padding overhead** compared to plain BST!",
    "organization": "Maintains both the global BST ordering invariant and the local AVL height invariant `|h(L) - h(R)| ≤ 1` at every single node. Subtree heights stay balanced across all leaves.",
    "accessMechanism": "Identical to BST: walk left/right by key comparison from `root`. Because height is strictly bounded by `~1.44 * log2(n + 2)`, lookup depth never explodes.",
    "properties": [
      "Balance factor `bf = height(left) - height(right)` is always `-1`, `0`, or `+1`",
      "Strict worst-case height bound: `h < 1.4404 * log2(n + 2) - 0.328`",
      "Insert causes at most **1 single or 1 double rotation** (`O(1)` rotations total)",
      "Delete may trigger up to **`O(log n)` rotations** as imbalances propagate up to `root`",
      "Minimum nodes of height `h` follow Fibonacci recurrence: `N(h) = N(h-1) + N(h-2) + 1`"
    ],
    "allocation": "Dynamic per-node heap allocation; rotations only rewire 3 pointers and update 2 node heights without allocating or copying payloads.",
    "pointersRefs": "Uses `left` and `right` pointers. Because `rebalance()` returns the new subtree root, recursion cleanly reattaches rotated roots to parents (`node->left = ...`, `node->right = ...`).",
    "diagram": "LL (Right Rotate y):          LR (Left x, then Right y):\n     y  (bf=+2)                    y (+2)         y         z\n    /                             /              /         / \\\n   x (+1)    ===>     x          x (-1)  ===>   z   ===>  x   y\n  /                  / \\          \\            /\n z                  z   y          z          x\n\nRR is mirror of LL (Left Rotate). RL is mirror of LR (Right then Left)."
  },
  "crud": {
    "create": {
      "summary": "Perform standard BST insertion, then call `rebalance()` on every ancestor as recursion unwinds.",
      "details": [
        "Insert key at leaf with `height = 1`",
        "On unwind: update `height`, compute `bf = h(L) - h(R)`",
        "`bf > 1` & `bf(L) >= 0` → **LL** (`rotateRight`); `bf(L) < 0` → **LR** (`rotateLeft(L)` then `rotateRight`)",
        "`bf < -1` & `bf(R) <= 0` → **RR** (`rotateLeft`); `bf(R) > 0` → **RL** (`rotateRight(R)` then `rotateLeft`)"
      ]
    },
    "read": {
      "summary": "Pure BST lookup guaranteed to finish in `O(log n)` even after sorted inserts.",
      "details": [
        "Iterative root-to-leaf descent uses `O(1)` extra space",
        "Inorder traversal outputs all keys in sorted order",
        "Level-order printing `(value:balanceFactor)` confirms every `bf ∈ {-1, 0, +1}`"
      ]
    },
    "update": {
      "summary": "Update key safely via `deleteElement(oldKey)` + `insert(newKey)` — both automatically rebalance.",
      "details": [
        "Checks that `oldKey` exists and `newKey` does not already exist",
        "Avoids in-place mutation that would break BST ordering"
      ]
    },
    "deleteOp": {
      "summary": "Perform standard 3-case BST deletion, then call `rebalance()` on every ancestor up to `root`.",
      "details": [
        "Leaf, 1-child, and 2-child (inorder successor) deletion matches BST",
        "Crucial subtle rule on delete: check `getBalance(node->left) >= 0` (NOT `> 0`) for LL, and `<= 0` for RR — a child with `bf == 0` uses a single rotation!",
        "Unlike insert, rebalancing may continue all the way to the root (`O(log n)` rotations worst case)"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "AVLTree avl;",
        "state": "root = nullptr, height = 0"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 10, 20, 30, 40, 50",
        "state": "RR rotations promote 20 then 40; Level (v:bf): [20:-1, 10:0, 40:0, 30:0, 50:0], h=3"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(40)",
        "state": "40 -> Found in 2 comparisons (Valid AVL = Yes)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Delete 30 + insert 35; Inorder: [10, 20, 35, 40, 50], h=3"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20)",
        "state": "20 replaced by succ 35 & rebalanced; Inorder: [10, 35, 40, 50]"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "All nodes satisfy |bf| <= 1 and strict BST ordering"
      }
    ],
    "specialCases": {
      "summary": "Height caching and delete rebalance conditions are the two most common AVL implementation traps.",
      "limitations": [
        {
          "title": "Rotation Order of Height Updates",
          "explanation": "Updating the new root's height BEFORE the old root's height reads stale child heights and corrupts all ancestors.",
          "workaround": "In `rotateRight(y)` update `y` first, then `x`; in `rotateLeft(x)` update `x` first, then `y`.",
          "complexity": "O(1)"
        },
        {
          "title": "Delete Child Balance == 0",
          "explanation": "Using `key < node->left->data` (like insert) fails during deletion because no single inserted key caused the imbalance.",
          "workaround": "Use `getBalance(node->left) < 0` for LR (so `0` falls into single LL rotation) and `getBalance(node->right) > 0` for RL.",
          "complexity": "O(1)"
        },
        {
          "title": "Frequent Deletions",
          "explanation": "Deleting can trigger `O(log n)` rotations up the spine, slightly slower than Red-Black's `O(1)` rotations.",
          "workaround": "Choose Red-Black Trees (`std::set`/`std::map`) for write-heavy workloads.",
          "complexity": "O(log n) rotations"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nclass AVLTree {\nprivate:\n    struct Node {\n        int data;\n        int height;\n        Node* left;\n        Node* right;\n        explicit Node(int val) : data(val), height(1), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    static int getHeight(Node* n) {\n        return n ? n->height : 0;\n    }\n\n    static int getBalance(Node* n) {\n        return n ? (getHeight(n->left) - getHeight(n->right)) : 0;\n    }\n\n    static void updateHeight(Node* n) {\n        if (n) {\n            n->height = 1 + std::max(getHeight(n->left), getHeight(n->right));\n        }\n    }\n\n    // LL fix: rotate right around y\n    Node* rotateRight(Node* y) {\n        Node* x = y->left;\n        Node* T2 = x->right;\n\n        x->right = y;\n        y->left = T2;\n\n        updateHeight(y);\n        updateHeight(x);\n        return x;\n    }\n\n    // RR fix: rotate left around x\n    Node* rotateLeft(Node* x) {\n        Node* y = x->right;\n        Node* T2 = y->left;\n\n        y->left = x;\n        x->right = T2;\n\n        updateHeight(x);\n        updateHeight(y);\n        return y;\n    }\n\n    Node* rebalance(Node* node) {\n        updateHeight(node);\n        int bf = getBalance(node);\n\n        // Left-heavy cases\n        if (bf > 1) {\n            if (getBalance(node->left) < 0) {\n                // LR case: left-rotate left child, then right-rotate node\n                node->left = rotateLeft(node->left);\n            }\n            // LL case\n            return rotateRight(node);\n        }\n        // Right-heavy cases\n        if (bf < -1) {\n            if (getBalance(node->right) > 0) {\n                // RL case: right-rotate right child, then left-rotate node\n                node->right = rotateRight(node->right);\n            }\n            // RR case\n            return rotateLeft(node);\n        }\n        return node;\n    }\n\n    Node* insertHelper(Node* node, int key, bool& inserted) {\n        if (!node) {\n            inserted = true;\n            return new Node(key);\n        }\n        if (key < node->data) {\n            node->left = insertHelper(node->left, key, inserted);\n        } else if (key > node->data) {\n            node->right = insertHelper(node->right, key, inserted);\n        } else {\n            return node; // ignore duplicates\n        }\n        return rebalance(node);\n    }\n\n    static Node* findMinNode(Node* node) {\n        while (node && node->left) node = node->left;\n        return node;\n    }\n\n    Node* deleteHelper(Node* node, int key, bool& deleted) {\n        if (!node) return nullptr;\n        if (key < node->data) {\n            node->left = deleteHelper(node->left, key, deleted);\n        } else if (key > node->data) {\n            node->right = deleteHelper(node->right, key, deleted);\n        } else {\n            deleted = true;\n            if (!node->left || !node->right) {\n                Node* child = node->left ? node->left : node->right;\n                delete node;\n                return child;\n            }\n            Node* succ = findMinNode(node->right);\n            node->data = succ->data;\n            bool dummy = false;\n            node->right = deleteHelper(node->right, succ->data, dummy);\n        }\n        return rebalance(node);\n    }\n\n    void clearSubtree(Node* node) {\n        if (!node) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\n    bool verifyAVL(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {\n        if (!node) return true;\n        if (hasMin && node->data <= minVal) return false;\n        if (hasMax && node->data >= maxVal) return false;\n        int expectedH = 1 + std::max(getHeight(node->left), getHeight(node->right));\n        if (node->height != expectedH) return false;\n        int bf = getBalance(node);\n        if (bf < -1 || bf > 1) return false;\n        return verifyAVL(node->left, hasMin, minVal, true, node->data) &&\n               verifyAVL(node->right, true, node->data, hasMax, maxVal);\n    }\n\npublic:\n    AVLTree() : root(nullptr) {}\n    AVLTree(const AVLTree&) = delete;\n    AVLTree& operator=(const AVLTree&) = delete;\n    ~AVLTree() { clear(); }\n\n    void clear() {\n        clearSubtree(root);\n        root = nullptr;\n    }\n\n    bool insert(int key) {\n        bool inserted = false;\n        root = insertHelper(root, key, inserted);\n        return inserted;\n    }\n\n    void create(const std::vector<int>& keys) {\n        clear();\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            insert(keys[i]);\n        }\n    }\n\n    bool search(int key) const {\n        Node* cur = root;\n        while (cur) {\n            if (key == cur->data) return true;\n            cur = (key < cur->data) ? cur->left : cur->right;\n        }\n        return false;\n    }\n\n    bool deleteElement(int key) {\n        bool deleted = false;\n        root = deleteHelper(root, key, deleted);\n        return deleted;\n    }\n\n    bool update(int oldKey, int newKey) {\n        if (!search(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (search(newKey)) return false;\n        deleteElement(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    int height() const { return getHeight(root); }\n    bool isBalanced() const { return verifyAVL(root, false, 0, false, 0); }\n\n    void display(const char* label) const {\n        std::vector<int> in;\n        inorderHelper(root, in);\n        std::cout << label << \"\\n  Inorder: [\";\n        for (std::size_t i = 0; i < in.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << in[i];\n        }\n        std::cout << \"]\\n  Level-order (val:bf): [\";\n        if (root) {\n            std::queue<Node*> q;\n            q.push(root);\n            bool first = true;\n            while (!q.empty()) {\n                Node* cur = q.front();\n                q.pop();\n                if (!first) std::cout << \", \";\n                first = false;\n                std::cout << cur->data << \":\" << getBalance(cur);\n                if (cur->left) q.push(cur->left);\n                if (cur->right) q.push(cur->right);\n            }\n        }\n        std::cout << \"]\\n  Height = \" << height()\n                  << \", Valid AVL? \" << (isBalanced() ? \"Yes\" : \"No\") << \"\\n\";\n    }\n};\n\nint main() {\n    AVLTree avl;\n    // Sorted input would skew a raw BST to height 5, AVL keeps it at height 3!\n    avl.create({10, 20, 30, 40, 50});\n    avl.display(\"After sorted inserts {10, 20, 30, 40, 50} (RR rotations):\");\n\n    std::cout << \"\\nSearch 40: \" << (avl.search(40) ? \"Found\" : \"Not found\") << \"\\n\";\n    avl.update(30, 35);\n    avl.display(\"After update 30 -> 35:\");\n\n    avl.deleteElement(20);\n    avl.display(\"After delete 20:\");\n\n    // Exercise LR and RL rotations explicitly\n    AVLTree rotTest;\n    rotTest.insert(30);\n    rotTest.insert(10);\n    rotTest.insert(20); // LR rotation\n    rotTest.display(\"\\nLR rotation test (30, 10, 20):\");\n\n    rotTest.insert(50);\n    rotTest.insert(40); // RL rotation\n    rotTest.display(\"RL rotation test (+50, +40):\");\n\n    rotTest.insert(5);  // LL rotation trigger check\n    rotTest.insert(2);\n    rotTest.deleteElement(50); // rebalance on delete\n    rotTest.display(\"After +5, +2, delete 50:\");\n    return 0;\n}\n",
    "scratchOutput": "After sorted inserts {10, 20, 30, 40, 50} (RR rotations):\n  Inorder: [10, 20, 30, 40, 50]\n  Level-order (val:bf): [20:-1, 10:0, 40:0, 30:0, 50:0]\n  Height = 3, Valid AVL? Yes\n\nSearch 40: Found\nAfter update 30 -> 35:\n  Inorder: [10, 20, 35, 40, 50]\n  Level-order (val:bf): [20:-1, 10:0, 40:0, 35:0, 50:0]\n  Height = 3, Valid AVL? Yes\nAfter delete 20:\n  Inorder: [10, 35, 40, 50]\n  Level-order (val:bf): [35:-1, 10:0, 40:-1, 50:0]\n  Height = 3, Valid AVL? Yes\n\nLR rotation test (30, 10, 20):\n  Inorder: [10, 20, 30]\n  Level-order (val:bf): [20:0, 10:0, 30:0]\n  Height = 2, Valid AVL? Yes\nRL rotation test (+50, +40):\n  Inorder: [10, 20, 30, 40, 50]\n  Level-order (val:bf): [20:-1, 10:0, 40:0, 30:0, 50:0]\n  Height = 3, Valid AVL? Yes\nAfter +5, +2, delete 50:\n  Inorder: [2, 5, 10, 20, 30, 40]\n  Level-order (val:bf): [20:0, 5:0, 40:1, 2:0, 10:0, 30:0]\n  Height = 3, Valid AVL? Yes",
    "codeSections": [
      {
        "title": "Node Height & Balance Helpers",
        "explanation": "`getHeight(nullptr)` returns `0`, leaf nodes start at `1`, and `getBalance(n)` computes `h(left) - h(right)` cleanly without null checks everywhere."
      },
      {
        "title": "Single Rotations (`rotateRight`, `rotateLeft`)",
        "explanation": "Rewires `x`, `y`, and middle subtree `T2`, updating the lower child's height before the promoted parent's height."
      },
      {
        "title": "Unified `rebalance()`",
        "explanation": "Used by BOTH `insertHelper` and `deleteHelper`. Inspects child balance factors so `LL`, `RR`, `LR`, and `RL` cases work identically for insertion and deletion."
      },
      {
        "title": "Full Verification (`verifyAVL`)",
        "explanation": "Independently validates strict BST ordering, exact stored heights, and `|bf| <= 1` at every single node."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (STL uses Red-Black Trees)",
    "stlNote": "The C++17 STL does not provide an AVL tree. Ordered containers (`std::set`, `std::map`, `std::multiset`, `std::multimap`) use **Red-Black Trees** because they cap rotations to `O(1)` per insert/delete while still guaranteeing `O(log n)` operations. Implement AVL from scratch when you specifically need the tighter `1.44 log n` height bound.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n)",
        "why": "Guaranteed `O(log n)` insertion regardless of input order (no `O(n²)` skew possible)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Height strictly `<= 1.44 log2(n)`; at most 1 single or double rotation."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Iterative BST descent across a strictly balanced tree."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Key-based path descent; slightly shallower than Red-Black on average."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Delete old key + insert new key, rebalancing on both."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "BST delete plus up to `O(log n)` rotations on unwind."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n)",
        "why": "Visits every node once; stack depth strictly `O(log n)`."
      }
    ],
    "note": "AVL beats Red-Black slightly on pure lookups due to tighter height, while Red-Black wins on write-heavy workloads due to at most 2 rotations on insert and 3 rotations on delete."
  },
  "practicalUses": {
    "realWorld": [
      "Read-optimized in-memory database indexes",
      "Windows NT Virtual Address Descriptor (VAD) trees",
      "Avionics / real-time lookup tables needing tight height bounds"
    ],
    "programming": [
      "Sorted maps/sets in read-heavy libraries",
      "Augmented order-statistic trees (storing subtree size alongside height)"
    ],
    "competitive": [
      "Rarely coded from scratch when `std::set` suffices, unless custom subtree rotation augmentation is required"
    ],
    "interviews": [
      "Implement LL, RR, LR, RL rotations from scratch",
      "Compare AVL vs Red-Black trade-offs",
      "Prove why `|bf| <= 1` yields `O(log n)` height (Fibonacci proof)"
    ],
    "algorithms": [
      "Height-balanced rotations",
      "Split & Join on AVL trees (`O(log n)`)",
      "Augmented interval/order-statistic AVL"
    ],
    "problems": [
      "Balance a Binary Search Tree (LC 1382)",
      "Balanced Binary Tree check (LC 110)",
      "Convert Sorted Array to BST (LC 108)"
    ]
  }
});
