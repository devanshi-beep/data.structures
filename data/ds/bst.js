window.DSA_REGISTER_DS({
  "id": "bst",
  "num": 23,
  "category": "C",
  "title": "Binary Search Trees (BST)",
  "shortDesc": "Ordered binary tree where every left subtree holds smaller keys and every right subtree holds larger keys, enabling fast search and sorted traversal.",
  "parentRelationship": "Specializes `Binary Trees` (#22) by adding the BST ordering invariant. Direct parent of self-balancing variants `AVL Trees` (#24) and `Red-Black Trees` (#25).",
  "tags": [
    "Ordered",
    "Search Tree",
    "Inorder Sorted",
    "Pointer-Based",
    "No Auto-Balance"
  ],
  "intro": {
    "what": "A **Binary Search Tree (BST)** is a binary tree obeying the strict ordering invariant: for every node `x`, every key in `x->left` is strictly **less than** `x->data`, and every key in `x->right` is strictly **greater than** `x->data` (duplicates are typically ignored or stored via count).",
    "purpose": "Support dynamic sorted collections with fast search, insertion, deletion, min/max lookup, predecessor/successor queries, and sorted iteration.",
    "whyDeveloped": "Sorted arrays allow `O(log n)` binary search but cost `O(n)` to insert or delete; linked lists allow cheap structural edits but cost `O(n)` to search. BSTs combine linked structure with binary-search partitioning.",
    "problemSolved": "Eliminates the `O(n)` shifting cost of sorted arrays while enabling binary-search-style pruning at every step during lookup, achieving `O(log n)` on balanced trees.",
    "whereUsed": [
      "Teaching foundation for balanced trees (`AVL`, `Red-Black`, `Splay`, `Treap`)",
      "Symbol tables and lightweight in-memory sorted indexes",
      "Range queries and predecessor/successor lookups",
      "Dynamic leaderboards when augmented with subtree sizes"
    ],
    "whenToUse": [
      "Data arrives in roughly random order and you need simple dynamic sorted operations",
      "You need sorted traversal (`inorder`), `min`/`max`, or range queries",
      "Prototyping or interview problems explicitly targeting BST invariants"
    ],
    "whenToAvoid": [
      "Input can be sorted or nearly sorted — raw BST degenerates into a `O(n)` linked list (use `AVL` or `Red-Black` / `std::set` instead)",
      "You only need equality lookup without ordering — use `std::unordered_map` / `std::unordered_set`"
    ]
  },
  "internalWorking": {
    "overview": "Every comparison against `cur->data` eliminates one entire subtree from consideration. Unlike an array binary search that computes `mid = (l+r)/2`, a BST stores the partitioning pivots structurally via `left` and `right` pointers.",
    "memoryLayout": "Heap-allocated nodes identical to a general binary tree (`data`, `left`, `right`). Non-contiguous layout leads to more cache misses than a sorted `std::vector`, though pointer updates never shift other elements.",
    "organization": "Values are strictly ordered by key across subtrees: `max(left) < node < min(right)`. As a direct consequence, an **inorder traversal always emits keys in strictly ascending sorted order**.",
    "accessMechanism": "Starting at `root`, walk left if `key < cur->data`, right if `key > cur->data`, or stop when equal or `nullptr`. Search depth equals the distance from `root` to the target.",
    "properties": [
      "Global invariant: not just `left < node < right` locally, but ALL descendants in left are `< node` and ALL in right are `> node`",
      "Inorder traversal produces sorted ascending output",
      "Minimum key is the leftmost node; maximum key is the rightmost node",
      "Worst-case shape (inserting `10, 20, 30, 40, 50` in order) is a skewed chain of height `n - 1`",
      "Inorder successor of a node with a right child is the minimum node in its right subtree"
    ],
    "allocation": "Dynamic heap allocation per node. Deletes free individual nodes immediately without reallocating arrays or shifting siblings.",
    "pointersRefs": "Uses `left` and `right` pointers initialized to `nullptr`. Recursive insert/delete return the updated subtree root pointer so parent links rewire cleanly (e.g. `node->left = deleteHelper(...)`).",
    "diagram": "         [30]           Inorder: 10, 20, 30, 40, 50\n        /    \\          (always sorted!)\n     [20]    [40]\n     /          \\\n  [10]          [50]\n\nAll keys < 30 live in left subtree.\nAll keys > 30 live in right subtree."
  },
  "crud": {
    "create": {
      "summary": "Walk down from `root` following BST comparisons and attach the new key at the resulting `nullptr` leaf slot.",
      "details": [
        "If `key < cur->data`, descend left; if `key > cur->data`, descend right",
        "Duplicate keys are ignored (preserving strict uniqueness)",
        "Inserting in sorted order creates a skewed linked list of height `n - 1`"
      ]
    },
    "read": {
      "summary": "Follow left/right comparisons from `root` for `O(h)` lookup, or traverse inorder for sorted output.",
      "details": [
        "`search(key)` runs iteratively in `O(h)` time and `O(1)` extra space",
        "`findMin()` walks `left` until `nullptr`; `findMax()` walks `right` until `nullptr`",
        "`inorder()` prints every key in sorted ascending order"
      ]
    },
    "update": {
      "summary": "NEVER mutate `node->data` in place when keys change — **delete `oldKey` and insert `newKey`** to preserve BST ordering.",
      "details": [
        "Verify `oldKey` exists and `newKey` does not collide with an existing key",
        "Call `deleteElement(oldKey)` followed by `insert(newKey)`",
        "Wait: mutating a key directly would silently break BST ordering and invalidate future searches!"
      ]
    },
    "deleteOp": {
      "summary": "Remove the node while handling all **3 canonical BST deletion cases**.",
      "details": [
        "**Case 1 (Leaf):** Delete node and return `nullptr` to parent",
        "**Case 2 (1 child):** Bypass node by returning its single non-null child pointer and deleting the node",
        "**Case 3 (2 children):** Find the inorder successor (`findMinNode(node->right)`), copy its value into `node->data`, and recursively delete the successor from `node->right` (guaranteed to be Case 1 or 2)"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "BST bst;",
        "state": "root = nullptr (empty)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 30, 20, 40, 10, 50",
        "state": "Root 30 -> (20->10, 40->50); Inorder: [10, 20, 30, 40, 50]"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(40), findMin(), findMax()",
        "state": "40 -> Found; Min=10, Max=50"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35) [delete 30 + insert 35]",
        "state": "Delete 30 (2 children -> succ 40); insert 35; Inorder: [10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20) [1-child case]",
        "state": "20 bypassed by child 10; Inorder: [10, 35, 40, 50]"
      },
      {
        "step": "6. Final",
        "operation": "insert(32), delete(35), delete(10)",
        "state": "Inorder: [32, 40, 50]; Valid BST = Yes"
      }
    ],
    "specialCases": {
      "summary": "Unbalanced BSTs provide zero worst-case height guarantee, and keys must never be edited in place.",
      "limitations": [
        {
          "title": "Degeneration to Skewed Tree",
          "explanation": "Inserting sorted (`10, 20, 30, 40, 50`) or reverse-sorted keys produces height `n - 1`, degrading search/insert/delete to `O(n)`.",
          "workaround": "Use a self-balancing BST (`AVL` or `Red-Black Tree` / `std::set`) in production code.",
          "complexity": "O(n) worst"
        },
        {
          "title": "In-Place Key Mutation Corrupts Tree",
          "explanation": "Directly changing `node->data` can place a key in the wrong subtree.",
          "workaround": "Always update keys via `deleteElement(oldKey)` followed by `insert(newKey)`.",
          "complexity": "O(h)"
        },
        {
          "title": "Duplicate Keys",
          "explanation": "Strict BST ordering forbids duplicate keys in standard definitions.",
          "workaround": "Ignore duplicates, maintain a `count` field per node, or use a `multiset` convention (`<=` left, `>` right).",
          "complexity": "O(1) policy"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <vector>\n\nclass BST {\nprivate:\n    struct Node {\n        int data;\n        Node* left;\n        Node* right;\n        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    void clearSubtree(Node* node) {\n        if (!node) return;\n        clearSubtree(node->left);\n        clearSubtree(node->right);\n        delete node;\n    }\n\n    Node* insertHelper(Node* node, int key, bool& inserted) {\n        if (!node) {\n            inserted = true;\n            return new Node(key);\n        }\n        if (key < node->data) {\n            node->left = insertHelper(node->left, key, inserted);\n        } else if (key > node->data) {\n            node->right = insertHelper(node->right, key, inserted);\n        }\n        return node; // duplicate ignored\n    }\n\n    Node* findMinNode(Node* node) const {\n        while (node && node->left) node = node->left;\n        return node;\n    }\n\n    Node* findMaxNode(Node* node) const {\n        while (node && node->right) node = node->right;\n        return node;\n    }\n\n    Node* deleteHelper(Node* node, int key, bool& deleted) {\n        if (!node) return nullptr;\n        if (key < node->data) {\n            node->left = deleteHelper(node->left, key, deleted);\n        } else if (key > node->data) {\n            node->right = deleteHelper(node->right, key, deleted);\n        } else {\n            deleted = true;\n            // Case 1: Leaf node\n            if (!node->left && !node->right) {\n                delete node;\n                return nullptr;\n            }\n            // Case 2: One child\n            if (!node->left) {\n                Node* rightChild = node->right;\n                delete node;\n                return rightChild;\n            }\n            if (!node->right) {\n                Node* leftChild = node->left;\n                delete node;\n                return leftChild;\n            }\n            // Case 3: Two children -> replace with inorder successor\n            Node* succ = findMinNode(node->right);\n            node->data = succ->data;\n            bool dummy = false;\n            node->right = deleteHelper(node->right, succ->data, dummy);\n        }\n        return node;\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderHelper(node->left, out);\n        out.push_back(node->data);\n        inorderHelper(node->right, out);\n    }\n\n    void preorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        out.push_back(node->data);\n        preorderHelper(node->left, out);\n        preorderHelper(node->right, out);\n    }\n\n    bool validateHelper(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {\n        if (!node) return true;\n        if (hasMin && node->data <= minVal) return false;\n        if (hasMax && node->data >= maxVal) return false;\n        return validateHelper(node->left, hasMin, minVal, true, node->data) &&\n               validateHelper(node->right, true, node->data, hasMax, maxVal);\n    }\n\n    static void printVec(const char* label, const std::vector<int>& v) {\n        std::cout << label << \": [\";\n        for (std::size_t i = 0; i < v.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << v[i];\n        }\n        std::cout << \"]\\n\";\n    }\n\npublic:\n    BST() : root(nullptr) {}\n    BST(const BST&) = delete;\n    BST& operator=(const BST&) = delete;\n    ~BST() { clear(); }\n\n    void clear() {\n        clearSubtree(root);\n        root = nullptr;\n    }\n\n    bool insert(int key) {\n        bool inserted = false;\n        root = insertHelper(root, key, inserted);\n        return inserted;\n    }\n\n    void create(const std::vector<int>& keys) {\n        clear();\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            insert(keys[i]);\n        }\n    }\n\n    bool search(int key) const {\n        Node* cur = root;\n        while (cur) {\n            if (key == cur->data) return true;\n            cur = (key < cur->data) ? cur->left : cur->right;\n        }\n        return false;\n    }\n\n    bool findMin(int& out) const {\n        Node* m = findMinNode(root);\n        if (!m) return false;\n        out = m->data;\n        return true;\n    }\n\n    bool findMax(int& out) const {\n        Node* m = findMaxNode(root);\n        if (!m) return false;\n        out = m->data;\n        return true;\n    }\n\n    bool deleteElement(int key) {\n        bool deleted = false;\n        root = deleteHelper(root, key, deleted);\n        return deleted;\n    }\n\n    // Update MUST delete oldKey and insert newKey to preserve BST ordering\n    bool update(int oldKey, int newKey) {\n        if (!search(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (search(newKey)) return false; // avoid duplicate collision\n        deleteElement(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    bool isValidBST() const {\n        return validateHelper(root, false, 0, false, 0);\n    }\n\n    std::vector<int> inorder() const {\n        std::vector<int> out;\n        inorderHelper(root, out);\n        return out;\n    }\n\n    std::vector<int> preorder() const {\n        std::vector<int> out;\n        preorderHelper(root, out);\n        return out;\n    }\n\n    std::vector<int> levelOrder() const {\n        std::vector<int> out;\n        if (!root) return out;\n        std::queue<Node*> q;\n        q.push(root);\n        while (!q.empty()) {\n            Node* cur = q.front();\n            q.pop();\n            out.push_back(cur->data);\n            if (cur->left) q.push(cur->left);\n            if (cur->right) q.push(cur->right);\n        }\n        return out;\n    }\n\n    void display(const char* title) const {\n        std::cout << title << \"\\n\";\n        printVec(\"  Inorder    \", inorder());\n        printVec(\"  Preorder   \", preorder());\n        printVec(\"  Level-order\", levelOrder());\n        std::cout << \"  Valid BST? \" << (isValidBST() ? \"Yes\" : \"No\") << \"\\n\";\n    }\n};\n\nint main() {\n    BST bst;\n    // Balanced insertion order: 30 root, 20/40 children, 10/50 leaves\n    bst.create({30, 20, 40, 10, 50});\n    bst.display(\"Initial BST (inserted 30, 20, 40, 10, 50):\");\n\n    int mn = 0, mx = 0;\n    if (bst.findMin(mn) && bst.findMax(mx)) {\n        std::cout << \"Min = \" << mn << \", Max = \" << mx << \"\\n\";\n    }\n    std::cout << \"Search 40: \" << (bst.search(40) ? \"Found\" : \"Not found\") << \"\\n\";\n    std::cout << \"Search 25: \" << (bst.search(25) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    std::cout << \"\\nUpdate 30 -> 35 (delete 30 + insert 35):\\n\";\n    bst.update(30, 35);\n    bst.display(\"After update 30 -> 35:\");\n\n    std::cout << \"\\nDelete 20 (1-child case: left child 10):\\n\";\n    bst.deleteElement(20);\n    bst.display(\"After delete 20:\");\n\n    std::cout << \"\\nInsert 32 and delete root 35 (2-child case):\\n\";\n    bst.insert(32);\n    bst.deleteElement(35);\n    bst.display(\"After deleting 35:\");\n\n    std::cout << \"\\nDelete leaf 10:\\n\";\n    bst.deleteElement(10);\n    bst.display(\"Final BST:\");\n    return 0;\n}\n",
    "scratchOutput": "Initial BST (inserted 30, 20, 40, 10, 50):\n  Inorder    : [10, 20, 30, 40, 50]\n  Preorder   : [30, 20, 10, 40, 50]\n  Level-order: [30, 20, 40, 10, 50]\n  Valid BST? Yes\nMin = 10, Max = 50\nSearch 40: Found\nSearch 25: Not found\n\nUpdate 30 -> 35 (delete 30 + insert 35):\nAfter update 30 -> 35:\n  Inorder    : [10, 20, 35, 40, 50]\n  Preorder   : [40, 20, 10, 35, 50]\n  Level-order: [40, 20, 50, 10, 35]\n  Valid BST? Yes\n\nDelete 20 (1-child case: left child 10):\nAfter delete 20:\n  Inorder    : [10, 35, 40, 50]\n  Preorder   : [40, 35, 10, 50]\n  Level-order: [40, 35, 50, 10]\n  Valid BST? Yes\n\nInsert 32 and delete root 35 (2-child case):\nAfter deleting 35:\n  Inorder    : [10, 32, 40, 50]\n  Preorder   : [40, 10, 32, 50]\n  Level-order: [40, 10, 50, 32]\n  Valid BST? Yes\n\nDelete leaf 10:\nFinal BST:\n  Inorder    : [32, 40, 50]\n  Preorder   : [40, 32, 50]\n  Level-order: [40, 32, 50]\n  Valid BST? Yes",
    "codeSections": [
      {
        "title": "Recursive Insert & Validation",
        "explanation": "`insertHelper` places new keys at `nullptr` leaves while rejecting duplicates. `validateHelper` enforces strict global `(min, max)` bounds using boolean flags (avoiding `INT_MIN`/`INT_MAX` edge-case bugs!)."
      },
      {
        "title": "Iterative Search, Min & Max",
        "explanation": "`search` runs in `O(1)` stack space by descending left/right. `findMinNode` and `findMaxNode` follow the leftmost and rightmost spines."
      },
      {
        "title": "All 3 Deletion Cases",
        "explanation": "`deleteHelper` cleanly handles leaf, single-child (left or right), and two-child deletion using the inorder successor from the right subtree."
      },
      {
        "title": "Safe Update via Delete + Insert",
        "explanation": "`update(oldKey, newKey)` checks existence and uniqueness, then calls `deleteElement(oldKey)` and `insert(newKey)` so BST ordering is never violated."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> / std::map<K, V>",
    "stlNote": "C++17 does not include an unbalanced BST, because `std::set` and `std::map` provide a **self-balancing BST** (Red-Black Tree in GCC/Clang/MSVC) guaranteeing `O(log n)` worst-case height while supporting the exact same ordered operations.",
    "stlCode": "#include <iostream>\n#include <set>\n\nstatic void printSet(const char* label, const std::set<int>& s) {\n    std::cout << label << \": [\";\n    std::size_t i = 0;\n    for (std::set<int>::const_iterator it = s.begin(); it != s.end(); ++it, ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << *it;\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // std::set is a self-balancing BST (Red-Black Tree in libstdc++)\n    std::set<int> bst = {30, 20, 40, 10, 50};\n    printSet(\"Initial std::set\", bst);\n\n    // Search & ordered queries\n    std::cout << \"Contains 30? \" << (bst.find(30) != bst.end() ? \"Yes\" : \"No\") << \"\\n\";\n    std::cout << \"Min = \" << *bst.begin() << \", Max = \" << *bst.rbegin() << \"\\n\";\n    std::set<int>::iterator lb = bst.lower_bound(25);\n    if (lb != bst.end()) std::cout << \"lower_bound(25) = \" << *lb << \"\\n\";\n\n    // Update 30 -> 35 (erase old key + insert new key)\n    if (bst.erase(30) > 0) bst.insert(35);\n    printSet(\"After update 30 -> 35\", bst);\n\n    // Delete 20\n    bst.erase(20);\n    printSet(\"After delete 20\", bst);\n    return 0;\n}\n",
    "stlOutput": "Initial std::set: [10, 20, 30, 40, 50]\nContains 30? Yes\nMin = 10, Max = 50\nlower_bound(25) = 30\nAfter update 30 -> 35: [10, 20, 35, 40, 50]\nAfter delete 20: [10, 35, 40, 50]",
    "stlHighlights": [
      {
        "aspect": "Ordering Guarantee",
        "detail": "Elements stay strictly sorted; iterating `begin()` to `end()` performs an inorder traversal."
      },
      {
        "aspect": "Balanced vs Raw BST",
        "detail": "Guaranteed `O(log n)` insert/erase/find even when keys arrive already sorted."
      },
      {
        "aspect": "Update Pattern",
        "detail": "Keys in `std::set` are `const` precisely to prevent corrupting the tree; you erase and re-insert (or use C++17 `extract()` node handle)."
      },
      {
        "aspect": "Range Queries",
        "detail": "`lower_bound(x)` and `upper_bound(x)` run in `O(log n)` time."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n²)",
        "space": "O(n)",
        "why": "Inserting `n` keys takes `O(h)` each: `O(n log n)` balanced, `O(n²)` if sorted input creates a skew."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Descends root-to-leaf path; recursive stack depth equals height `h`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Iterative descent eliminates one subtree per step; `O(n)` if skewed."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Accessed by key comparison along a root-to-node path (no index access)."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Implemented as `search` + `delete` + `insert` to preserve BST ordering."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Locates target and optionally inorder successor in the same downward path."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Inorder visits every node once in sorted order."
      }
    ],
    "note": "In interviews, always state BST complexity in terms of height `h` (`O(h)`), explaining that `h = O(log n)` on average for random inputs and `h = O(n)` worst-case when skewed."
  },
  "practicalUses": {
    "realWorld": [
      "Conceptual basis for database & filesystem indexes",
      "In-memory ordered symbol tables",
      "Auto-complete ranges when combined with lexicographical keys"
    ],
    "programming": [
      "Sorted dynamic sets and maps",
      "Finding closest/floor/ceiling values",
      "Maintaining running order statistics"
    ],
    "competitive": [
      "Building trees for offline validation",
      "Augmented BST / Treap / PBDS ordered_set problems",
      "Recovering swapped BST nodes"
    ],
    "interviews": [
      "Validate BST with min/max range bounds",
      "Delete a node handling all 3 cases",
      "Lowest Common Ancestor in BST (`O(h)`)",
      "Kth smallest element via inorder"
    ],
    "algorithms": [
      "Inorder successor & predecessor",
      "BST construction from preorder/sorted array",
      "Two-sum in BST using two iterators"
    ],
    "problems": [
      "Validate Binary Search Tree (LC 98)",
      "Delete Node in a BST (LC 450)",
      "Kth Smallest Element in a BST (LC 230)",
      "Lowest Common Ancestor of a BST (LC 235)"
    ]
  }
});
