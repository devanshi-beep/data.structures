window.DSA_REGISTER_DS({
  "id": "balanced-binary-trees",
  "num": 29,
  "category": "C",
  "title": "Balanced Binary Trees",
  "shortDesc": "A binary tree whose left and right subtrees differ in height by at most 1 at every node, guaranteeing O(log n) height and preventing worst-case linear degeneration.",
  "parentRelationship": "General height property applied to Binary Trees and BSTs. AVL Trees (strict |bf| <= 1) and Red-Black Trees (color-relaxed height <= 2 log2(n+1)) are concrete self-balancing implementations of this concept.",
  "tags": [
    "Trees",
    "Height-Balanced",
    "O(log n)",
    "Rotations",
    "BST"
  ],
  "intro": {
    "what": "A **Balanced Binary Tree** (specifically a *height-balanced* binary tree) is any binary tree in which, for every node in the tree, the height difference between its left subtree and right subtree—called the **balance factor** `h(left) - h(right)`—is at most `1` in magnitude (`|h(left) - h(right)| <= 1`).",
    "purpose": "To keep tree height strictly proportional to `O(log n)` so that recursive depth, search paths, insertions, and deletions remain fast and predictable regardless of the order in which keys arrive.",
    "whyDeveloped": "Plain Binary Search Trees degrade into linked lists of height `O(n)` when given sorted or nearly sorted input. Height balance was formalized (starting with Adelson-Velsky and Landis in 1962) to mathematically guarantee logarithmic worst-case performance.",
    "problemSolved": "Eliminates worst-case `O(n)` lookup, update, and deletion stalls and prevents call-stack overflow caused by deep, skewed recursion paths.",
    "whereUsed": [
      "Ordered associative containers (`std::map`, `std::set`, Java `TreeMap`)",
      "In-memory database indices and range-query engines",
      "Interval trees, order-statistic trees, and computational geometry sweeps",
      "Rebuilding static or batch-updated BSTs into minimum-height form"
    ],
    "whenToUse": [
      "You need guaranteed `O(log n)` worst-case search, insert, and delete",
      "Input keys may arrive sorted, reverse-sorted, or adversarially ordered",
      "You need sorted traversal, predecessor/successor, or range queries"
    ],
    "whenToAvoid": [
      "You only need exact-key lookup without ordering (use a hash table for `O(1)` average)",
      "Data is completely static and small (a sorted array with binary search uses zero pointer overhead)",
      "Disk-based storage where wide branching matters (use B-Trees or B+ Trees)"
    ]
  },
  "internalWorking": {
    "overview": "A balanced binary tree tracks or derives subtree heights and enforces `|h(left) - h(right)| <= 1` at every node. When constructed from a sorted array, picking the middle element recursively creates a minimal-height tree in `O(n)` time. Under dynamic mutations, imbalances detected during recursion unwind are corrected locally with **LL, RR, LR, or RL rotations**.",
    "memoryLayout": "Non-contiguous heap-allocated nodes linked via `left` and `right` pointers. Each node typically stores `val`, `height` (4 bytes), and two child pointers (16 bytes on 64-bit systems), totaling ~24–32 bytes per node including alignment.",
    "organization": "For every node `u`: `|height(u->left) - height(u->right)| <= 1`. When used as a Balanced BST, every left descendant is strictly less than `u->val` and every right descendant is strictly greater.",
    "accessMechanism": "Pointer traversal from `root` downward. Because height is bounded by `O(log n)` (at most `~1.44 log2(n + 2)` for strict height balance), every root-to-leaf path visits only a logarithmic number of nodes.",
    "properties": [
      "**Height-balance invariant:** `|h(u.left) - h(u.right)| <= 1` for every node `u`.",
      "**Logarithmic height:** A balanced tree with `n` nodes has height `Theta(log n)`.",
      "**Balance check in O(n):** Bottom-up postorder returns subtree height or `-1` sentinel immediately when an imbalance is found.",
      "**Optimal static build:** Recursively choosing the midpoint of a sorted array produces minimal height `ceil(log2(n + 1))`.",
      "**Self-balancing mutations:** Single rotations (`LL`, `RR`) and double rotations (`LR`, `RL`) restore balance in `O(1)` pointer rewirings."
    ],
    "allocation": "Each node is individually allocated on the heap (`new Node(v)`) and freed recursively in postorder inside the destructor (`~BalancedBST()`). Copying is disabled to prevent accidental double-free.",
    "pointersRefs": "`root` points to the topmost node (`nullptr` when empty). Rotations reassign `left`/`right` child pointers directly and return the new subtree root to the caller so parent links remain valid.",
    "diagram": "Sorted input: [10, 20, 30, 40, 50]\n\nOptimal Balanced BST (height = 3, |bf| <= 1):\n\n            30 (h=3, bf=0)\n           /              \\\n     10 (h=2, bf=-1)   40 (h=2, bf=-1)\n           \\                 \\\n        20 (h=1, bf=0)   50 (h=1, bf=0)\n\nCheck: at 30 -> |h(10)-h(40)| = |2-2| = 0 <= 1\n       at 10 -> |0-1| = 1 <= 1\n       at 40 -> |0-1| = 1 <= 1   => BALANCED\n\nRR Imbalance & Left Rotation (insert 60, 70):\n   50 (bf=-2)                 60 (bf=0)\n     \\         leftRotate    /        \\\n      60  -------------->  50          70\n        \\\n         70"
  },
  "crud": {
    "create": {
      "summary": "Build an optimal balanced BST from a sorted array in `O(n)` using divide-and-conquer, or insert keys one by one with automatic rebalancing in `O(n log n)`.",
      "details": [
        "`createFromSorted()` clears any existing tree, deduplicates sorted input, and chooses `mid = lo + (hi - lo) / 2` as each subtree root.",
        "`insert(key)` descends like a normal BST, allocates a leaf, and calls `rebalance()` on the way back up the recursion stack.",
        "If a balance factor leaves `[-1, 1]`, one of LL, LR, RR, or RL rotations restores balance locally."
      ]
    },
    "read": {
      "summary": "Search descends from `root` in `O(log n)` time; `isBalanced()` verifies the entire tree in a single `O(n)` bottom-up pass.",
      "details": [
        "`search(key)` iteratively compares against `curr->val` and moves left or right.",
        "`checkBalancedRec()` avoids the naive `O(n^2)` top-down height recomputation by returning height and balance validity together via the `-1` sentinel.",
        "`display()` prints sorted inorder values plus level-order nodes annotated with height and balance factor."
      ]
    },
    "update": {
      "summary": "Replace `oldKey` with `newKey` safely by verifying existence and uniqueness, then deleting `oldKey` and inserting `newKey` with rebalancing.",
      "details": [
        "In-place overwriting of a BST key can break ordering invariants.",
        "If `oldKey == newKey`, we simply confirm `oldKey` exists.",
        "If `newKey` already exists, the update is rejected to preserve key uniqueness."
      ]
    },
    "deleteOp": {
      "summary": "Remove a key using standard BST deletion (0, 1, or 2 children via inorder successor), then rebalance every ancestor up to `root`.",
      "details": [
        "Leaf or one-child nodes are spliced out and freed directly.",
        "Two-child nodes copy the minimum value from the right subtree (inorder successor) and recursively delete that successor.",
        "Unlike insert (at most 1 rotation), deletion may trigger `O(log n)` rotations along the path back to the root."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty BalancedBST",
        "state": "root = nullptr, height = 0, balanced = true"
      },
      {
        "step": "2",
        "operation": "createFromSorted({10,20,30,40,50})",
        "state": "root=30(h3,bf0); left=10(h2,bf-1)->R:20; right=40(h2,bf-1)->R:50 | inorder: [10,20,30,40,50]"
      },
      {
        "step": "3",
        "operation": "search(30), search(99), isBalanced()",
        "state": "search(30)=Found (1 step); search(99)=Not Found (3 steps); isBalanced()=true"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "delete(30) replaces with 40 -> rebalance; insert(35) -> root=40(h3,bf1), left=10->R:20->R:35 rebalanced to 20(10,35), right=50 | inorder: [10,20,35,40,50]"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "replace 20 with successor 35 -> rebalance | inorder: [10,35,40,50], height=3, balanced=true"
      },
      {
        "step": "6",
        "operation": "Final state (after demo inserts 60,70,80)",
        "state": "inorder: [10,35,40,50,60,70,80], height=4, balanced=true (no skew)"
      }
    ],
    "specialCases": {
      "summary": "Balanced binary trees guarantee height bounds, but rotations, duplicate policies, and naive balance checks require care.",
      "limitations": [
        {
          "title": "Naive isBalanced() is O(n^2)",
          "explanation": "Calling a separate `height()` function on both children at every node recomputes subtree heights repeatedly.",
          "workaround": "Use bottom-up postorder traversal returning `-1` immediately on the first unbalanced subtree (`checkBalancedRec`).",
          "complexity": "O(n) time, O(log n) stack"
        },
        {
          "title": "Deletion Can Cascade Rotations",
          "explanation": "Shrinking a subtree can unbalance its parent, and rotating the parent can shrink it further, propagating upward.",
          "workaround": "Always call `rebalance(node)` on every ancestor frame returning from `removeRec`.",
          "complexity": "O(log n) rotations worst case"
        },
        {
          "title": "Duplicate Keys & Mutability",
          "explanation": "Directly editing `node->val` violates BST ordering, and naive duplicates can skew a branch.",
          "workaround": "Reject duplicates or store a frequency counter per node; implement update as delete + insert.",
          "complexity": "O(log n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nclass BalancedBST {\nprivate:\n    struct Node {\n        int val;\n        int height;\n        Node* left;\n        Node* right;\n        explicit Node(int v) : val(v), height(1), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    int nodeHeight(Node* node) const {\n        return node ? node->height : 0;\n    }\n\n    int balanceFactor(Node* node) const {\n        return node ? nodeHeight(node->left) - nodeHeight(node->right) : 0;\n    }\n\n    void updateHeight(Node* node) {\n        if (node) {\n            node->height = 1 + std::max(nodeHeight(node->left), nodeHeight(node->right));\n        }\n    }\n\n    Node* rotateRight(Node* y) {\n        Node* x = y->left;\n        Node* t2 = x->right;\n        x->right = y;\n        y->left = t2;\n        updateHeight(y);\n        updateHeight(x);\n        return x;\n    }\n\n    Node* rotateLeft(Node* x) {\n        Node* y = x->right;\n        Node* t2 = y->left;\n        y->left = x;\n        x->right = t2;\n        updateHeight(x);\n        updateHeight(y);\n        return y;\n    }\n\n    Node* rebalance(Node* node) {\n        updateHeight(node);\n        int bf = balanceFactor(node);\n        // Left-heavy\n        if (bf > 1) {\n            if (balanceFactor(node->left) < 0) {\n                node->left = rotateLeft(node->left); // LR case\n            }\n            return rotateRight(node); // LL case\n        }\n        // Right-heavy\n        if (bf < -1) {\n            if (balanceFactor(node->right) > 0) {\n                node->right = rotateRight(node->right); // RL case\n            }\n            return rotateLeft(node); // RR case\n        }\n        return node;\n    }\n\n    Node* buildSortedRec(const std::vector<int>& sorted, int lo, int hi) {\n        if (lo > hi) return nullptr;\n        int mid = lo + (hi - lo) / 2;\n        Node* node = new Node(sorted[mid]);\n        node->left = buildSortedRec(sorted, lo, mid - 1);\n        node->right = buildSortedRec(sorted, mid + 1, hi);\n        updateHeight(node);\n        return node;\n    }\n\n    Node* insertRec(Node* node, int key, bool& inserted) {\n        if (!node) {\n            inserted = true;\n            return new Node(key);\n        }\n        if (key < node->val) {\n            node->left = insertRec(node->left, key, inserted);\n        } else if (key > node->val) {\n            node->right = insertRec(node->right, key, inserted);\n        } else {\n            return node; // Ignore duplicate\n        }\n        return rebalance(node);\n    }\n\n    Node* findMin(Node* node) const {\n        while (node && node->left) {\n            node = node->left;\n        }\n        return node;\n    }\n\n    Node* removeRec(Node* node, int key, bool& removed) {\n        if (!node) return nullptr;\n        if (key < node->val) {\n            node->left = removeRec(node->left, key, removed);\n        } else if (key > node->val) {\n            node->right = removeRec(node->right, key, removed);\n        } else {\n            removed = true;\n            if (!node->left || !node->right) {\n                Node* child = node->left ? node->left : node->right;\n                delete node;\n                return child;\n            }\n            Node* succ = findMin(node->right);\n            node->val = succ->val;\n            bool dummy = false;\n            node->right = removeRec(node->right, succ->val, dummy);\n        }\n        return rebalance(node);\n    }\n\n    // Returns height if balanced, or -1 if any subtree violates |lh - rh| <= 1\n    int checkBalancedRec(Node* node) const {\n        if (!node) return 0;\n        int lh = checkBalancedRec(node->left);\n        if (lh == -1) return -1;\n        int rh = checkBalancedRec(node->right);\n        if (rh == -1) return -1;\n        if (std::abs(lh - rh) > 1) return -1;\n        return 1 + std::max(lh, rh);\n    }\n\n    void inorderRec(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderRec(node->left, out);\n        out.push_back(node->val);\n        inorderRec(node->right, out);\n    }\n\n    static void destroyRec(Node* node) {\n        if (!node) return;\n        destroyRec(node->left);\n        destroyRec(node->right);\n        delete node;\n    }\n\npublic:\n    BalancedBST() : root(nullptr) {}\n    BalancedBST(const BalancedBST&) = delete;\n    BalancedBST& operator=(const BalancedBST&) = delete;\n\n    ~BalancedBST() {\n        destroyRec(root);\n    }\n\n    // Create optimal height-balanced BST from a sorted array in O(n)\n    void createFromSorted(const std::vector<int>& sorted) {\n        destroyRec(root);\n        std::vector<int> uniqueSorted;\n        for (size_t i = 0; i < sorted.size(); ++i) {\n            if (uniqueSorted.empty() || uniqueSorted.back() != sorted[i]) {\n                uniqueSorted.push_back(sorted[i]);\n            }\n        }\n        root = buildSortedRec(uniqueSorted, 0, static_cast<int>(uniqueSorted.size()) - 1);\n    }\n\n    bool insert(int key) {\n        bool inserted = false;\n        root = insertRec(root, key, inserted);\n        return inserted;\n    }\n\n    bool search(int key) const {\n        Node* curr = root;\n        while (curr) {\n            if (key == curr->val) return true;\n            curr = (key < curr->val) ? curr->left : curr->right;\n        }\n        return false;\n    }\n\n    bool update(int oldKey, int newKey) {\n        if (oldKey == newKey) return search(oldKey);\n        if (!search(oldKey) || search(newKey)) return false;\n        remove(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    bool remove(int key) {\n        bool removed = false;\n        root = removeRec(root, key, removed);\n        return removed;\n    }\n\n    bool isBalanced() const {\n        return checkBalancedRec(root) != -1;\n    }\n\n    int height() const {\n        return nodeHeight(root);\n    }\n\n    void display() const {\n        if (!root) {\n            std::cout << \"[empty] height=0 balanced=true\\n\";\n            return;\n        }\n        std::vector<int> inorder;\n        inorderRec(root, inorder);\n        std::cout << \"Inorder: \";\n        for (size_t i = 0; i < inorder.size(); ++i) {\n            if (i > 0) std::cout << \" \";\n            std::cout << inorder[i];\n        }\n        std::cout << \" | height=\" << height()\n                  << \" | balanced=\" << (isBalanced() ? \"true\" : \"false\") << \"\\n\";\n\n        std::cout << \"Level-order: \";\n        std::queue<Node*> q;\n        q.push(root);\n        bool first = true;\n        while (!q.empty()) {\n            Node* curr = q.front();\n            q.pop();\n            if (!first) std::cout << \" \";\n            first = false;\n            std::cout << curr->val << \"(h\" << curr->height << \",bf\" << balanceFactor(curr) << \")\";\n            if (curr->left) q.push(curr->left);\n            if (curr->right) q.push(curr->right);\n        }\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    BalancedBST tree;\n    std::cout << \"=== 1. Empty ===\\n\";\n    tree.display();\n\n    std::cout << \"\\n=== 2. Build from Sorted [10,20,30,40,50] ===\\n\";\n    tree.createFromSorted({10, 20, 30, 40, 50});\n    tree.display();\n\n    std::cout << \"\\n=== 3. Read / Search ===\\n\";\n    std::cout << \"Search 30: \" << (tree.search(30) ? \"Found\" : \"Not Found\") << \"\\n\";\n    std::cout << \"Search 99: \" << (tree.search(99) ? \"Found\" : \"Not Found\") << \"\\n\";\n\n    std::cout << \"\\n=== 4. Update 30 -> 35 ===\\n\";\n    std::cout << \"Update 30->35: \" << (tree.update(30, 35) ? \"OK\" : \"Failed\") << \"\\n\";\n    tree.display();\n\n    std::cout << \"\\n=== 5. Delete 20 ===\\n\";\n    std::cout << \"Delete 20: \" << (tree.remove(20) ? \"OK\" : \"Not Found\") << \"\\n\";\n    tree.display();\n\n    std::cout << \"\\n=== 6. Sequential Inserts (60,70,80) Stay Balanced ===\\n\";\n    tree.insert(60);\n    tree.insert(70);\n    tree.insert(80);\n    tree.display();\n\n    std::cout << \"\\n=== 7. Edge Case: Delete Missing & Duplicate Insert ===\\n\";\n    std::cout << \"Insert duplicate 40: \" << (tree.insert(40) ? \"Inserted\" : \"Ignored\") << \"\\n\";\n    std::cout << \"Delete missing 999: \" << (tree.remove(999) ? \"OK\" : \"Not Found\") << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== 1. Empty ===\n[empty] height=0 balanced=true\n\n=== 2. Build from Sorted [10,20,30,40,50] ===\nInorder: 10 20 30 40 50 | height=3 | balanced=true\nLevel-order: 30(h3,bf0) 10(h2,bf-1) 40(h2,bf-1) 20(h1,bf0) 50(h1,bf0)\n\n=== 3. Read / Search ===\nSearch 30: Found\nSearch 99: Not Found\n\n=== 4. Update 30 -> 35 ===\nUpdate 30->35: OK\nInorder: 10 20 35 40 50 | height=3 | balanced=true\nLevel-order: 40(h3,bf1) 20(h2,bf0) 50(h1,bf0) 10(h1,bf0) 35(h1,bf0)\n\n=== 5. Delete 20 ===\nDelete 20: OK\nInorder: 10 35 40 50 | height=3 | balanced=true\nLevel-order: 40(h3,bf1) 35(h2,bf1) 50(h1,bf0) 10(h1,bf0)\n\n=== 6. Sequential Inserts (60,70,80) Stay Balanced ===\nInorder: 10 35 40 50 60 70 80 | height=4 | balanced=true\nLevel-order: 40(h4,bf-1) 35(h2,bf1) 60(h3,bf-1) 10(h1,bf0) 50(h1,bf0) 70(h2,bf-1) 80(h1,bf0)\n\n=== 7. Edge Case: Delete Missing & Duplicate Insert ===\nInsert duplicate 40: Ignored\nDelete missing 999: Not Found",
    "codeSections": [
      {
        "title": "Node & Height/Balance Helpers",
        "explanation": "`Node` caches `height` so `balanceFactor()` executes in `O(1)` time without descending subtrees."
      },
      {
        "title": "Rotations & rebalance()",
        "explanation": "`rotateLeft` and `rotateRight` perform `O(1)` pointer rewirings and refresh heights bottom-up (child first, new root second). `rebalance()` dispatches all 4 cases: LL, LR, RR, RL."
      },
      {
        "title": "createFromSorted()",
        "explanation": "Clears old nodes, deduplicates sorted input, and recursively builds a minimum-height BST in `O(n)`."
      },
      {
        "title": "O(n) Bottom-Up isBalanced()",
        "explanation": "`checkBalancedRec()` returns subtree height when valid or propagates `-1` as soon as `|lh - rh| > 1` is detected."
      },
      {
        "title": "Balance-Preserving CRUD & Destructor",
        "explanation": "`insert`, `remove`, and `update` preserve both BST ordering and height balance, while `~BalancedBST()` frees every heap node in postorder."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> (Red-Black Tree)",
    "stlNote": "C++17 does not expose raw AVL rotations, but `std::set` and `std::map` are required by the standard to guarantee `O(log n)` lookup, insertion, and deletion—implemented in all major standard libraries as self-balancing Red-Black Trees.",
    "stlCode": "#include <iostream>\n#include <set>\n\nvoid printSet(const char* label, const std::set<int>& s) {\n    std::cout << label << \": \";\n    if (s.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    bool first = true;\n    for (int x : s) {\n        if (!first) std::cout << \" \";\n        first = false;\n        std::cout << x;\n    }\n    std::cout << \" (size=\" << s.size() << \")\\n\";\n}\n\nint main() {\n    // std::set is guaranteed by C++17 to be a self-balancing BST (Red-Black Tree)\n    std::set<int> s;\n    printSet(\"1. Empty\", s);\n\n    // Create / Insert sorted sequence (remains O(log n) height)\n    for (int v : {10, 20, 30, 40, 50}) {\n        s.insert(v);\n    }\n    printSet(\"2. After insert 10..50\", s);\n\n    // Read / Search\n    auto it = s.find(30);\n    std::cout << \"3. Search 30: \" << (it != s.end() ? \"Found\" : \"Not Found\") << \"\\n\";\n    std::cout << \"   Lower bound of 25: \" << *s.lower_bound(25) << \"\\n\";\n\n    // Update 30 -> 35 (keys are immutable in std::set: erase then insert)\n    if (it != s.end()) {\n        s.erase(it);\n        s.insert(35);\n    }\n    printSet(\"4. After update 30->35\", s);\n\n    // Delete 20\n    size_t erased = s.erase(20);\n    std::cout << \"5. Erased count for 20: \" << erased << \"\\n\";\n    printSet(\"6. Final state\", s);\n    return 0;\n}\n",
    "stlOutput": "1. Empty: [empty]\n2. After insert 10..50: 10 20 30 40 50 (size=5)\n3. Search 30: Found\n   Lower bound of 25: 30\n4. After update 30->35: 10 20 35 40 50 (size=5)\n5. Erased count for 20: 1\n6. Final state: 10 35 40 50 (size=4)",
    "stlHighlights": [
      {
        "aspect": "Guaranteed Balance",
        "detail": "Every `insert`/`erase` keeps height `<= 2 log2(n + 1)` even for strictly sorted inputs."
      },
      {
        "aspect": "Sorted Iteration",
        "detail": "Range-for iterates in ascending inorder sequence automatically."
      },
      {
        "aspect": "Immutable Keys",
        "detail": "Updating a value requires `erase()` followed by `insert()` to maintain ordering."
      },
      {
        "aspect": "Ordered Bounds",
        "detail": "`lower_bound(k)` and `upper_bound(k)` run in `O(log n)` time."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n log n)",
        "space": "O(n)",
        "why": "O(n) from a sorted array via midpoint recursion; O(n log n) when inserting n unsorted keys."
      },
      {
        "op": "Insertion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Height is bounded by O(log n); rebalancing takes at most 2 rotations."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Root match is O(1); iterative descent follows at most h = O(log n) links."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "No random-access indexing; accessing by key requires BST search."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "Implemented as delete(oldKey) + insert(newKey) with height rebalancing."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n)",
        "why": "At most O(log n) descent plus O(log n) rotations on unwind."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n)",
        "why": "Visits every node once; recursion stack depth is O(log n) (or O(n) width for level-order)."
      }
    ],
    "note": "In strict height-balanced trees (AVL), lookup height is bounded by `~1.44 log2(n + 2)`. Relaxed balance schemes (Red-Black) allow height up to `2 log2(n + 1)` in exchange for fewer rotations during writes."
  },
  "practicalUses": {
    "realWorld": [
      "Database query planners and in-memory ordered indexes",
      "Memory allocators tracking free blocks by size (best-fit lookup)",
      "Game engines managing spatial intervals and sorted leaderboards"
    ],
    "programming": [
      "Backing `std::map`, `std::set`, `std::multimap`, and `std::multiset`",
      "Converting a degraded/skewed BST back into optimal height before read-heavy phases",
      "Validating tree balance constraints in unit tests and static analysis tools"
    ],
    "competitive": [
      "Dynamic predecessor/successor queries with guaranteed worst-case bounds",
      "Preventing TLE on sorted-input hack cases that defeat plain BSTs",
      "Divide-and-conquer construction of balanced trees in `O(n)`"
    ],
    "interviews": [
      "LeetCode 110 (Balanced Binary Tree) — testing whether you know the `O(n)` bottom-up sentinel trick",
      "LeetCode 108 (Convert Sorted Array to BST) — midpoint construction",
      "Explaining why AVL vs Red-Black trees balance differently for read-heavy vs write-heavy workloads"
    ],
    "algorithms": [
      "Single rotations (`LL`, `RR`) and double rotations (`LR`, `RL`)",
      "Bottom-up postorder height-and-balance verification",
      "Divide-and-conquer midpoint tree construction"
    ],
    "problems": [
      "Balanced Binary Tree (LeetCode 110)",
      "Convert Sorted Array to Binary Search Tree (LeetCode 108)",
      "Balance a Binary Search Tree (LeetCode 1382)",
      "Convert Sorted List to Binary Search Tree (LeetCode 109)"
    ]
  }
});
