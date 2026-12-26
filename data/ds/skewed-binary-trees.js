window.DSA_REGISTER_DS({
  "id": "skewed-binary-trees",
  "num": 30,
  "category": "C",
  "title": "Skewed Binary Trees",
  "shortDesc": "A degenerate binary tree where every node has at most one child (all left or all right), collapsing into a linked list with O(n) height and worst-case O(n) operations.",
  "parentRelationship": "Degenerate structural extreme of Binary Trees (opposite of Perfect/Balanced Binary Trees). Frequently arises accidentally in an unbalanced BST fed sorted or reverse-sorted keys.",
  "tags": [
    "Trees",
    "Degenerate",
    "Worst-Case O(n)",
    "BST Pitfall",
    "Rebalancing"
  ],
  "intro": {
    "what": "A **Skewed Binary Tree** is a binary tree in which every internal node has **only one child**. If every child is a left child, it is a **Left-Skewed Binary Tree**; if every child is a right child, it is a **Right-Skewed Binary Tree**.",
    "purpose": "Primarily studied to understand and diagnose the **worst-case behavior** of binary trees and unbalanced BSTs—and occasionally used intentionally when flattening a tree (e.g., LeetCode 114, Morris-style right-skewed chains).",
    "whyDeveloped": "Understanding skew explains *why* self-balancing trees (AVL, Red-Black, Treap, Splay) were invented and why tree algorithms must analyze height `h` instead of assuming `h = O(log n)`.",
    "problemSolved": "Knowing how skew forms lets engineers recognize `O(n)` performance cliffs, prevent stack overflows during deep recursion, and apply rebalancing (`O(n)` DSW or sorted-array rebuild) or self-balancing trees.",
    "whereUsed": [
      "Worst-case test suites and adversarial benchmarks for BSTs",
      "Flattened tree representations (e.g., converting BST to sorted right-skewed list)",
      "Complexity analysis proving tree recursion can consume `O(n)` stack space",
      "Teaching why AVL / Red-Black rotations are necessary"
    ],
    "whenToUse": [
      "Intentionally flattening a tree into a linked-list-like spine (`flatten` algorithms)",
      "Writing regression tests that verify a tree stays balanced under sorted input",
      "Analyzing worst-case complexity of unbalanced tree algorithms"
    ],
    "whenToAvoid": [
      "General dynamic searching, insertion, or deletion (always prefer a balanced BST or hash table)",
      "Deep trees using naive recursion (risk of stack overflow at large `n`)",
      "Latency-sensitive production workloads"
    ]
  },
  "internalWorking": {
    "overview": "Because every node contains at most one non-null child pointer, the tree forms a single linear chain of length `n`. With `node-count` height convention, `height == n` (or `n - 1` under edge-count convention). Operations that normally take `O(log n)` now walk node-by-node in `O(n)` time, while still paying the memory overhead of two pointers per node.",
    "memoryLayout": "Non-contiguous heap nodes identical to a standard binary tree node (`val`, `left`, `right`), except one pointer field (`left` in right-skewed, `right` in left-skewed) is permanently `nullptr`—wasting 8 bytes per node on 64-bit platforms.",
    "organization": "A single chain starting at `root`: `n0 -> n1 -> n2 -> ... -> n(k-1) -> nullptr`. Every node has degree `<= 1` (at most 1 child).",
    "accessMechanism": "Strictly sequential pointer chasing from `root`. There is no halving of the search space, so finding the tail node requires inspecting all `n` nodes.",
    "properties": [
      "**Maximum height:** `n` nodes produce height `n` (counting nodes) or `n - 1` (counting edges).",
      "**Two variants:** Left-skewed (only `left` pointers used) and Right-skewed (only `right` pointers used).",
      "**Wasted pointer space:** Exactly 50% of all child pointers (plus all `n` null leaves = `n + 1` null links) are unused.",
      "**Linear degradation:** Search, insert, update, and delete all degrade to `O(n)`.",
      "**Easy recovery:** Collecting inorder keys and rebuilding from midpoints restores `O(log n)` height in `O(n)` time."
    ],
    "allocation": "Heap-allocated nodes created via `new Node(val)` and freed recursively in `~SkewedBinaryTree()`. For very large skewed trees (`n > 50,000`), iterative destruction is safer than recursion to prevent stack overflow.",
    "pointersRefs": "In a right-skewed tree, `curr->right` acts as the linked-list `next` pointer while `curr->left` stays `nullptr`. In a left-skewed tree, roles reverse.",
    "diagram": "Right-Skewed (sorted insert 10..50):     Left-Skewed (reverse 50..10):\n  10                                                50\n    \\                                              /\n     20                                          40\n       \\                                        /\n        30                                    30\n          \\                                  /\n           40                              20\n             \\                            /\n              50                        10\n\nHeight = 5 (for n=5)   <--- worst-case O(n)\nAfter Rebalance ->\n          30\n        /    \\\n      10      40         Height = 3 (for n=5)  <--- O(log n)\n        \\       \\\n         20      50"
  },
  "crud": {
    "create": {
      "summary": "Walk the single chain to the tail and attach the new node on the skewed side (`right` or `left`), taking `O(n)` per append (`O(n^2)` total to build `n` nodes without a tail pointer).",
      "details": [
        "`create()` clears existing nodes and inserts each element along the skewed spine.",
        "Maintaining a `tail` pointer would lower append to `O(1)`, illustrating that a skewed tree is structurally equivalent to a singly linked list."
      ]
    },
    "read": {
      "summary": "Linear scan along the chain comparing every node until the target is found or `nullptr` is reached.",
      "details": [
        "`search(target)` returns the exact comparison count so you can observe `O(n)` worst-case cost directly.",
        "`isSkewed()` verifies that no node has both `left` and `right` children."
      ]
    },
    "update": {
      "summary": "Find `oldVal` in `O(n)` and overwrite `curr->val = newVal` (note: in an ordered BST, overwriting could violate sorting; here we demonstrate direct spine modification).",
      "details": [
        "Returns `false` if `oldVal` is absent.",
        "After updating, `demonstrateRebalance()` sorts values if needed before building a balanced BST."
      ]
    },
    "deleteOp": {
      "summary": "Locate the node with `prev` and `curr` pointers and splice it out identically to singly linked list deletion in `O(n)` time.",
      "details": [
        "Deleting `root` updates `root = next`.",
        "Deleting a middle or tail node links `prev->right` (or `prev->left`) past `curr` and frees `curr`."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty right-skewed tree",
        "state": "root = nullptr, height = 0, skewed = true"
      },
      {
        "step": "2",
        "operation": "create({10, 20, 30, 40, 50})",
        "state": "10 ->(R) 20 ->(R) 30 ->(R) 40 ->(R) 50 | height = 5"
      },
      {
        "step": "3",
        "operation": "search(50), search(99)",
        "state": "search(50) = 5 comparisons (O(n)!); search(99) = -1 (Not Found)"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "10 ->(R) 20 ->(R) 35 ->(R) 40 ->(R) 50 | height = 5"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "10 ->(R) 35 ->(R) 40 ->(R) 50 | height = 4 (splice 10->35)"
      },
      {
        "step": "6",
        "operation": "Rebalance comparison (15 nodes)",
        "state": "Skewed height = 15 (15 checks) vs Balanced BST height = 4 (4 checks)"
      }
    ],
    "specialCases": {
      "summary": "Skewed binary trees expose recursion limits, wasted memory, and `O(n)` performance cliffs that balanced trees avoid.",
      "limitations": [
        {
          "title": "Stack Overflow on Deep Recursion",
          "explanation": "Recursive traversals or destructors on a skewed tree of depth 100,000+ can exhaust the default thread call stack.",
          "workaround": "Use iterative loops (`while (curr)`) for traversal, search, and cleanup on potentially skewed trees.",
          "complexity": "O(n) time, O(1) space"
        },
        {
          "title": "O(n) Worst-Case Search & Build",
          "explanation": "Inserting sorted keys into an unbalanced BST produces a skewed tree and `O(n^2)` total build time.",
          "workaround": "Use a self-balancing tree (AVL / Red-Black) or shuffle inputs before plain BST insertion, or rebuild via midpoint recursion.",
          "complexity": "O(n) rebuild / O(n log n) balanced"
        },
        {
          "title": "50% Wasted Child Pointer Space",
          "explanation": "Every node allocates both `left` and `right` pointers even though only one is ever populated.",
          "workaround": "If you actually want a linear chain, use `std::forward_list` or `std::vector` instead of a binary tree node.",
          "complexity": "2x pointer overhead"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nclass SkewedBinaryTree {\nprivate:\n    struct Node {\n        int val;\n        Node* left;\n        Node* right;\n        explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n    bool rightSkewed;\n\n    static void destroyRec(Node* node) {\n        if (!node) return;\n        destroyRec(node->left);\n        destroyRec(node->right);\n        delete node;\n    }\n\n    int heightRec(Node* node) const {\n        if (!node) return 0;\n        return 1 + std::max(heightRec(node->left), heightRec(node->right));\n    }\n\n    void inorderRec(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        inorderRec(node->left, out);\n        out.push_back(node->val);\n        inorderRec(node->right, out);\n    }\n\n    Node* buildBalancedRec(const std::vector<int>& sorted, int lo, int hi) const {\n        if (lo > hi) return nullptr;\n        int mid = lo + (hi - lo) / 2;\n        Node* node = new Node(sorted[mid]);\n        node->left = buildBalancedRec(sorted, lo, mid - 1);\n        node->right = buildBalancedRec(sorted, mid + 1, hi);\n        return node;\n    }\n\n    static int bstSearchComparisons(Node* node, int target) {\n        int steps = 0;\n        while (node) {\n            ++steps;\n            if (node->val == target) return steps;\n            node = (target < node->val) ? node->left : node->right;\n        }\n        return -1;\n    }\n\n    bool isSkewedRec(Node* node) const {\n        if (!node) return true;\n        if (node->left && node->right) return false;\n        return isSkewedRec(node->left ? node->left : node->right);\n    }\n\n    void printChain(Node* node) const {\n        if (!node) {\n            std::cout << \"[empty]\";\n            return;\n        }\n        bool first = true;\n        while (node) {\n            if (!first) std::cout << (rightSkewed ? \" ->(R) \" : \" ->(L) \");\n            first = false;\n            std::cout << node->val;\n            if (node->left && node->right) {\n                std::cout << \" [branched]\";\n                break;\n            }\n            node = node->right ? node->right : node->left;\n        }\n    }\n\npublic:\n    explicit SkewedBinaryTree(bool isRightSkew = true)\n        : root(nullptr), rightSkewed(isRightSkew) {}\n\n    SkewedBinaryTree(const SkewedBinaryTree&) = delete;\n    SkewedBinaryTree& operator=(const SkewedBinaryTree&) = delete;\n\n    ~SkewedBinaryTree() {\n        destroyRec(root);\n    }\n\n    void create(const std::vector<int>& values) {\n        destroyRec(root);\n        root = nullptr;\n        for (size_t i = 0; i < values.size(); ++i) {\n            insert(values[i]);\n        }\n    }\n\n    // Appends along the single skewed spine: O(n) worst-case\n    void insert(int val) {\n        Node* newNode = new Node(val);\n        if (!root) {\n            root = newNode;\n            return;\n        }\n        Node* curr = root;\n        while (rightSkewed ? (curr->right != nullptr) : (curr->left != nullptr)) {\n            curr = rightSkewed ? curr->right : curr->left;\n        }\n        if (rightSkewed) {\n            curr->right = newNode;\n        } else {\n            curr->left = newNode;\n        }\n    }\n\n    // Linear search along chain; returns comparisons made, or -1 if absent\n    int search(int target) const {\n        Node* curr = root;\n        int steps = 0;\n        while (curr) {\n            ++steps;\n            if (curr->val == target) return steps;\n            curr = rightSkewed ? curr->right : curr->left;\n        }\n        return -1;\n    }\n\n    bool update(int oldVal, int newVal) {\n        Node* curr = root;\n        while (curr) {\n            if (curr->val == oldVal) {\n                curr->val = newVal;\n                return true;\n            }\n            curr = rightSkewed ? curr->right : curr->left;\n        }\n        return false;\n    }\n\n    bool remove(int target) {\n        Node* prev = nullptr;\n        Node* curr = root;\n        while (curr) {\n            if (curr->val == target) {\n                Node* next = rightSkewed ? curr->right : curr->left;\n                if (!prev) {\n                    root = next;\n                } else if (rightSkewed) {\n                    prev->right = next;\n                } else {\n                    prev->left = next;\n                }\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = rightSkewed ? curr->right : curr->left;\n        }\n        return false;\n    }\n\n    int height() const {\n        return heightRec(root);\n    }\n\n    bool isSkewed() const {\n        return isSkewedRec(root);\n    }\n\n    void display() const {\n        std::cout << (rightSkewed ? \"Right-Skewed: \" : \"Left-Skewed: \");\n        printChain(root);\n        std::cout << \" | height=\" << height()\n                  << \" | skewed=\" << (isSkewed() ? \"true\" : \"false\") << \"\\n\";\n    }\n\n    // Convert this skewed tree into an optimal balanced BST and demonstrate speedup\n    void demonstrateRebalance(int target) const {\n        std::vector<int> vals;\n        inorderRec(root, vals);\n        std::sort(vals.begin(), vals.end());\n\n        Node* balancedRoot = buildBalancedRec(vals, 0, static_cast<int>(vals.size()) - 1);\n        int skewSteps = bstSearchComparisons(root, target);\n        int balSteps = bstSearchComparisons(balancedRoot, target);\n\n        std::cout << \"Before rebalance -> height=\" << height()\n                  << \", search(\" << target << \")=\" << skewSteps << \" checks\\n\";\n        std::cout << \"After rebalance  -> height=\" << heightRec(balancedRoot)\n                  << \", search(\" << target << \")=\" << balSteps << \" checks\\n\";\n        destroyRec(balancedRoot);\n    }\n};\n\nint main() {\n    std::cout << \"=== Right-Skewed Binary Tree ===\\n\";\n    SkewedBinaryTree rightTree(true);\n    rightTree.display();\n\n    rightTree.create({10, 20, 30, 40, 50});\n    rightTree.display();\n\n    std::cout << \"Search 50 comparisons (worst-case O(n)): \" << rightTree.search(50) << \"\\n\";\n    std::cout << \"Search 99: \" << rightTree.search(99) << \"\\n\";\n\n    std::cout << \"Update 30 -> 35: \" << (rightTree.update(30, 35) ? \"OK\" : \"Failed\") << \"\\n\";\n    rightTree.display();\n\n    std::cout << \"Delete 20: \" << (rightTree.remove(20) ? \"OK\" : \"Not Found\") << \"\\n\";\n    rightTree.display();\n\n    std::cout << \"\\n=== Left-Skewed Binary Tree ===\\n\";\n    SkewedBinaryTree leftTree(false);\n    leftTree.create({50, 40, 30, 20, 10});\n    leftTree.display();\n    std::cout << \"Search 10 comparisons: \" << leftTree.search(10) << \"\\n\";\n\n    std::cout << \"\\n=== Converting Skewed Tree to Balanced BST ===\\n\";\n    SkewedBinaryTree bigSkew(true);\n    std::vector<int> seq;\n    for (int i = 1; i <= 15; ++i) seq.push_back(i * 10);\n    bigSkew.create(seq);\n    bigSkew.demonstrateRebalance(150);\n    return 0;\n}\n",
    "scratchOutput": "=== Right-Skewed Binary Tree ===\nRight-Skewed: [empty] | height=0 | skewed=true\nRight-Skewed: 10 ->(R) 20 ->(R) 30 ->(R) 40 ->(R) 50 | height=5 | skewed=true\nSearch 50 comparisons (worst-case O(n)): 5\nSearch 99: -1\nUpdate 30 -> 35: OK\nRight-Skewed: 10 ->(R) 20 ->(R) 35 ->(R) 40 ->(R) 50 | height=5 | skewed=true\nDelete 20: OK\nRight-Skewed: 10 ->(R) 35 ->(R) 40 ->(R) 50 | height=4 | skewed=true\n\n=== Left-Skewed Binary Tree ===\nLeft-Skewed: 50 ->(L) 40 ->(L) 30 ->(L) 20 ->(L) 10 | height=5 | skewed=true\nSearch 10 comparisons: 5\n\n=== Converting Skewed Tree to Balanced BST ===\nBefore rebalance -> height=15, search(150)=15 checks\nAfter rebalance  -> height=4, search(150)=4 checks",
    "codeSections": [
      {
        "title": "Dual Left/Right Skew Support",
        "explanation": "A single `rightSkewed` flag lets the class model both right-skewed and left-skewed chains cleanly."
      },
      {
        "title": "Iterative Spine CRUD",
        "explanation": "`insert`, `search`, `update`, and `remove` walk the active pointer direction iteratively, tracking comparison counts in `search()` to expose `O(n)` cost."
      },
      {
        "title": "isSkewed() & height()",
        "explanation": "`isSkewed()` rejects any node having both `left` and `right` children, while `height()` returns `n` for an `n`-node skewed tree."
      },
      {
        "title": "demonstrateRebalance()",
        "explanation": "Collects inorder elements, sorts them, builds a minimum-height BST via midpoint recursion, and compares height and lookup counts before vs after."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "No STL container is intentionally a skewed binary tree—in fact, `std::set` and `std::map` exist specifically to *prevent* skewing via Red-Black balancing. If you want a linear chain with no unused pointer, use `std::forward_list` or `std::vector`.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n^2)",
        "worst": "O(n^2)",
        "space": "O(n)",
        "why": "Without a tail pointer each of n appends walks the chain; O(n) if a tail pointer is maintained."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "O(1) only if inserting at the root; appending to the tail walks all n nodes."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Root match is O(1); finding the deepest node checks every element."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No random access; sequential pointer traversal required."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Requires locating the target along the linear spine first."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Root removal is O(1); arbitrary node requires linear predecessor scan."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1) / O(n)",
        "why": "Visits n nodes; O(1) space iteratively, O(n) call stack recursively."
      }
    ],
    "note": "Rebalancing a skewed tree of `n` nodes into an optimal height-balanced BST takes `O(n)` time when already sorted (or `O(n log n)` if unsorted)."
  },
  "practicalUses": {
    "realWorld": [
      "Modeling worst-case degradation in indexing systems lacking rebalancing",
      "Debugging stack-overflow crashes caused by recursive tree algorithms on sorted inputs"
    ],
    "programming": [
      "Adversarial unit tests verifying BST implementations resist sorted-input degeneration",
      "Flattening ASTs or DOM-like trees into sequential right-skewed lists"
    ],
    "competitive": [
      "Worst-case input construction to hack naive BST submissions",
      "In-place flattening and BST-to-balanced-BST transformation problems"
    ],
    "interviews": [
      "Explaining why BST worst-case time complexity is `O(n)` rather than `O(log n)`",
      "Converting a skewed BST to a balanced BST (LeetCode 1382)",
      "Flattening a binary tree to a right-skewed linked list (LeetCode 114)"
    ],
    "algorithms": [
      "Midpoint divide-and-conquer rebalancing",
      "DSW (Day-Stout-Warren) in-place tree balancing algorithm",
      "Morris traversal / tree flattening into right-skewed chains"
    ],
    "problems": [
      "Flatten Binary Tree to Linked List (LeetCode 114)",
      "Increasing Order Search Tree (LeetCode 897)",
      "Balance a Binary Search Tree (LeetCode 1382)",
      "Maximum Depth of Binary Tree (LeetCode 104)"
    ]
  }
});
