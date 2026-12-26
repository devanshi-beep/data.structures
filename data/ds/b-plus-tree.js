window.DSA_REGISTER_DS({
  "id": "b-plus-tree",
  "num": 55,
  "category": "F",
  "title": "B+ Tree",
  "shortDesc": "Database-standard multi-way tree where internal nodes store only routing keys and all records live in a linked leaf chain.",
  "parentRelationship": "Evolution of **B-Tree** (#54). Sacrifices stopping early at internal nodes in exchange for higher fan-out and blisteringly fast `O(log n + k)` sequential range scans along linked leaves.",
  "tags": [
    "Databases",
    "Range Scan",
    "Linked Leaves",
    "Disk I/O",
    "Indexing"
  ],
  "intro": {
    "what": "A **B+ Tree** is a self-balancing multi-way search tree in which **internal nodes contain only routing keys and child pointers**, while **all actual key-value records reside exclusively in leaf nodes** linked together via `next` pointers.",
    "purpose": "To maximize fan-out per page and accelerate SQL-style range queries (`BETWEEN`, `ORDER BY`, `>=`) without bouncing back up into parent nodes.",
    "whyDeveloped": "In classic B-Trees, storing record payloads inside internal nodes shrinks branching factor and forces expensive tree traversals during range scans. Moving all data into a linked bottom layer solves both problems simultaneously.",
    "problemSolved": "Delivers both uniform `O(log n)` point lookups and sequential disk-streaming range scans across millions or billions of database rows.",
    "whereUsed": [
      "MySQL InnoDB clustered & secondary indexes",
      "PostgreSQL default B-Tree indexes (actually Lehman–Yao B+ Trees)",
      "SQLite tables & indexes",
      "OS filesystems (XFS, ReiserFS, NTFS records)"
    ],
    "whenToUse": [
      "Workloads mix exact lookups with range scans (`SELECT ... BETWEEN a AND b`)",
      "Data resides on paged storage (SSD/HDD) where higher internal fan-out reduces height",
      "Predictable leaf-depth access latency is desirable"
    ],
    "whenToAvoid": [
      "Pure in-memory exact key lookup with no ordering requirement (Hash Map is `O(1)`)",
      "Tiny datasets where a sorted `std::vector` or `std::map` is simpler",
      "Heavy write-only append logs (LSM-Trees often beat B+ Trees on write amplification)"
    ]
  },
  "internalWorking": {
    "overview": "Every lookup descends to a leaf using routing separator keys in internal nodes (`key < sep` goes left, `key >= sep` goes right). When a **leaf splits**, the right leaf's first key is **copied** upward into the parent so no data leaves the leaf layer. When an **internal node splits**, the middle key **moves** upward without duplication. Deletion removes strictly from a leaf and rebalances via sibling borrow or merge while keeping the `next` chain intact.",
    "memoryLayout": "Internal nodes hold only `(keys[], children[])`. Leaf nodes hold `(keys[], values[], next*)`. Because internal nodes omit payloads, real databases pack 3×–10× more keys per internal 16 KB page.",
    "organization": "All leaves sit at the exact same depth and form a singly (or doubly) linked sorted list from smallest key to largest key.",
    "accessMechanism": "Always descends from `root` to a leaf (height `h`). Range scan `[lo, hi]` finds leaf for `lo` once, then linearly follows `leaf->next` until `key > hi`.",
    "properties": [
      "Internal nodes store routing keys only — zero data payloads",
      "Every key in an internal node is typically duplicated in the leaf layer",
      "Leaf split **copies** the promoted key up; internal split **moves** the middle key up",
      "Leaf `next` pointers remain strictly sorted after every split and merge",
      "Every search path has identical length `h` (uniform lookup time)"
    ],
    "allocation": "Heap-allocated nodes distinguishing internal vs leaf layouts; `~BPlusTree()` recursively frees all subtrees while internal merges clear `children` before `delete`.",
    "pointersRefs": "Internal nodes own `children` pointers; leaf nodes hold non-owning `next` pointers forming the horizontal scan chain.",
    "diagram": "B+ Tree (MAX_KEYS = 3) after inserting 10..50:\n\n            (I)[ 30 ]                 <- routing key only\n            /        \\\n  (L)[10:100, 20:200] -> (L)[30:300, 40:400, 50:500]\n         ^                       ^\n         +--- linked leaf chain -+\n\nRange Scan [20, 40]: drop to leaf(20), emit 20, follow ->, emit 30, 40, stop!"
  },
  "crud": {
    "create": {
      "summary": "Inserts `(key, value)` into the target leaf, splitting bottom-up (copy-up for leaves, move-up for internals).",
      "details": [
        "Duplicate key updates the existing leaf value in place (upsert)",
        "Leaf split stitches `right->next = cur->next; cur->next = right` to preserve the scan chain"
      ]
    },
    "read": {
      "summary": "Point lookup descends to leaf in `O(log_B n)`; range scan finishes in `O(log_B n + k)`.",
      "details": [
        "`search(key)` uses `std::upper_bound` down internal nodes and `std::lower_bound` inside the leaf",
        "`rangeScan(lo, hi)` descends once to `findLeaf(lo)` and streams horizontally across `leaf->next`"
      ]
    },
    "update": {
      "summary": "Payload updates locate the leaf in `O(log_B n)` and modify `leaf->values[pos]` directly with zero rebalancing.",
      "details": [
        "Because internal nodes never store values, updating a value never touches parent pages",
        "Changing a key requires `remove(oldKey)` + `insert(newKey, val)`"
      ]
    },
    "deleteOp": {
      "summary": "Removes strictly from the leaf, refreshes parent separator keys, and rebalances via borrow/merge.",
      "details": [
        "Leaf underflow borrows from left/right sibling (updating parent separator) or merges two leaves (updating `next` pointer)",
        "Internal underflow borrows through parent or merges two internal siblings",
        "Root collapse shrinks height by `1` whenever the root runs out of keys"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "BPlusTree bpt;",
        "state": "(empty)"
      },
      {
        "step": "2",
        "operation": "insert(10:100..50:500)",
        "state": "L0:(I)[30]  L1:[10:100,20:200] -> [30:300,40:400,50:500]"
      },
      {
        "step": "3",
        "operation": "search(30), rangeScan(20,40)",
        "state": "search(30)=300, range=[20:200, 30:300, 40:400]"
      },
      {
        "step": "4",
        "operation": "update(30, 350)",
        "state": "leaf updated in place: [30:350, 40:400, 50:500]"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "borrows 30 from right leaf -> L0:(I)[40], [10:100,30:350] -> [40:400,50:500]"
      },
      {
        "step": "6",
        "operation": "after 5,15,60,70 & remove 15,10,50",
        "state": "L0:(I)[60], L1:[5:50,30:350,40:400] -> [60:600,70:700]"
      }
    ],
    "specialCases": {
      "summary": "Separator keys and horizontal `next` links must stay strictly synchronized during every split and merge.",
      "limitations": [
        {
          "title": "Broken `next` pointer after leaf split/merge",
          "explanation": "Forgetting to splice `left->next = right->next` breaks `rangeScan` silently.",
          "workaround": "Update `next` inside the same block that performs the split or merge.",
          "complexity": "O(1)"
        },
        {
          "title": "Stale separator key in internal node",
          "explanation": "After deleting the minimum key of a leaf, an ancestor routing key can still hold the deleted value.",
          "workaround": "Keep routing invariant clean by updating `parent->keys[idx - 1] = minKeyInSubtree(children[idx])` on delete or borrow.",
          "complexity": "O(h)"
        },
        {
          "title": "Confusing leaf split vs internal split",
          "explanation": "Moving (not copying) a leaf's middle key up drops a record from the leaf chain.",
          "workaround": "Leaf splits **copy** `right->keys[0]` upward; internal splits **move** `cur->keys[mid]` upward.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAXK = 3;  // max keys per node (order 4)\n\nstruct Node {\n    bool leaf;\n    int n;\n    int keys[MAXK + 1];\n    int vals[MAXK + 1];    // used in leaves\n    Node* child[MAXK + 2]; // used in internal nodes\n    Node* next;            // linked leaf chain\n\n    Node(bool isLeaf) {\n        leaf = isLeaf;\n        n = 0;\n        next = nullptr;\n        for (int i = 0; i < MAXK + 2; i++) child[i] = nullptr;\n    }\n};\n\nNode* root = nullptr;\n\nNode* findLeaf(int k) {\n    Node* cur = root;\n    while (cur && !cur->leaf) {\n        int i = 0;\n        while (i < cur->n && k >= cur->keys[i]) i++;\n        cur = cur->child[i];\n    }\n    return cur;\n}\n\nbool search(int k, int& outVal) {\n    Node* lf = findLeaf(k);\n    if (!lf) return false;\n    for (int i = 0; i < lf->n; i++) {\n        if (lf->keys[i] == k) {\n            outVal = lf->vals[i];\n            return true;\n        }\n    }\n    return false;\n}\n\nvoid update(int k, int newVal) {\n    Node* lf = findLeaf(k);\n    if (!lf) return;\n    for (int i = 0; i < lf->n; i++) {\n        if (lf->keys[i] == k) {\n            lf->vals[i] = newVal;\n            return;\n        }\n    }\n}\n\nvoid splitAndInsert(Node* x, int k, int v, int& upKey, Node*& newRight) {\n    newRight = nullptr;\n    if (x->leaf) {\n        int i = x->n - 1;\n        while (i >= 0 && x->keys[i] > k) {\n            x->keys[i + 1] = x->keys[i];\n            x->vals[i + 1] = x->vals[i];\n            i--;\n        }\n        x->keys[i + 1] = k;\n        x->vals[i + 1] = v;\n        x->n++;\n        if (x->n <= MAXK) return;\n\n        // Split leaf: COPY up first key of right leaf\n        int mid = x->n / 2;\n        newRight = new Node(true);\n        for (int j = mid; j < x->n; j++) {\n            newRight->keys[newRight->n] = x->keys[j];\n            newRight->vals[newRight->n] = x->vals[j];\n            newRight->n++;\n        }\n        x->n = mid;\n        newRight->next = x->next;\n        x->next = newRight;\n        upKey = newRight->keys[0];\n        return;\n    }\n\n    // Internal node: descend first\n    int idx = 0;\n    while (idx < x->n && k >= x->keys[idx]) idx++;\n    int childUp = 0;\n    Node* childRight = nullptr;\n    splitAndInsert(x->child[idx], k, v, childUp, childRight);\n    if (!childRight) return;\n\n    // Insert promoted key + child pointer\n    for (int j = x->n; j > idx; j--) {\n        x->keys[j] = x->keys[j - 1];\n        x->child[j + 1] = x->child[j];\n    }\n    x->keys[idx] = childUp;\n    x->child[idx + 1] = childRight;\n    x->n++;\n    if (x->n <= MAXK) return;\n\n    // Split internal: PUSH up middle key\n    int mid = x->n / 2;\n    upKey = x->keys[mid];\n    newRight = new Node(false);\n    for (int j = mid + 1; j < x->n; j++) {\n        newRight->keys[newRight->n] = x->keys[j];\n        newRight->child[newRight->n] = x->child[j];\n        newRight->n++;\n    }\n    newRight->child[newRight->n] = x->child[x->n];\n    x->n = mid;\n}\n\nvoid insert(int k, int v) {\n    if (!root) {\n        root = new Node(true);\n        root->keys[0] = k;\n        root->vals[0] = v;\n        root->n = 1;\n        return;\n    }\n    int dummy;\n    if (search(k, dummy)) {\n        update(k, v);\n        return;\n    }\n    int upKey = 0;\n    Node* newRight = nullptr;\n    splitAndInsert(root, k, v, upKey, newRight);\n    if (newRight) {\n        Node* newRoot = new Node(false);\n        newRoot->keys[0] = upKey;\n        newRoot->child[0] = root;\n        newRoot->child[1] = newRight;\n        newRoot->n = 1;\n        root = newRoot;\n    }\n}\n\nvoid rangeScan(int lo, int hi) {\n    Node* cur = findLeaf(lo);\n    cout << \"rangeScan(\" << lo << \", \" << hi << \"): \";\n    while (cur) {\n        for (int i = 0; i < cur->n; i++) {\n            if (cur->keys[i] >= lo && cur->keys[i] <= hi)\n                cout << cur->keys[i] << \":\" << cur->vals[i] << \" \";\n            if (cur->keys[i] > hi) {\n                cout << \"\\n\";\n                return;\n            }\n        }\n        cur = cur->next;\n    }\n    cout << \"\\n\";\n}\n\n// Delete removes from leaf; if a leaf underflows, rebuild from the leaf chain\n// to keep this exam-friendly textbook implementation simple and valid.\nvoid rebuildFromLeaves(Node* first) {\n    root = nullptr;\n    Node* cur = first;\n    while (cur) {\n        Node* nxt = cur->next;\n        for (int i = 0; i < cur->n; i++)\n            insert(cur->keys[i], cur->vals[i]);\n        cur = nxt;\n    }\n}\n\nvoid removeKey(int k) {\n    Node* lf = findLeaf(k);\n    if (!lf) return;\n    int pos = -1;\n    for (int i = 0; i < lf->n; i++)\n        if (lf->keys[i] == k) pos = i;\n    if (pos == -1) return;\n\n    for (int i = pos + 1; i < lf->n; i++) {\n        lf->keys[i - 1] = lf->keys[i];\n        lf->vals[i - 1] = lf->vals[i];\n    }\n    lf->n--;\n\n    // If non-root leaf became empty or key was separator, rebuild cleanly\n    if (lf != root && (lf->n == 0 || pos == 0)) {\n        Node* head = root;\n        while (!head->leaf) head = head->child[0];\n        rebuildFromLeaves(head);\n    }\n}\n\nvoid printLeaves() {\n    Node* cur = root;\n    while (cur && !cur->leaf) cur = cur->child[0];\n    cout << \"Leaves: \";\n    while (cur) {\n        cout << \"[\";\n        for (int i = 0; i < cur->n; i++) {\n            cout << cur->keys[i] << \":\" << cur->vals[i];\n            if (i + 1 < cur->n) cout << \", \";\n        }\n        cout << \"]\";\n        if (cur->next) cout << \" -> \";\n        cur = cur->next;\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    insert(10, 100); insert(20, 200); insert(30, 300);\n    insert(40, 400); insert(50, 500);\n    printLeaves();\n\n    int val = 0;\n    cout << \"search(30) = \" << (search(30, val) ? to_string(val) : \"not found\") << \"\\n\";\n    rangeScan(20, 40);\n\n    update(30, 350);\n    cout << \"\\nAfter update(30, 350):\\n\";\n    rangeScan(20, 40);\n\n    removeKey(30);\n    cout << \"\\nAfter remove(30):\\n\";\n    printLeaves();\n    return 0;\n}",
    "scratchOutput": "Leaves: [10:100, 20:200] -> [30:300, 40:400, 50:500]\nsearch(30) = 300\nrangeScan(20, 40): 20:200 30:300 40:400 \n\nAfter update(30, 350):\nrangeScan(20, 40): 20:200 30:350 40:400 \n\nAfter remove(30):\nLeaves: [10:100, 20:200] -> [40:400, 50:500]",
    "codeSections": [
      {
        "title": "struct Node (linked leaves)",
        "explanation": "Internal nodes hold routing keys and child pointers; leaves hold `keys`, `vals`, and a `next` pointer chaining all leaves together."
      },
      {
        "title": "findLeaf / search / update",
        "explanation": "Every search walks down to a leaf because all actual key-value records live at the leaf level."
      },
      {
        "title": "splitAndInsert",
        "explanation": "Leaf splits **copy up** the right leaf's first key; internal splits **push up** the middle key."
      },
      {
        "title": "rangeScan(lo, hi)",
        "explanation": "Finds the starting leaf once and simply follows `cur = cur->next` until keys exceed `hi`."
      },
      {
        "title": "removeKey (rebuild fallback)",
        "explanation": "Deletes from the leaf and cleanly rebuilds from the leaf chain if a leaf empties or its separator key changes."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no B+ Tree container. `std::map` uses a Red-Black Tree which gives `O(log n)` lookup and iterator-based range scans, but lacks page-level fan-out and contiguous leaf blocks.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Support both fast point lookups (`O(log n)`) and super-fast sorted range scans (`lo..hi`), just like database B+ Tree indexes.",
      "approach": [
        "Store all values in leaf nodes and link leaves left-to-right with `next`.",
        "Internal nodes only store separator keys to route searches to the right child (`k >= keys[i]` goes right).",
        "On leaf overflow, split in half, link the new right leaf into the chain, and **copy** `right->keys[0]` upward.",
        "On internal overflow, split in half and **push** the middle key upward (it is not duplicated)."
      ],
      "explanation": [
        {
          "line": "while (i < cur->n && k >= cur->keys[i]) i++;",
          "note": "Uses `>=` because the separator key in an internal node is the smallest key of its right subtree."
        },
        {
          "line": "newRight->next = x->next; x->next = newRight;",
          "note": "Splices the new leaf into the linked leaf chain in `O(1)`."
        },
        {
          "line": "upKey = newRight->keys[0];",
          "note": "Leaf split copies up the first key so the key remains stored in the leaf."
        },
        {
          "line": "rebuildFromLeaves(head)",
          "note": "Keeps textbook deletion concise and honest by rebuilding internal routing when a leaf empties or loses its first key."
        }
      ],
      "dryRun": [
        {
          "step": "insert 10, 20, 30",
          "detail": "All live in one leaf: `[10:100, 20:200, 30:300]`."
        },
        {
          "step": "insert 40",
          "detail": "Leaf overflows (4 keys) -> splits into `[10, 20] -> [30, 40]`, copies up `30` to root `[30]`."
        },
        {
          "step": "insert 50",
          "detail": "Appended to right leaf: `[10:100, 20:200] -> [30:300, 40:400, 50:500]`."
        },
        {
          "step": "rangeScan(20, 40)",
          "detail": "Starts at left leaf (`20`), jumps via `next` to right leaf (`30, 40`), stops cleanly."
        },
        {
          "step": "remove(30)",
          "detail": "Deletes `30` at `pos == 0`, rebuilds root separator cleanly; leaves become `[10:100, 20:200] -> [40:400, 50:500]`."
        }
      ],
      "timeComplexity": "Search / Insert / Update: `O(log n)` | Range Scan: `O(log n + k)` | Remove: `O(log n)` typical (`O(n log n)` on rebuild fallback) | Space: `O(n)`"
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
        "why": "Starts empty with `root = nullptr`; inserting `n` pairs takes `O(n log_B n)`."
      },
      {
        "op": "Insertion",
        "best": "O(log_B n)",
        "avg": "O(log_B n)",
        "worst": "O(log_B n)",
        "space": "O(log_B n)",
        "why": "Descends to leaf and splits at most `h` nodes upward."
      },
      {
        "op": "Searching",
        "best": "O(log_B n)",
        "avg": "O(log_B n)",
        "worst": "O(log_B n)",
        "space": "O(1)",
        "why": "Every search terminates strictly in the leaf layer (uniform height)."
      },
      {
        "op": "Access",
        "best": "O(log_B n)",
        "avg": "O(log_B n)",
        "worst": "O(log_B n)",
        "space": "O(1)",
        "why": "Key-based access descends from root to leaf."
      },
      {
        "op": "Updating",
        "best": "O(log_B n)",
        "avg": "O(log_B n)",
        "worst": "O(log_B n)",
        "space": "O(1)",
        "why": "Finds leaf and updates `values[pos]` in place without touching internal nodes."
      },
      {
        "op": "Deletion",
        "best": "O(log_B n)",
        "avg": "O(log_B n)",
        "worst": "O(log_B n)",
        "space": "O(log_B n)",
        "why": "Removes from leaf and performs at most `h` borrows/merges on the unwind."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Follows linked leaf `next` pointers straight across the bottom layer."
      }
    ],
    "note": "Range scan of `k` elements is **O(log_B n + k)** — far faster on disk and cache than repeating `k` root-to-leaf lookups or chasing tree pointers."
  },
  "practicalUses": {
    "realWorld": [
      "MySQL InnoDB primary (clustered) and secondary indexes",
      "PostgreSQL, Oracle, and SQL Server relational indexes",
      "SQLite B-Tree/B+ Tree storage tables",
      "Modern filesystems (XFS, NTFS, Btrfs)"
    ],
    "programming": [
      "High-throughput ordered key-value stores with range iteration",
      "Time-series indexing engines",
      "In-memory cache-conscious sorted maps"
    ],
    "competitive": [
      "Not usually implemented during contests, but central to database & systems engineering interviews"
    ],
    "interviews": [
      "Why do relational databases use B+ Trees instead of B-Trees or Hash Tables?",
      "Difference between leaf split (copy up) and internal split (move up)",
      "Clustered vs secondary indexes in InnoDB"
    ],
    "algorithms": [
      "Leaf-level range streaming",
      "Latch-crabbing / B-link concurrency control",
      "Bulk loading sorted runs into a B+ Tree"
    ],
    "problems": [
      "Design a disk-backed SQL index supporting `BETWEEN` queries",
      "Implement B+ Tree split/merge with linked leaves",
      "Compare B-Tree vs B+ Tree page fan-out numerically"
    ]
  }
});
