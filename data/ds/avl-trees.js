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
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    int height;\n    Node* left;\n    Node* right;\n};\n\nint getHeight(Node* n) {\n    return n == nullptr ? 0 : n->height;\n}\n\nint getBalance(Node* n) {\n    return n == nullptr ? 0 : getHeight(n->left) - getHeight(n->right);\n}\n\nvoid updateHeight(Node* n) {\n    int lh = getHeight(n->left);\n    int rh = getHeight(n->right);\n    n->height = (lh > rh ? lh : rh) + 1;\n}\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->height = 1;\n    n->left = nullptr;\n    n->right = nullptr;\n    return n;\n}\n\nNode* rightRotate(Node* y) {\n    Node* x = y->left;\n    Node* T2 = x->right;\n\n    x->right = y;\n    y->left = T2;\n\n    updateHeight(y);\n    updateHeight(x);\n    return x;\n}\n\nNode* leftRotate(Node* x) {\n    Node* y = x->right;\n    Node* T2 = y->left;\n\n    y->left = x;\n    x->right = T2;\n\n    updateHeight(x);\n    updateHeight(y);\n    return y;\n}\n\nNode* rebalance(Node* node) {\n    updateHeight(node);\n    int bf = getBalance(node);\n\n    // Left-heavy\n    if (bf > 1) {\n        if (getBalance(node->left) < 0)\n            node->left = leftRotate(node->left); // LR case\n        return rightRotate(node);                // LL case\n    }\n    // Right-heavy\n    if (bf < -1) {\n        if (getBalance(node->right) > 0)\n            node->right = rightRotate(node->right); // RL case\n        return leftRotate(node);                    // RR case\n    }\n    return node;\n}\n\nNode* insert(Node* root, int val) {\n    if (root == nullptr) return createNode(val);\n    if (val < root->data) root->left = insert(root->left, val);\n    else if (val > root->data) root->right = insert(root->right, val);\n    else return root;\n    return rebalance(root);\n}\n\nNode* findMin(Node* root) {\n    while (root->left != nullptr) root = root->left;\n    return root;\n}\n\nNode* deleteNode(Node* root, int key) {\n    if (root == nullptr) return nullptr;\n\n    if (key < root->data) {\n        root->left = deleteNode(root->left, key);\n    } else if (key > root->data) {\n        root->right = deleteNode(root->right, key);\n    } else {\n        if (root->left == nullptr || root->right == nullptr) {\n            Node* temp = root->left != nullptr ? root->left : root->right;\n            delete root;\n            return temp;\n        }\n        Node* succ = findMin(root->right);\n        root->data = succ->data;\n        root->right = deleteNode(root->right, succ->data);\n    }\n    return rebalance(root);\n}\n\nbool search(Node* root, int key) {\n    if (root == nullptr) return false;\n    if (root->data == key) return true;\n    return key < root->data ? search(root->left, key) : search(root->right, key);\n}\n\nNode* update(Node* root, int oldVal, int newVal) {\n    if (!search(root, oldVal) || search(root, newVal)) return root;\n    root = deleteNode(root, oldVal);\n    return insert(root, newVal);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid levelOrder(Node* root) {\n    if (root == nullptr) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \":\" << getBalance(curr) << \" \";\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n}\n\nint main() {\n    Node* root = nullptr;\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++) root = insert(root, vals[i]);\n\n    cout << \"After sorted inserts (RR): \"; inorder(root); cout << \"\\n\";\n    cout << \"Level-order (val:bf)     : \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Height = \" << getHeight(root) << \"\\n\";\n\n    cout << \"Search 40: \" << (search(root, 40) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    root = update(root, 30, 35);\n    cout << \"After update 30 -> 35    : \"; inorder(root); cout << \"\\n\";\n\n    root = deleteNode(root, 20);\n    cout << \"After delete 20 (val:bf) : \"; levelOrder(root); cout << \"\\n\";\n\n    // LR test: 30, 10, 20\n    Node* t = nullptr;\n    t = insert(t, 30); t = insert(t, 10); t = insert(t, 20);\n    cout << \"LR test (30,10,20)       : \"; levelOrder(t); cout << \"\\n\";\n\n    // RL test: +50, +40\n    t = insert(t, 50); t = insert(t, 40);\n    cout << \"RL test (+50,+40)        : \"; levelOrder(t); cout << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "After sorted inserts (RR): 10 20 30 40 50 \nLevel-order (val:bf)     : 20:-1 10:0 40:0 30:0 50:0 \nHeight = 3\nSearch 40: Found\nAfter update 30 -> 35    : 10 20 35 40 50 \nAfter delete 20 (val:bf) : 35:-1 10:0 40:-1 50:0 \nLR test (30,10,20)       : 20:0 10:0 30:0 \nRL test (+50,+40)        : 20:-1 10:0 40:0 30:0 50:0 ",
    "codeSections": [
      {
        "title": "Height & Balance Factor",
        "explanation": "Tracks `height` on each node (`nullptr` = 0, leaf = 1) and computes `bf = height(left) - height(right)`."
      },
      {
        "title": "Single Rotations",
        "explanation": "`rightRotate` and `leftRotate` rearrange three pointers and refresh the lower child's height before the new parent's height."
      },
      {
        "title": "Unified `rebalance()` (LL, RR, LR, RL)",
        "explanation": "Handles all four AVL imbalance cases in one short function called by both `insert()` and `deleteNode()`."
      },
      {
        "title": "Insert, Delete, Search & Update",
        "explanation": "Standard BST recursion followed by `rebalance()` on the way back up guarantees `|bf| <= 1` at every node."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (STL uses Red-Black Trees)",
    "stlNote": "The C++17 STL does not provide an AVL tree. Ordered containers (`std::set`, `std::map`, `std::multiset`, `std::multimap`) use **Red-Black Trees** because they cap rotations to `O(1)` per insert/delete while still guaranteeing `O(log n)` operations. Implement AVL from scratch when you specifically need the tighter `1.44 log n` height bound.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a self-balancing AVL Tree that keeps node heights balanced using LL, RR, LR, and RL rotations after every insert and delete.",
      "approach": [
        "Store `height` inside each `Node` so the balance factor `bf = height(left) - height(right)` can be computed in O(1).",
        "Write two primitive rotations (`rightRotate`, `leftRotate`) and combine them in a single `rebalance()` helper.",
        "Call `rebalance()` while unwinding recursion in both `insert()` and `deleteNode()`."
      ],
      "explanation": [
        {
          "line": "int getBalance(Node* n) { return n == nullptr ? 0 : getHeight(n->left) - getHeight(n->right); }",
          "note": "A valid AVL node always has balance factor -1, 0, or +1."
        },
        {
          "line": "updateHeight(y); updateHeight(x);",
          "note": "Always update the lower node (`y`) first because the new root (`x`) depends on it."
        },
        {
          "line": "if (bf > 1) { if (getBalance(node->left) < 0) node->left = leftRotate(node->left); return rightRotate(node); }",
          "note": "If the left child leans right, do LR (left then right); otherwise do LL (single right rotation)."
        },
        {
          "line": "if (bf < -1) { if (getBalance(node->right) > 0) node->right = rightRotate(node->right); return leftRotate(node); }",
          "note": "Mirror logic for right-heavy trees: RL (right then left) or RR (single left rotation)."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30",
          "detail": "Balance at 10 becomes -2 (RR). `leftRotate(10)` promotes 20 as root with children 10 and 30."
        },
        {
          "step": "Insert 40, 50",
          "detail": "Balance at 30 becomes -2 (RR). `leftRotate(30)` promotes 40, leaving height 3 instead of 5."
        },
        {
          "step": "deleteNode(20)",
          "detail": "Replaces root 20 with inorder successor 35, deletes 35, and rebalances so every node keeps |bf| <= 1."
        },
        {
          "step": "LR (30,10,20) & RL (+50,+40)",
          "detail": "LR rotates left on 10 then right on 30 -> root 20. RL rotates right on 50 then left on 30 -> 40 with 30 and 50."
        }
      ],
      "timeComplexity": "Insert / Search / Update / Delete: O(log n) worst-case | Space: O(n)."
    }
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
