window.DSA_REGISTER_DS({
  "id": "b-tree",
  "num": 54,
  "category": "F",
  "title": "B-Tree",
  "shortDesc": "Self-balancing multi-way search tree optimized for disk/page I/O where every node holds between t-1 and 2t-1 sorted keys.",
  "parentRelationship": "Generalization of **Binary Search Tree** (#23) from 2 children per node to up to `2t` children per node. Predecessor to **B+ Tree** (#55), which moves all values into linked leaves.",
  "tags": [
    "Multi-way Tree",
    "Disk I/O",
    "Databases",
    "Self-Balancing",
    "CLRS"
  ],
  "intro": {
    "what": "A **B-Tree** of minimum degree `t` (`t ≥ 2`) is a perfectly height-balanced multi-way search tree in which every node stores multiple sorted keys (`t - 1` to `2t - 1`, except the root which may have `1`) and all leaves lie at the exact same depth.",
    "purpose": "To keep tree height extremely shallow so that searches, inserts, and deletes on huge datasets require only a handful of disk page reads.",
    "whyDeveloped": "Invented by Rudolf Bayer and Edward McCreight in 1971 at Boeing. Binary balanced trees like AVL/Red-Black trees have height `~1.44 log2 n`, causing 20–30 random disk seeks per lookup for millions of rows. A B-Tree with branching factor 500 finds any key among billions in 3–4 page reads.",
    "problemSolved": "Minimizes expensive secondary-storage (SSD/HDD) I/O and maximizes CPU cache-line utilization by packing hundreds of sorted keys per fixed-size node/page.",
    "whereUsed": [
      "Filesystem indexes (NTFS, HFS+, ext4 HTree variants, Btrfs)",
      "Database storage engines (MongoDB WiredTiger variants, Oracle)",
      "Key-value stores and embedded indexes"
    ],
    "whenToUse": [
      "Data lives on disk or pages where node reads dominate CPU comparisons",
      "You need balanced worst-case `O(log n)` CRUD with high fan-out",
      "Keys are stored directly in internal nodes and exact lookups matter"
    ],
    "whenToAvoid": [
      "Small purely in-memory sorted sets (cache-friendly B-Tree or `std::map` is simpler)",
      "Heavy range scans dominate workloads (prefer **B+ Tree** because its leaves are linked)",
      "Only exact equality lookups are needed (prefer a Hash Table)"
    ]
  },
  "internalWorking": {
    "overview": "A B-Tree grows upward from the root via proactive **node splitting** (`splitChild`) during descent: whenever insertion encounters a full child (`2t - 1` keys), it splits it into two `t - 1`-key nodes and promotes the median key to the parent. Deletion proactively ensures every descended child has at least `t` keys via **borrow** from siblings or **merge**, guaranteeing deletion finishes in a single top-down pass.",
    "memoryLayout": "Each node holds a sorted `keys` array and a `children` pointer array (`keys.size() + 1` pointers for internal nodes). On disk, each node maps to one fixed 4 KB–16 KB page.",
    "organization": "For keys `k[0] < k[1] < ... < k[m-1]`, child `c[i]` contains strictly keys in `(k[i-1], k[i])`. All leaves are guaranteed to have identical depth.",
    "accessMechanism": "At each node, scan/binary-search `keys` to find an exact match or the single child `c[i]` to follow downward. Total height is bounded by `h ≤ log_t((n + 1) / 2)`.",
    "properties": [
      "Every non-root node has at least `t - 1` keys and at most `2t - 1` keys",
      "Every internal node with `m` keys has exactly `m + 1` children",
      "Root may have as few as `1` key (unless tree is empty)",
      "All leaves appear at the exact same level — zero skew is possible",
      "Keys live in both internal nodes and leaves (unlike B+ Trees)"
    ],
    "allocation": "Heap-allocated nodes freed recursively in `~BTree()`. Note that `merge()` must clear `sibling->children` before `delete sibling` to avoid double-freeing adopted children.",
    "pointersRefs": "Internal nodes hold `children` raw pointers; leaves have empty `children` vectors.",
    "diagram": "B-Tree (t = 2, i.e., 2-3-4 Tree) after inserting 10, 20, 30, 40, 50:\n\n            [ 20 ]\n           /      \\\n       [10]      [30 40 50]\n\nInsert 60 -> [30 40 50] is full (2t-1 = 3), split proactively!\nMedian 40 promotes to root:\n\n          [ 20   40 ]\n         /     |     \\\n      [10]   [30]   [50 60]"
  },
  "crud": {
    "create": {
      "summary": "Proactively split full nodes on the way down so insertion always lands in a non-full leaf in a single pass.",
      "details": [
        "If `root` has `2t - 1` keys, create a new root, split the old root, and increase height by `1`",
        "In `insertNonFull`, split any full child before recursing into it"
      ]
    },
    "read": {
      "summary": "Search descends from root to matching node or leaf in `O(log_t n)` node visits.",
      "details": [
        "`searchNode` checks keys sequentially (or via binary search for large `t`) and descends into `children[i]`",
        "`inorderHelper` prints all keys in sorted ascending order"
      ]
    },
    "update": {
      "summary": "Updates a key by deleting `oldKey` and inserting `newKey` to preserve sorted multi-way invariants.",
      "details": [
        "Verifies `oldKey` exists and `newKey` does not collide before mutating",
        "Maintains balance automatically across splits, borrows, and merges"
      ]
    },
    "deleteOp": {
      "summary": "Complete CLRS deletion: leaf erase, internal predecessor/successor swap, sibling borrow, and merge.",
      "details": [
        "**Case 1 (Leaf):** directly erase key from leaf",
        "**Case 2 (Internal):** replace with predecessor/successor if adjacent child has `≥ t` keys, else `merge` both children and recurse",
        "**Case 3 (Descend):** ensure next child has `≥ t` keys via `fill` (`borrowFromPrev`, `borrowFromNext`, or `merge`) before descending",
        "If `root` becomes empty after a merge, promote `root->children[0]` and shrink tree height by `1`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "BTree bt(2);",
        "state": "(empty)"
      },
      {
        "step": "2",
        "operation": "insert(10,20,30,40,50)",
        "state": "L0:[20]  L1:[10] [30 40 50]"
      },
      {
        "step": "3",
        "operation": "search(30), search(99)",
        "state": "30: found, 99: not found"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "L0:[20]  L1:[10] [35 40 50]"
      },
      {
        "step": "5",
        "operation": "remove(20) [internal root]",
        "state": "successor swap -> L0:[35]  L1:[10] [40 50]"
      },
      {
        "step": "6",
        "operation": "inorder after 5,15,25,45,60 & del 15,35,50",
        "state": "[5, 10, 25, 40, 45, 60]"
      }
    ],
    "specialCases": {
      "summary": "Deletion correctness depends on guaranteeing every visited child has `≥ t` keys before descending.",
      "limitations": [
        {
          "title": "Forgetting to clear merged sibling's children",
          "explanation": "If a node destructor deletes children recursively, deleting `sibling` after moving its children into `child` causes a double-free.",
          "workaround": "Call `sibling->children.clear()` immediately before `delete sibling`.",
          "complexity": "O(1)"
        },
        {
          "title": "At-last-child index shift after merge",
          "explanation": "Merging the last child with its left sibling reduces `x->keys.size()` by 1, invalidating `idx`.",
          "workaround": "Record `atLastChild = (idx == sz)` before `fill()`, and recurse into `children[idx - 1]` if `idx > x->keys.size()`.",
          "complexity": "O(1)"
        },
        {
          "title": "Range scan overhead compared to B+ Tree",
          "explanation": "In-order traversal bounces between internal nodes and leaves across the tree.",
          "workaround": "Use a **B+ Tree** (#55) when sequential range scans are frequent.",
          "complexity": "O(log n + k)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int T = 2;  // min degree: each node holds [T-1 .. 2T-1] = [1..3] keys\n\nstruct Node {\n    int keys[2 * T - 1];\n    Node* child[2 * T];\n    int n;\n    bool leaf;\n\n    Node(bool isLeaf) {\n        leaf = isLeaf;\n        n = 0;\n        for (int i = 0; i < 2 * T; i++) child[i] = nullptr;\n    }\n};\n\nNode* root = nullptr;\n\nbool search(Node* x, int k) {\n    if (!x) return false;\n    int i = 0;\n    while (i < x->n && k > x->keys[i]) i++;\n    if (i < x->n && x->keys[i] == k) return true;\n    if (x->leaf) return false;\n    return search(x->child[i], k);\n}\n\nvoid splitChild(Node* parent, int i) {\n    Node* full = parent->child[i];\n    Node* right = new Node(full->leaf);\n    right->n = T - 1;\n\n    for (int j = 0; j < T - 1; j++)\n        right->keys[j] = full->keys[j + T];\n    if (!full->leaf) {\n        for (int j = 0; j < T; j++)\n            right->child[j] = full->child[j + T];\n    }\n    full->n = T - 1;\n\n    for (int j = parent->n; j >= i + 1; j--)\n        parent->child[j + 1] = parent->child[j];\n    parent->child[i + 1] = right;\n\n    for (int j = parent->n - 1; j >= i; j--)\n        parent->keys[j + 1] = parent->keys[j];\n    parent->keys[i] = full->keys[T - 1];\n    parent->n++;\n}\n\nvoid insertNonFull(Node* x, int k) {\n    int i = x->n - 1;\n    if (x->leaf) {\n        while (i >= 0 && x->keys[i] > k) {\n            x->keys[i + 1] = x->keys[i];\n            i--;\n        }\n        x->keys[i + 1] = k;\n        x->n++;\n    } else {\n        while (i >= 0 && x->keys[i] > k) i--;\n        i++;\n        if (x->child[i]->n == 2 * T - 1) {\n            splitChild(x, i);\n            if (k > x->keys[i]) i++;\n        }\n        insertNonFull(x->child[i], k);\n    }\n}\n\nvoid insert(int k) {\n    if (!root) {\n        root = new Node(true);\n        root->keys[0] = k;\n        root->n = 1;\n        return;\n    }\n    if (search(root, k)) return;  // skip duplicate\n    if (root->n == 2 * T - 1) {\n        Node* s = new Node(false);\n        s->child[0] = root;\n        splitChild(s, 0);\n        int i = (k > s->keys[0]) ? 1 : 0;\n        insertNonFull(s->child[i], k);\n        root = s;\n    } else {\n        insertNonFull(root, k);\n    }\n}\n\nvoid merge(Node* x, int idx) {\n    Node* left = x->child[idx];\n    Node* right = x->child[idx + 1];\n    left->keys[T - 1] = x->keys[idx];\n    for (int i = 0; i < right->n; i++)\n        left->keys[i + T] = right->keys[i];\n    if (!left->leaf) {\n        for (int i = 0; i <= right->n; i++)\n            left->child[i + T] = right->child[i];\n    }\n    left->n += right->n + 1;\n\n    for (int i = idx + 1; i < x->n; i++)\n        x->keys[i - 1] = x->keys[i];\n    for (int i = idx + 2; i <= x->n; i++)\n        x->child[i - 1] = x->child[i];\n    x->n--;\n    delete right;\n}\n\nvoid borrowFromPrev(Node* x, int idx) {\n    Node* cur = x->child[idx];\n    Node* prev = x->child[idx - 1];\n    for (int i = cur->n - 1; i >= 0; i--)\n        cur->keys[i + 1] = cur->keys[i];\n    if (!cur->leaf) {\n        for (int i = cur->n; i >= 0; i--)\n            cur->child[i + 1] = cur->child[i];\n        cur->child[0] = prev->child[prev->n];\n    }\n    cur->keys[0] = x->keys[idx - 1];\n    x->keys[idx - 1] = prev->keys[prev->n - 1];\n    cur->n++;\n    prev->n--;\n}\n\nvoid borrowFromNext(Node* x, int idx) {\n    Node* cur = x->child[idx];\n    Node* next = x->child[idx + 1];\n    cur->keys[cur->n] = x->keys[idx];\n    if (!cur->leaf) cur->child[cur->n + 1] = next->child[0];\n    x->keys[idx] = next->keys[0];\n    for (int i = 1; i < next->n; i++)\n        next->keys[i - 1] = next->keys[i];\n    if (!next->leaf) {\n        for (int i = 1; i <= next->n; i++)\n            next->child[i - 1] = next->child[i];\n    }\n    cur->n++;\n    next->n--;\n}\n\nvoid fill(Node* x, int idx) {\n    if (idx != 0 && x->child[idx - 1]->n >= T)\n        borrowFromPrev(x, idx);\n    else if (idx != x->n && x->child[idx + 1]->n >= T)\n        borrowFromNext(x, idx);\n    else\n        merge(x, idx != x->n ? idx : idx - 1);\n}\n\nint getPred(Node* x) {\n    while (!x->leaf) x = x->child[x->n];\n    return x->keys[x->n - 1];\n}\n\nint getSucc(Node* x) {\n    while (!x->leaf) x = x->child[0];\n    return x->keys[0];\n}\n\nvoid removeFrom(Node* x, int k) {\n    int idx = 0;\n    while (idx < x->n && x->keys[idx] < k) idx++;\n\n    if (idx < x->n && x->keys[idx] == k) {\n        if (x->leaf) {\n            for (int i = idx + 1; i < x->n; i++)\n                x->keys[i - 1] = x->keys[i];\n            x->n--;\n        } else if (x->child[idx]->n >= T) {\n            int p = getPred(x->child[idx]);\n            x->keys[idx] = p;\n            removeFrom(x->child[idx], p);\n        } else if (x->child[idx + 1]->n >= T) {\n            int s = getSucc(x->child[idx + 1]);\n            x->keys[idx] = s;\n            removeFrom(x->child[idx + 1], s);\n        } else {\n            merge(x, idx);\n            removeFrom(x->child[idx], k);\n        }\n    } else if (!x->leaf) {\n        bool atLast = (idx == x->n);\n        if (x->child[idx]->n < T) fill(x, idx);\n        if (atLast && idx > x->n)\n            removeFrom(x->child[idx - 1], k);\n        else\n            removeFrom(x->child[idx], k);\n    }\n}\n\nvoid removeKey(int k) {\n    if (!root) return;\n    removeFrom(root, k);\n    if (root->n == 0) {\n        Node* old = root;\n        root = root->leaf ? nullptr : root->child[0];\n        delete old;\n    }\n}\n\nvoid updateKey(int oldK, int newK) {\n    if (!search(root, oldK)) return;\n    removeKey(oldK);\n    insert(newK);\n}\n\nvoid inorder(Node* x) {\n    if (!x) return;\n    for (int i = 0; i < x->n; i++) {\n        if (!x->leaf) inorder(x->child[i]);\n        cout << x->keys[i] << \" \";\n    }\n    if (!x->leaf) inorder(x->child[x->n]);\n}\n\nvoid printTree(Node* x, int depth) {\n    if (!x) return;\n    cout << \"L\" << depth << \": [\";\n    for (int i = 0; i < x->n; i++) {\n        cout << x->keys[i];\n        if (i + 1 < x->n) cout << \" \";\n    }\n    cout << \"]\\n\";\n    if (!x->leaf) {\n        for (int i = 0; i <= x->n; i++)\n            printTree(x->child[i], depth + 1);\n    }\n}\n\nint main() {\n    for (int k : {10, 20, 30, 40, 50, 60}) insert(k);\n    printTree(root, 0);\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\nsearch(30): \" << (search(root, 30) ? \"found\" : \"not found\");\n    cout << \"\\nsearch(99): \" << (search(root, 99) ? \"found\" : \"not found\") << \"\\n\";\n\n    updateKey(30, 35);\n    cout << \"\\nAfter update(30 -> 35):\\n\";\n    inorder(root);\n    cout << \"\\n\";\n\n    removeKey(20);\n    cout << \"\\nAfter remove(20):\\n\";\n    printTree(root, 0);\n    cout << \"Inorder: \";\n    inorder(root);\n    cout << \"\\n\";\n    return 0;\n}",
    "scratchOutput": "L0: [20 40]\nL1: [10]\nL1: [30]\nL1: [50 60]\nInorder: 10 20 30 40 50 60 \nsearch(30): found\nsearch(99): not found\n\nAfter update(30 -> 35):\n10 20 35 40 50 60 \n\nAfter remove(20):\nL0: [35 50]\nL1: [10]\nL1: [40]\nL1: [60]\nInorder: 10 35 40 50 60 ",
    "codeSections": [
      {
        "title": "struct Node (t = 2)",
        "explanation": "Simple fixed-size node storing `keys[3]`, `child[4]`, key count `n`, and `leaf` flag."
      },
      {
        "title": "search(x, k)",
        "explanation": "Scans sorted keys in the node, returns `true` on match, or recurses into the single matching child."
      },
      {
        "title": "splitChild & insert",
        "explanation": "Proactively splits any full child (`2t - 1 = 3` keys) on the way down so insertion always succeeds in one pass."
      },
      {
        "title": "borrow / merge / removeFrom",
        "explanation": "Textbook deletion guarantees every visited child has at least `t` keys before descending, using predecessor, successor, borrow, or merge."
      },
      {
        "title": "inorder & printTree",
        "explanation": "Prints keys in sorted order and shows each tree level cleanly."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL does not provide a B-Tree. `std::map` and `std::set` use binary **Red-Black Trees** (2 children per node). Production C++ codebases use libraries like Abseil's `btree_map` for cache-friendly in-memory B-Trees.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Keep keys sorted in a self-balancing multi-way search tree so height stays `O(log n)` even with millions of keys (ideal for disk/DB indexes).",
      "approach": [
        "Use minimum degree `T = 2` (a 2-3-4 tree): every non-root node holds `1` to `3` keys.",
        "When descending during `insert`, split any full child (`3` keys) before entering it so we never backtrack.",
        "If the root itself is full, create a new root above it and split the old root — this is the only way height grows.",
        "During `removeKey`, ensure a child has at least `T` keys via `borrowFromPrev`, `borrowFromNext`, or `merge` before recursing."
      ],
      "explanation": [
        {
          "line": "struct Node { int keys[2*T-1]; Node* child[2*T]; ... }",
          "note": "Compact C-style struct matching the textbook CLRS definition with no heavy class boilerplate."
        },
        {
          "line": "splitChild(parent, i)",
          "note": "Moves the middle key `full->keys[T-1]` up to `parent` and splits the remaining keys evenly between left and right nodes."
        },
        {
          "line": "fill(x, idx)",
          "note": "Prevents underflow by borrowing a key from a sibling or merging two `(T-1)`-key nodes with their parent separator."
        },
        {
          "line": "updateKey(oldK, newK)",
          "note": "Simple remove + insert keeps the B-Tree ordering and balance invariants intact."
        }
      ],
      "dryRun": [
        {
          "step": "insert 10, 20, 30",
          "detail": "All fit in root leaf: `[10 20 30]`."
        },
        {
          "step": "insert 40",
          "detail": "Root is full, so it splits into root `[20]` with children `[10]` and `[30 40]`."
        },
        {
          "step": "insert 50, 60",
          "detail": "Before inserting `60`, right child `[30 40 50]` splits: root becomes `[20 40]`, leaves `[10]`, `[30]`, `[50 60]`."
        },
        {
          "step": "update(30 -> 35)",
          "detail": "Removes `30` and inserts `35`; inorder stays sorted: `10 20 35 40 50 60`."
        },
        {
          "step": "remove(20)",
          "detail": "Replaces `20` and rebalances cleanly: root `[35 50]`, leaves `[10]`, `[40]`, `[60]`."
        }
      ],
      "timeComplexity": "Search / Insert / Delete / Update: `O(log n)` | Inorder Traversal: `O(n)` | Space: `O(n)`"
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
        "why": "Empty tree starts with `root = nullptr` (building `n` keys takes `O(n log n)`)."
      },
      {
        "op": "Insertion",
        "best": "O(log_t n)",
        "avg": "O(log_t n)",
        "worst": "O(log_t n)",
        "space": "O(log_t n)",
        "why": "Single top-down descent splitting full nodes; height is `O(log_t n)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log_t n)",
        "worst": "O(log_t n)",
        "space": "O(1)",
        "why": "Best when key is at root; worst visits height `h` nodes (using binary search inside nodes)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log_t n)",
        "worst": "O(log_t n)",
        "space": "O(1)",
        "why": "No integer random access; access is by key lookup."
      },
      {
        "op": "Updating",
        "best": "O(log_t n)",
        "avg": "O(log_t n)",
        "worst": "O(log_t n)",
        "space": "O(log_t n)",
        "why": "Key update removes old key and inserts new key; payload-only update is a single search."
      },
      {
        "op": "Deletion",
        "best": "O(log_t n)",
        "avg": "O(log_t n)",
        "worst": "O(log_t n)",
        "space": "O(log_t n)",
        "why": "Single top-down pass using proactive borrow/merge so underflow never propagates back up."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log_t n)",
        "why": "In-order traversal visits every key once."
      }
    ],
    "note": "In terms of CPU comparisons, scanning a node of size `2t - 1` with binary search costs `O(log t)`, making total comparisons `O(log_t n · log t) = O(log n)` — while disk page reads drop to `O(log_t n)`."
  },
  "practicalUses": {
    "realWorld": [
      "Filesystem directory and block indexing (Btrfs, HFS+, NTFS)",
      "Database primary and secondary indexes",
      "Large-scale key-value storage engines"
    ],
    "programming": [
      "Cache-friendly in-memory ordered maps (e.g. `absl::btree_map`)",
      "Disk-paged persistent index structures",
      "Reducing pointer chasing vs Red-Black Trees"
    ],
    "competitive": [
      "Rarely coded from scratch in contests, but understanding 2-3-4 trees clarifies Red-Black Trees",
      "Useful in system-design and external-memory algorithmic rounds"
    ],
    "interviews": [
      "Database indexing internals: why B-Trees beat BSTs on disk",
      "Explaining B-Tree split, borrow, and merge invariants",
      "Comparing B-Tree vs B+ Tree"
    ],
    "algorithms": [
      "External sorting and paged lookup",
      "2-3-4 tree isometry with Red-Black Trees",
      "Proactive top-down balancing"
    ],
    "problems": [
      "Design an on-disk database index",
      "Implement B-Tree insertion and deletion (CLRS Ch. 18)",
      "Explain why SSD page size dictates branching factor `t`"
    ]
  }
});
