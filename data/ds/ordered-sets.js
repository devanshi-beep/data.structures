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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, subtreeSize;\n    Node *left, *right;\n};\n\nint getSize(Node* root) {\n    return root == NULL ? 0 : root->subtreeSize;\n}\n\nvoid updateSize(Node* root) {\n    if (root != NULL)\n        root->subtreeSize = 1 + getSize(root->left) + getSize(root->right);\n}\n\nNode* insertNode(Node* root, int key) {\n    if (root == NULL) {\n        Node* node = new Node{key, 1, NULL, NULL};\n        return node;\n    }\n    if (key < root->key) root->left = insertNode(root->left, key);\n    else if (key > root->key) root->right = insertNode(root->right, key);\n    updateSize(root);\n    return root;\n}\n\nNode* findMin(Node* root) {\n    while (root->left != NULL) root = root->left;\n    return root;\n}\n\nNode* deleteNode(Node* root, int key) {\n    if (root == NULL) return NULL;\n    if (key < root->key) root->left = deleteNode(root->left, key);\n    else if (key > root->key) root->right = deleteNode(root->right, key);\n    else {\n        if (root->left == NULL) {\n            Node* temp = root->right;\n            delete root;\n            return temp;\n        }\n        if (root->right == NULL) {\n            Node* temp = root->left;\n            delete root;\n            return temp;\n        }\n        Node* succ = findMin(root->right);\n        root->key = succ->key;\n        root->right = deleteNode(root->right, succ->key);\n    }\n    updateSize(root);\n    return root;\n}\n\nint kthSmallest(Node* root, int k) {\n    if (root == NULL) return -1;\n    int leftSize = getSize(root->left);\n    if (k < leftSize) return kthSmallest(root->left, k);\n    if (k == leftSize) return root->key;\n    return kthSmallest(root->right, k - leftSize - 1);\n}\n\nint countLess(Node* root, int x) {\n    if (root == NULL) return 0;\n    if (x <= root->key) return countLess(root->left, x);\n    return 1 + getSize(root->left) + countLess(root->right, x);\n}\n\nvoid inorder(Node* root) {\n    if (root == NULL) return;\n    inorder(root->left);\n    cout << root->key << \" \";\n    inorder(root->right);\n}\n\nint main() {\n    Node* root = NULL;\n    int vals[] = {30, 10, 50, 20, 40};\n    for (int i = 0; i < 5; i++) root = insertNode(root, vals[i]);\n\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\nkthSmallest(1): \" << kthSmallest(root, 1) << endl;\n    cout << \"countLess(35): \" << countLess(root, 35) << endl;\n\n    root = deleteNode(root, 20);\n    cout << \"After deleting 20, Inorder: \";\n    inorder(root);\n    cout << \"\\nkthSmallest(1): \" << kthSmallest(root, 1) << endl;\n    cout << \"countLess(40): \" << countLess(root, 40) << endl;\n    return 0;\n}",
    "scratchOutput": "Inorder: 10 20 30 40 50 \nkthSmallest(1): 20\ncountLess(35): 3\nAfter deleting 20, Inorder: 10 30 40 50 \nkthSmallest(1): 30\ncountLess(40): 2",
    "codeSections": [
      {
        "title": "Node & updateSize(root)",
        "explanation": "Stores `subtreeSize` at each BST node and refreshes it bottom-up after every insert or delete."
      },
      {
        "title": "insertNode / deleteNode",
        "explanation": "Standard unique-key BST insertion and 3-case deletion with `updateSize` on the recursion unwind."
      },
      {
        "title": "kthSmallest(root, k)",
        "explanation": "Compares `k` with `leftSize` to go left, return current key, or go right with `k - leftSize - 1`."
      },
      {
        "title": "countLess(root, x)",
        "explanation": "Counts keys strictly smaller than `x` by adding `1 + leftSize` whenever `x > root->key`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> (vs GNU PBDS)",
    "stlNote": "Standard C++17 `std::set<int>` supports `O(log n)` insert/find/erase/lower_bound, **but lacks subtree sizes**: `std::advance` and `std::distance` degrade to **`O(n)`**! (GCC's non-standard `<ext/pb_ds/assoc_container.hpp>` `tree<..., tree_order_statistics_node_update>` provides `O(log n)` order statistics, but is NOT portable ISO C++17.)",
    "stlCode": "#include <iostream>\n#include <iterator>\n#include <set>\nusing namespace std;\n\nint main() {\n    set<int> s;\n    int vals[] = {30, 10, 50, 20, 40};\n    for (int i = 0; i < 5; i++) s.insert(vals[i]);\n\n    // Update 30 -> 35, delete 20\n    s.erase(30);\n    s.insert(35);\n    s.erase(20);\n\n    cout << \"std::set: \";\n    for (set<int>::iterator it = s.begin(); it != s.end(); it++) {\n        cout << *it << \" \";\n    }\n    cout << endl;\n\n    // k-th smallest (k=1) takes O(n) on std::set\n    set<int>::iterator it = s.begin();\n    advance(it, 1);\n    cout << \"kthSmallest(1): \" << *it << endl;\n\n    // countLess(50) takes O(n) via distance on std::set\n    cout << \"countLess(50): \" << distance(s.begin(), s.lower_bound(50)) << endl;\n    return 0;\n}",
    "stlOutput": "std::set: 10 35 40 50 \nkthSmallest(1): 35\ncountLess(50): 3",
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
    ],
    "codeGuide": {
      "problem": "Support an ordered set of unique integers with fast `kthSmallest(k)` (0-indexed) and `countLess(x)` order-statistic queries.",
      "approach": [
        "Augment each BST `Node` with `subtreeSize` = total nodes in its subtree.",
        "Update `subtreeSize = 1 + getSize(left) + getSize(right)` after every insert or delete.",
        "In `kthSmallest(root, k)`, branch left if `k < leftSize`, return `root->key` if `k == leftSize`, else search right for `k - leftSize - 1`.",
        "In `countLess(root, x)`, skip the right subtree if `x <= root->key`; otherwise add `1 + leftSize` and recurse right."
      ],
      "explanation": [
        {
          "line": "root->subtreeSize = 1 + getSize(root->left) + getSize(root->right);",
          "note": "Keeps node counts exact in O(1) per ancestor."
        },
        {
          "line": "if (k == leftSize) return root->key;",
          "note": "There are exactly `leftSize` smaller elements before `root->key`."
        },
        {
          "line": "return kthSmallest(root->right, k - leftSize - 1);",
          "note": "Discards the left subtree plus root from the rank count."
        },
        {
          "line": "return 1 + getSize(root->left) + countLess(root->right, x);",
          "note": "All left nodes and `root` itself are strictly less than `x`."
        }
      ],
      "dryRun": [
        {
          "step": "Insert {30, 10, 50, 20, 40}",
          "detail": "Root 30 (sz=5); left 10 (sz=2, right=20); right 50 (sz=2, left=40)."
        },
        {
          "step": "kthSmallest(1)",
          "detail": "At 30, leftSize=2 > 1 -> go left to 10. At 10, leftSize=0 < 1 -> go right to 20 with k=0 -> returns 20."
        },
        {
          "step": "countLess(35)",
          "detail": "At 30, 35 > 30 -> add 1+2=3, go right to 50. At 50, 35 <= 50 -> go left to 40 -> returns 0. Total = 3."
        },
        {
          "step": "Delete 20",
          "detail": "Now {10, 30, 40, 50}; `kthSmallest(1)` becomes 30 and `countLess(40)` is 2."
        }
      ],
      "timeComplexity": "O(h) per operation (O(log n) when balanced, O(n) worst case for an unbalanced BST). Space: O(n)."
    },
    "stlGuide": {
      "problem": "Show how standard C++17 `std::set<int>` handles sorted unique keys and why order statistics take O(n).",
      "approach": [
        "Insert elements into `set<int> s` (automatically sorted and deduplicated).",
        "Update a key by erasing the old value and inserting the new value.",
        "Use `advance(s.begin(), k)` for the k-th element and `distance(s.begin(), s.lower_bound(x))` for `countLess(x)`."
      ],
      "explanation": [
        {
          "line": "s.erase(30); s.insert(35);",
          "note": "Keys in `std::set` are immutable, so updates use erase + insert."
        },
        {
          "line": "advance(it, 1);",
          "note": "Steps one iterator at a time — O(k) because `std::set` lacks subtree sizes."
        },
        {
          "line": "distance(s.begin(), s.lower_bound(50))",
          "note": "`lower_bound(50)` is O(log n), but `distance` walks linearly in O(n)."
        }
      ],
      "dryRun": [
        {
          "step": "Insert {30,10,50,20,40}",
          "detail": "Set stores {10, 20, 30, 40, 50}."
        },
        {
          "step": "Update 30->35, delete 20",
          "detail": "Set stores {10, 35, 40, 50}."
        },
        {
          "step": "Order queries",
          "detail": "advance(begin, 1) -> 35. distance(begin, lower_bound(50)) -> 3."
        }
      ],
      "timeComplexity": "Insert/erase/lower_bound: O(log n). `advance` and `distance`: O(n) on `std::set`."
    }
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
