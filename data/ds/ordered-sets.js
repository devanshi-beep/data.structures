window.DSA_REGISTER_DS({
  "id": "ordered-sets",
  "num": 51,
  "category": "E",
  "title": "Ordered Sets",
  "shortDesc": "A self-balancing BST augmented with subtree sizes, supporting standard set CRUD plus kthSmallest and countLessThan in O(log n).",
  "parentRelationship": "Augmentation of a self-balancing BST (**AVL Tree** #24 or **Red-Black Tree** #25). Extends standard `std::set` with **order statistics** (`find_by_order` and `order_of_key`).",
  "tags": [
    "Order Statistics",
    "AVL Tree",
    "O(log n)",
    "find_by_order",
    "order_of_key"
  ],
  "intro": {
    "what": "An Ordered Set (Order-Statistic Set) is a sorted unique-key collection backed by a self-balancing BST where every node stores its **subtree size (`sz`)**. Alongside standard `insert`, `erase`, and `find`, it supports two signature queries in **`O(log n)`**: **`kthSmallest(k)`** (`find_by_order`) and **`countLessThan(x)`** (`order_of_key`).",
    "purpose": "To combine dynamic sorted insertion/deletion with instant rank and percentile/k-th element queries.",
    "whyDeveloped": "C++'s standard `std::set` keeps keys sorted in a Red-Black Tree but intentionally omits subtree sizes — so asking 'what is the 50th smallest element?' or 'how many elements are `< x`?' degrades to `O(n)` using `std::advance` / `std::distance`.",
    "problemSolved": "Dynamic median/percentile tracking, live leaderboards ('what rank is player X?'), inversion counting, and range rank queries (`count in [L, R] = order_of_key(R+1) - order_of_key(L)`).",
    "whereUsed": [
      "Live gaming leaderboards (rank lookup & player at rank `k`)",
      "Streaming percentile/median dashboards (`p50`, `p95`, `p99`)",
      "Database `ORDER BY ... OFFSET k` and range selectivity estimation",
      "Sweep-line computational geometry (counting active segments below `y`)"
    ],
    "whenToUse": [
      "Dynamic insertions/deletions mixed with **`k`-th smallest** or **rank (`< x`)** queries",
      "Keys are arbitrary or large (e.g., 64-bit ints, strings, pairs) where a Fenwick Tree would need coordinate compression",
      "You need strict worst-case **`O(log n)`** guarantees without hashing risk"
    ],
    "whenToAvoid": [
      "You only need `insert`, `erase`, `find`, and `lower_bound` — use standard `std::set` (simpler, zero extra bookkeeping)",
      "You don't need order or ranks at all — use `std::unordered_set` (`O(1)` avg)",
      "Keys are small bounded integers `1..M` with no dynamic growth — a **Fenwick Tree (BIT)** (#52) is faster with smaller constant factors"
    ]
  },
  "internalWorking": {
    "overview": "Our pure ISO C++17 `OrderStatisticSet` is a **self-balancing AVL Tree** where every node holds `key`, `height`, `sz` (total nodes in its subtree), `left`, and `right`. Every rotation and rebalance calls `pull(n)` to keep `height` and `sz` exact in `O(1)`.",
    "memoryLayout": "Each node is heap-allocated with two child pointers and two `int` metadata fields (`height`, `sz`). Because the AVL invariant enforces `|height(left) - height(right)| <= 1`, tree height is strictly bounded by `1.44 · log2(n + 2)`.",
    "organization": "Standard BST ordering (`left.key < node.key < right.key`). Subtree sizes satisfy `sz(n) = 1 + sz(left) + sz(right)` (with `sz(nullptr) = 0`).",
    "accessMechanism": "For `kthSmallest(k)` (0-indexed), compare `k` to `leftSz = getSize(cur->left)`: go left if `k < leftSz`, return `cur->key` if equal, else subtract `leftSz + 1` and go right. For `countLessThan(x)`, add `1 + leftSz` whenever stepping right (`x > cur->key`).",
    "properties": [
      "Height is strictly **`O(log n)`** worst-case (guaranteed by LL, RR, LR, RL AVL rotations)",
      "Subtree size maintenance (`pull`) adds only **O(1)** work per rotation",
      "`kthSmallest(k)` (`find_by_order`) runs in **`O(log n)`** instead of `std::set`'s `O(n)`",
      "`countLessThan(x)` (`order_of_key`) runs in **`O(log n)`** instead of `std::set`'s `O(n)`",
      "Count in `[L, R]` is simply `countLessThan(R + 1) - countLessThan(L)`"
    ],
    "allocation": "One dynamic heap node per unique element (`O(n)` total space). Destructor performs post-order cleanup to free every node.",
    "pointersRefs": "Uses raw `left`/`right` pointers; copy constructor/assignment are deleted to prevent shallow-copy double-frees.",
    "diagram": "  AVL Order-Statistic Tree after inserting {30, 10, 50, 20, 40}:\n\n             [30 | sz=5, h=3]\n            /                \\\n      [10 | sz=2, h=2]    [50 | sz=2, h=2]\n              \\           /\n        [20 | sz=1]   [40 | sz=1]\n\n  kthSmallest(2): root leftSz=2 == k  => returns 30 (median!)\n  countLessThan(35): 35>30 (+1+2=3) -> go right to 50 -> 35<=50 -> 40 -> 35<=40 => 3"
  },
  "crud": {
    "create": {
      "summary": "`insert(key)` adds unique keys recursively, updates `height`/`sz`, and rebalances with AVL rotations on unwind.",
      "details": [
        "Duplicate keys are ignored and return `false`",
        "LL, RR, LR, and RL rotations keep height strictly balanced in `O(log n)`"
      ]
    },
    "read": {
      "summary": "Supports `find(key)`, `kthSmallest(k)`, and `countLessThan(x)` — all in strict worst-case `O(log n)`.",
      "details": [
        "`find(key)` traverses iteratively from `root` in `O(log n)`",
        "`kthSmallest(k)` throws `std::out_of_range` if `k < 0` or `k >= size()`",
        "`countLessThan(x)` counts strictly smaller keys using subtree sizes"
      ]
    },
    "update": {
      "summary": "Mutating a BST key in place can violate sorted order, so `update(oldKey, newKey)` safely erases `oldKey` and inserts `newKey`.",
      "details": [
        "Checks that `oldKey` exists and `newKey` does not collide with an existing key",
        "Automatically keeps both BST ordering and AVL balance + subtree sizes intact"
      ]
    },
    "deleteOp": {
      "summary": "`erase(key)` handles 0-, 1-, and 2-child cases (inorder successor swap) and rebalances up to the root in `O(log n)`.",
      "details": [
        "Calls `rebalance(n)` on every ancestor as recursion unwinds so `sz` and `height` remain exact",
        "Returns `false` cleanly if `key` is not found"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty OrderStatisticSet()",
        "state": "root=null, size=0"
      },
      {
        "step": "2",
        "operation": "insert(30, 10, 50, 20, 40)",
        "state": "Sorted: {10, 20, 30, 40, 50} | root=30(sz=5)"
      },
      {
        "step": "3",
        "operation": "find(30); kthSmallest(0,2); countLessThan(35)",
        "state": "find=true, kth(0)=10, kth(2)=30, less(35)=3"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "Sorted: {10, 20, 35, 40, 50} | countLessThan(35)=2"
      },
      {
        "step": "5",
        "operation": "erase(20)",
        "state": "Sorted: {10, 35, 40, 50} | size=4"
      },
      {
        "step": "6",
        "operation": "kthSmallest(1); countLessThan(50)",
        "state": "kthSmallest(1)=35, countLessThan(50)=3"
      }
    ],
    "specialCases": {
      "summary": "Standard C++17 does not include order-statistic trees; be aware of duplicates and portability pitfalls.",
      "limitations": [
        {
          "title": "GNU PBDS (`__gnu_pbds::tree`) Is Non-Standard C++17",
          "explanation": "Many competitive programmers use `<ext/pb_ds/assoc_container.hpp>` for `ordered_set`, which only compiles under GCC/libstdc++ — it fails on MSVC, Apple Clang/libc++, and older MinGW setups.",
          "workaround": "Use a pure ISO C++17 augmented AVL/Treap (like the class above) for portable production code, or guard PBDS behind `#ifdef __GNUC__`.",
          "complexity": "O(log n)"
        },
        {
          "title": "Unique Keys Only (No Duplicates)",
          "explanation": "Like `std::set`, duplicate values are rejected.",
          "workaround": "Store unique pairs `{key, uniqueId}` or add a `freq` counter per node (updating `sz = freq + sz(left) + sz(right)`) to build an order-statistic multiset.",
          "complexity": "O(log n)"
        },
        {
          "title": "In-Place Key Modification Corrupts Tree",
          "explanation": "Directly assigning `node->key = newVal` breaks the BST invariant and silently breaks future queries.",
          "workaround": "Always perform `erase(oldKey)` followed by `insert(newKey)`.",
          "complexity": "O(log n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\n// Pure ISO C++17 Order-Statistic Set backed by a self-balancing AVL Tree.\n// Supports find_by_order (kthSmallest) and order_of_key (countLessThan) in O(log n).\nclass OrderStatisticSet {\nprivate:\n    struct Node {\n        int key;\n        int height;\n        int sz; // subtree size\n        Node* left;\n        Node* right;\n        explicit Node(int k) : key(k), height(1), sz(1), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n\n    static int getHeight(Node* n) { return n ? n->height : 0; }\n    static int getSize(Node* n) { return n ? n->sz : 0; }\n\n    static void pull(Node* n) {\n        if (!n) return;\n        n->height = 1 + std::max(getHeight(n->left), getHeight(n->right));\n        n->sz = 1 + getSize(n->left) + getSize(n->right);\n    }\n\n    static int balanceFactor(Node* n) {\n        return n ? (getHeight(n->left) - getHeight(n->right)) : 0;\n    }\n\n    static Node* rotateRight(Node* y) {\n        Node* x = y->left;\n        Node* t2 = x->right;\n        x->right = y;\n        y->left = t2;\n        pull(y);\n        pull(x);\n        return x;\n    }\n\n    static Node* rotateLeft(Node* x) {\n        Node* y = x->right;\n        Node* t2 = y->left;\n        y->left = x;\n        x->right = t2;\n        pull(x);\n        pull(y);\n        return y;\n    }\n\n    static Node* rebalance(Node* n) {\n        pull(n);\n        int bf = balanceFactor(n);\n        if (bf > 1) {\n            if (balanceFactor(n->left) < 0) n->left = rotateLeft(n->left);\n            return rotateRight(n);\n        }\n        if (bf < -1) {\n            if (balanceFactor(n->right) > 0) n->right = rotateRight(n->right);\n            return rotateLeft(n);\n        }\n        return n;\n    }\n\n    static Node* insertNode(Node* n, int key, bool& inserted) {\n        if (!n) {\n            inserted = true;\n            return new Node(key);\n        }\n        if (key < n->key) n->left = insertNode(n->left, key, inserted);\n        else if (key > n->key) n->right = insertNode(n->right, key, inserted);\n        else return n; // unique keys only\n        return rebalance(n);\n    }\n\n    static Node* minNode(Node* n) {\n        while (n->left) n = n->left;\n        return n;\n    }\n\n    static Node* eraseNode(Node* n, int key, bool& erased) {\n        if (!n) return nullptr;\n        if (key < n->key) {\n            n->left = eraseNode(n->left, key, erased);\n        } else if (key > n->key) {\n            n->right = eraseNode(n->right, key, erased);\n        } else {\n            erased = true;\n            if (!n->left || !n->right) {\n                Node* child = n->left ? n->left : n->right;\n                delete n;\n                return child;\n            }\n            Node* succ = minNode(n->right);\n            n->key = succ->key;\n            bool dummy = false;\n            n->right = eraseNode(n->right, succ->key, dummy);\n        }\n        return rebalance(n);\n    }\n\n    static void inorderCollect(Node* n, std::vector<int>& out) {\n        if (!n) return;\n        inorderCollect(n->left, out);\n        out.push_back(n->key);\n        inorderCollect(n->right, out);\n    }\n\n    static void destroy(Node* n) {\n        if (!n) return;\n        destroy(n->left);\n        destroy(n->right);\n        delete n;\n    }\n\npublic:\n    OrderStatisticSet() : root(nullptr) {}\n    ~OrderStatisticSet() { destroy(root); }\n\n    OrderStatisticSet(const OrderStatisticSet&) = delete;\n    OrderStatisticSet& operator=(const OrderStatisticSet&) = delete;\n\n    bool empty() const { return root == nullptr; }\n    int size() const { return getSize(root); }\n\n    // CREATE: insert unique key in O(log n)\n    bool insert(int key) {\n        bool inserted = false;\n        root = insertNode(root, key, inserted);\n        return inserted;\n    }\n\n    // READ: membership search in O(log n)\n    bool find(int key) const {\n        Node* cur = root;\n        while (cur) {\n            if (key < cur->key) cur = cur->left;\n            else if (key > cur->key) cur = cur->right;\n            else return true;\n        }\n        return false;\n    }\n\n    // READ (find_by_order): 0-indexed k-th smallest element in O(log n)\n    int kthSmallest(int k) const {\n        if (k < 0 || k >= size()) {\n            throw std::out_of_range(\"k out of range in kthSmallest\");\n        }\n        Node* cur = root;\n        while (cur) {\n            int leftSz = getSize(cur->left);\n            if (k < leftSz) {\n                cur = cur->left;\n            } else if (k == leftSz) {\n                return cur->key;\n            } else {\n                k -= (leftSz + 1);\n                cur = cur->right;\n            }\n        }\n        throw std::out_of_range(\"unreachable\");\n    }\n\n    // READ (order_of_key): count of elements strictly less than x in O(log n)\n    int countLessThan(int x) const {\n        int count = 0;\n        Node* cur = root;\n        while (cur) {\n            if (x <= cur->key) {\n                cur = cur->left;\n            } else {\n                count += 1 + getSize(cur->left);\n                cur = cur->right;\n            }\n        }\n        return count;\n    }\n\n    // UPDATE: replace oldKey with newKey safely (erase + insert keeps BST & AVL invariants)\n    bool update(int oldKey, int newKey) {\n        if (!find(oldKey) || find(newKey)) return false;\n        erase(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    // DELETE: remove key in O(log n)\n    bool erase(int key) {\n        bool erased = false;\n        root = eraseNode(root, key, erased);\n        return erased;\n    }\n\n    void display(const char* label) const {\n        std::vector<int> vals;\n        inorderCollect(root, vals);\n        std::cout << \"  \" << label << \" (sorted, n=\" << vals.size() << \"): {\";\n        for (std::size_t i = 0; i < vals.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << vals[i];\n        }\n        std::cout << \"}\\n\";\n    }\n};\n\nint main() {\n    OrderStatisticSet os;\n    std::cout << \"=== Ordered Set (Order-Statistic AVL Tree) CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): size=\" << os.size() << \"\\n\";\n\n    // Step 2: Insert 30, 10, 50, 20, 40 (out-of-order to exercise AVL rotations)\n    int vals[] = {30, 10, 50, 20, 40};\n    for (int i = 0; i < 5; ++i) os.insert(vals[i]);\n    std::cout << \"\\nStep 2 (After inserting 30,10,50,20,40):\\n\";\n    os.display(\"Set\");\n\n    // Step 3: Read / find / kthSmallest / countLessThan\n    std::cout << \"\\nStep 3 (Read & Order Statistics in O(log n)):\\n\";\n    std::cout << \"  find(30): \" << (os.find(30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  kthSmallest(0): \" << os.kthSmallest(0) << \"\\n\";\n    std::cout << \"  kthSmallest(2): \" << os.kthSmallest(2) << \" (median)\\n\";\n    std::cout << \"  countLessThan(35): \" << os.countLessThan(35) << \"\\n\";\n\n    // Step 4: Update 30 -> 35\n    os.update(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    os.display(\"Set\");\n    std::cout << \"  countLessThan(35): \" << os.countLessThan(35) << \"\\n\";\n\n    // Step 5: Delete 20\n    os.erase(20);\n    std::cout << \"\\nStep 5 (After Delete 20):\\n\";\n    os.display(\"Set\");\n\n    // Step 6: Final order-statistic queries\n    std::cout << \"\\nStep 6 (Final Queries):\\n\";\n    std::cout << \"  kthSmallest(1): \" << os.kthSmallest(1) << \"\\n\";\n    std::cout << \"  countLessThan(50): \" << os.countLessThan(50) << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== Ordered Set (Order-Statistic AVL Tree) CRUD Demo ===\nStep 1 (Empty): size=0\n\nStep 2 (After inserting 30,10,50,20,40):\n  Set (sorted, n=5): {10, 20, 30, 40, 50}\n\nStep 3 (Read & Order Statistics in O(log n)):\n  find(30): true\n  kthSmallest(0): 10\n  kthSmallest(2): 30 (median)\n  countLessThan(35): 3\n\nStep 4 (After Update 30 -> 35):\n  Set (sorted, n=5): {10, 20, 35, 40, 50}\n  countLessThan(35): 2\n\nStep 5 (After Delete 20):\n  Set (sorted, n=4): {10, 35, 40, 50}\n\nStep 6 (Final Queries):\n  kthSmallest(1): 35\n  countLessThan(50): 3",
    "codeSections": [
      {
        "title": "Node & pull(n)",
        "explanation": "Stores `height` (for AVL balance) and `sz` (subtree node count). `pull(n)` recomputes both in `O(1)` after any structural change."
      },
      {
        "title": "rotateLeft / rotateRight / rebalance",
        "explanation": "Handles all 4 AVL imbalance cases (LL, RR, LR, RL) and calls `pull()` bottom-up (child before parent) so subtree sizes never drift."
      },
      {
        "title": "kthSmallest(k) (find_by_order)",
        "explanation": "Uses `getSize(cur->left)` to branch left, stop, or descend right adjusting `k -= leftSz + 1`, reaching the exact k-th element in `O(log n)`."
      },
      {
        "title": "countLessThan(x) (order_of_key)",
        "explanation": "Accumulates `1 + getSize(cur->left)` every time `x` exceeds `cur->key`, counting strictly smaller keys in `O(log n)`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> (vs GNU PBDS)",
    "stlNote": "Standard C++17 `std::set<int>` supports `O(log n)` insert/find/erase/lower_bound, **but lacks subtree sizes**: `std::advance` and `std::distance` degrade to **`O(n)`**! (GCC's non-standard `<ext/pb_ds/assoc_container.hpp>` `tree<..., tree_order_statistics_node_update>` provides `O(log n)` order statistics, but is NOT portable ISO C++17.)",
    "stlCode": "#include <iostream>\n#include <iterator>\n#include <set>\n\n// Standard C++17 std::set provides O(log n) insert/find/erase/lower_bound,\n// but lacks O(log n) order statistics (k-th element & rank take O(n) via std::distance/std::advance).\nint main() {\n    std::set<int> s;\n    int vals[] = {30, 10, 50, 20, 40};\n    for (int i = 0; i < 5; ++i) s.insert(vals[i]);\n\n    // Update 30 -> 35 (erase + insert)\n    s.erase(30);\n    s.insert(35);\n\n    // Delete 20\n    s.erase(20);\n\n    std::cout << \"std::set contents: {\";\n    bool first = true;\n    for (std::set<int>::const_iterator it = s.begin(); it != s.end(); ++it) {\n        if (!first) std::cout << \", \";\n        std::cout << *it;\n        first = false;\n    }\n    std::cout << \"}\\n\";\n\n    // k-th smallest (k=1) takes O(k) = O(n) worst case on std::set\n    std::set<int>::const_iterator itK = s.begin();\n    std::advance(itK, 1);\n    std::cout << \"kthSmallest(1) via std::advance (O(n)): \" << *itK << \"\\n\";\n\n    // countLessThan(50) takes O(n) via std::distance on bidirectional iterators\n    std::cout << \"countLessThan(50) via std::distance (O(n)): \"\n              << std::distance(s.begin(), s.lower_bound(50)) << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "std::set contents: {10, 35, 40, 50}\nkthSmallest(1) via std::advance (O(n)): 35\ncountLessThan(50) via std::distance (O(n)): 3",
    "stlHighlights": [
      {
        "aspect": "Standard portability",
        "detail": "`std::set` is 100% ISO C++17 everywhere; GNU PBDS `tree` is a GCC-only extension unavailable on MSVC or libc++."
      },
      {
        "aspect": "Order statistics gap",
        "detail": "`std::advance(s.begin(), k)` and `std::distance(s.begin(), it)` both take **`O(n)`** on `std::set`'s bidirectional iterators."
      },
      {
        "aspect": "Range queries",
        "detail": "Both structures support `lower_bound(x)` / `upper_bound(x)` in `O(log n)`, but only the augmented AVL tree can *count* elements in `[L, R]` in `O(log n)`."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Initializes `root = nullptr`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n) stack",
        "why": "AVL height is strictly bounded by `O(log n)`, performing at most 2 rotations."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "`find`, `kthSmallest`, and `countLessThan` each descend one root-to-leaf path."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Accessing the k-th smallest element walks down using subtree sizes `sz`."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n) stack",
        "why": "`erase(oldKey)` + `insert(newKey)` preserves BST, AVL balance, and subtree sizes."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(log n) stack",
        "why": "Deletes target/successor and rebalances ancestors back to the root."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n) stack",
        "why": "Inorder DFS visits all `n` keys in sorted ascending order."
      }
    ],
    "note": "Unlike unbalanced BSTs (which degrade to `O(n)` on sorted inputs), AVL augmentation guarantees **worst-case `O(log n)`** for every core operation."
  },
  "practicalUses": {
    "realWorld": [
      "Real-time competitive gaming leaderboards (rank lookup & top-k paging)",
      "Latency monitoring engines computing live p50 / p95 / p99 percentiles",
      "Order-book analytics in electronic trading systems"
    ],
    "programming": [
      "Portable replacement for GNU PBDS `ordered_set` across Windows/macOS/Linux",
      "Dynamic rank/quantile statistics without coordinate compression"
    ],
    "competitive": [
      "Counting inversions or smaller elements after self in `O(n log n)`",
      "Dynamic range counting: `count in [L, R] = order_of_key(R+1) - order_of_key(L)`",
      "Sliding window median (`kthSmallest(k/2)`)"
    ],
    "interviews": [
      "Count of Smaller Numbers After Self / Reverse Pairs",
      "Sliding Window Median / Find Median from Data Stream",
      "Explaining why `std::set` cannot do `find_by_order` in `O(log n)`"
    ],
    "algorithms": [
      "Augmented Self-Balancing BST (AVL / Red-Black / Treap)",
      "Dynamic Order Statistics (`OS-SELECT` and `OS-RANK` from CLRS)",
      "Sweep-Line Intersection Counting"
    ],
    "problems": [
      "LeetCode 315 — Count of Smaller Numbers After Self",
      "LeetCode 480 — Sliding Window Median",
      "LeetCode 493 — Reverse Pairs",
      "LeetCode 327 — Count of Range Sum",
      "LeetCode 2102 — Sequentially Ordinal Rank Tracker"
    ]
  }
});
