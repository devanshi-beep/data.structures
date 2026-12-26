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
    "scratchCode": "#include <iostream>\n#include <cstdlib>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* newNode(int val) {\n    Node* temp = new Node;\n    temp->data = val;\n    temp->left = nullptr;\n    temp->right = nullptr;\n    return temp;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    return 1 + (lh > rh ? lh : rh);\n}\n\nbool isBalanced(Node* root) {\n    if (root == nullptr) return true;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    if (abs(lh - rh) > 1) return false;\n    return isBalanced(root->left) && isBalanced(root->right);\n}\n\nNode* buildBalanced(int arr[], int start, int end) {\n    if (start > end) return nullptr;\n    int mid = (start + end) / 2;\n    Node* root = newNode(arr[mid]);\n    root->left = buildBalanced(arr, start, mid - 1);\n    root->right = buildBalanced(arr, mid + 1, end);\n    return root;\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid storeInorder(Node* root, int arr[], int &idx) {\n    if (root == nullptr) return;\n    storeInorder(root->left, arr, idx);\n    arr[idx++] = root->data;\n    storeInorder(root->right, arr, idx);\n}\n\nNode* rebalance(Node* root) {\n    int arr[100];\n    int n = 0;\n    storeInorder(root, arr, n);\n    return buildBalanced(arr, 0, n - 1);\n}\n\nbool search(Node* root, int val) {\n    if (root == nullptr) return false;\n    if (root->data == val) return true;\n    if (val < root->data) return search(root->left, val);\n    return search(root->right, val);\n}\n\nNode* insertNode(Node* root, int val) {\n    if (root == nullptr) return newNode(val);\n    if (val < root->data) root->left = insertNode(root->left, val);\n    else if (val > root->data) root->right = insertNode(root->right, val);\n    return root;\n}\n\nNode* minNode(Node* root) {\n    while (root->left != nullptr) root = root->left;\n    return root;\n}\n\nNode* deleteNode(Node* root, int val) {\n    if (root == nullptr) return nullptr;\n    if (val < root->data) {\n        root->left = deleteNode(root->left, val);\n    } else if (val > root->data) {\n        root->right = deleteNode(root->right, val);\n    } else {\n        if (root->left == nullptr) {\n            Node* temp = root->right;\n            delete root;\n            return temp;\n        }\n        if (root->right == nullptr) {\n            Node* temp = root->left;\n            delete root;\n            return temp;\n        }\n        Node* temp = minNode(root->right);\n        root->data = temp->data;\n        root->right = deleteNode(root->right, temp->data);\n    }\n    return root;\n}\n\nvoid show(Node* root, string label) {\n    cout << label << \": \";\n    inorder(root);\n    cout << \"| height=\" << height(root)\n         << \" | balanced=\" << (isBalanced(root) ? \"Yes\" : \"No\") << endl;\n}\n\nint main() {\n    int arr[] = {10, 20, 30, 40, 50};\n    int n = 5;\n    Node* root = buildBalanced(arr, 0, n - 1);\n    show(root, \"1. Build\");\n\n    cout << \"2. Search 30: \" << (search(root, 30) ? \"Found\" : \"Not Found\") << endl;\n\n    root = insertNode(root, 60);\n    root = insertNode(root, 70);\n    show(root, \"3. After insert 60,70\");\n\n    root = rebalance(root);\n    show(root, \"4. After rebalance\");\n\n    // Update 30 -> 35\n    root = deleteNode(root, 30);\n    root = insertNode(root, 35);\n    root = rebalance(root);\n    show(root, \"5. Update 30->35\");\n\n    // Delete 20\n    root = deleteNode(root, 20);\n    root = rebalance(root);\n    show(root, \"6. Delete 20\");\n    return 0;\n}\n",
    "scratchOutput": "1. Build: 10 20 30 40 50 | height=3 | balanced=Yes\n2. Search 30: Found\n3. After insert 60,70: 10 20 30 40 50 60 70 | height=5 | balanced=No\n4. After rebalance: 10 20 30 40 50 60 70 | height=3 | balanced=Yes\n5. Update 30->35: 10 20 35 40 50 60 70 | height=3 | balanced=Yes\n6. Delete 20: 10 35 40 50 60 70 | height=3 | balanced=Yes\n",
    "codeSections": [
      {
        "title": "Node & Balance Check",
        "explanation": "`height()` computes subtree height recursively, and `isBalanced()` checks that `abs(lh - rh) <= 1` at every node."
      },
      {
        "title": "buildBalanced()",
        "explanation": "Picks the middle element of a sorted array as root and builds left and right subtrees recursively so height stays minimal."
      },
      {
        "title": "rebalance()",
        "explanation": "Collects values in sorted order via `storeInorder()` into an array, then calls `buildBalanced()` to restore balance."
      },
      {
        "title": "Simple BST CRUD",
        "explanation": "`search()`, `insertNode()`, and `deleteNode()` handle lookup, insertion, and deletion (using inorder successor for two-child nodes)."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> (Red-Black Tree)",
    "stlNote": "C++17 does not expose raw AVL rotations, but `std::set` and `std::map` are required by the standard to guarantee `O(log n)` lookup, insertion, and deletion—implemented in all major standard libraries as self-balancing Red-Black Trees.",
    "stlCode": "#include <iostream>\n#include <set>\nusing namespace std;\n\nvoid printSet(string label, set<int> s) {\n    cout << label << \": \";\n    for (int x : s) cout << x << \" \";\n    cout << \"(size=\" << s.size() << \")\" << endl;\n}\n\nint main() {\n    set<int> s;\n    int arr[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++) {\n        s.insert(arr[i]);\n    }\n    printSet(\"1. Build\", s);\n\n    cout << \"2. Search 30: \" << (s.count(30) ? \"Found\" : \"Not Found\") << endl;\n    cout << \"   Lower bound of 25: \" << *s.lower_bound(25) << endl;\n\n    // Update 30 -> 35 (erase old key, insert new key)\n    s.erase(30);\n    s.insert(35);\n    printSet(\"3. Update 30->35\", s);\n\n    // Delete 20\n    s.erase(20);\n    printSet(\"4. Delete 20\", s);\n    return 0;\n}\n",
    "stlOutput": "1. Build: 10 20 30 40 50 (size=5)\n2. Search 30: Found\n   Lower bound of 25: 30\n3. Update 30->35: 10 20 35 40 50 (size=5)\n4. Delete 20: 10 35 40 50 (size=4)\n",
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
    ],
    "codeGuide": {
      "problem": "Build a height-balanced binary search tree from sorted values, verify its height and balance factor, and perform search, insert, update, delete, and rebalancing.",
      "approach": [
        "Store each node in a simple `struct Node` with `data`, `left`, and `right` pointers.",
        "Write `buildBalanced(arr, start, end)` to recursively place the middle element at the root.",
        "Write `height()` and `isBalanced()` to confirm every node has `|lh - rh| <= 1`.",
        "Perform BST `search()`, `insertNode()`, and `deleteNode()`, and call `rebalance()` (inorder array + `buildBalanced`) after changes to keep the tree balanced."
      ],
      "explanation": [
        {
          "line": "int mid = (start + end) / 2;",
          "note": "Choosing the midpoint splits nodes evenly between left and right subtrees."
        },
        {
          "line": "if (abs(lh - rh) > 1) return false;",
          "note": "A tree is height-balanced only when left and right subtree heights differ by at most 1 at every node."
        },
        {
          "line": "arr[idx++] = root->data;",
          "note": "Inorder traversal of a BST outputs all keys in sorted order, ready for rebuilding."
        },
        {
          "line": "Node* temp = minNode(root->right);",
          "note": "When deleting a node with two children, replace it with the smallest value in its right subtree."
        },
        {
          "line": "root = rebalance(root);",
          "note": "Rebuilds the BST from its sorted inorder array so height drops back to `O(log n)`."
        }
      ],
      "dryRun": [
        {
          "step": "Build {10,20,30,40,50}",
          "detail": "Mid is `30` (root); left gets `10,20`, right gets `40,50`. Height = `3`, balanced = `Yes`."
        },
        {
          "step": "Search 30",
          "detail": "Matches root immediately -> `Found`."
        },
        {
          "step": "Insert 60, 70",
          "detail": "Both attach down the right side (`40->50->60->70`). Height becomes `5`, balanced = `No`."
        },
        {
          "step": "Rebalance",
          "detail": "Inorder array `{10,20,30,40,50,60,70}` rebuilds with root `40`. Height = `3`, balanced = `Yes`."
        },
        {
          "step": "Update 30->35",
          "detail": "Deletes `30`, inserts `35`, rebalances -> `{10,20,35,40,50,60,70}`, height = `3`."
        },
        {
          "step": "Delete 20",
          "detail": "Deletes `20` and rebalances -> `{10,35,40,50,60,70}`, height = `3`, balanced = `Yes`."
        }
      ],
      "timeComplexity": "`buildBalanced` and `rebalance` take **O(n)** time. On a balanced tree, `search`, `insertNode`, and `deleteNode` take **O(log n)** time. `height` and `isBalanced` check all nodes in **O(n)** (or **O(n^2)** in worst case for naive recursive `isBalanced`)."
    },
    "stlGuide": {
      "problem": "Use C++ STL's self-balancing Red-Black Tree (`std::set<int>`) to keep keys sorted and perform search, lower bound, update, and delete in `O(log n)` time.",
      "approach": [
        "Declare `set<int> s;` which internally maintains a balanced binary search tree.",
        "Insert elements with `s.insert(x)` and check presence with `s.count(30)`.",
        "Find the first element `>= 25` using `s.lower_bound(25)`.",
        "Update a key by calling `erase()` on the old value and `insert()` on the new value."
      ],
      "explanation": [
        {
          "line": "set<int> s;",
          "note": "C++ guarantees `std::set` stays balanced automatically (implemented as a Red-Black Tree)."
        },
        {
          "line": "for (int x : s) cout << x << \" \";",
          "note": "Iterating a `set` always visits keys in sorted ascending order."
        },
        {
          "line": "s.lower_bound(25)",
          "note": "Returns an iterator to the smallest key `>= 25`, which is `30`."
        },
        {
          "line": "s.erase(30); s.insert(35);",
          "note": "Keys in a `set` cannot be edited directly because changing them could break tree order."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10..50",
          "detail": "`s = {10, 20, 30, 40, 50}`, size = `5`."
        },
        {
          "step": "Search & Lower Bound",
          "detail": "`count(30)` -> `Found`, `lower_bound(25)` -> `30`."
        },
        {
          "step": "Update 30->35",
          "detail": "Erases `30`, inserts `35` -> `{10, 20, 35, 40, 50}`."
        },
        {
          "step": "Delete 20",
          "detail": "Erases `20` -> `{10, 35, 40, 50}`, size = `4`."
        }
      ],
      "timeComplexity": "`insert`, `erase`, `count`, and `lower_bound` all run in **O(log n)** time. Printing all elements takes **O(n)** time."
    }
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
