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
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nclass BTree {\nprivate:\n    struct Node {\n        bool leaf;\n        std::vector<int> keys;\n        std::vector<Node*> children;\n\n        explicit Node(bool isLeaf) : leaf(isLeaf) {}\n    };\n\n    Node* root;\n    int t; // Minimum degree: keys in [t-1, 2t-1] (except root)\n\n    void destroy(Node* node) {\n        if (!node) return;\n        for (Node* child : node->children) {\n            destroy(child);\n        }\n        delete node;\n    }\n\n    Node* searchNode(Node* node, int key, int& outIdx) const {\n        if (!node) return nullptr;\n        int i = 0;\n        int sz = static_cast<int>(node->keys.size());\n        while (i < sz && key > node->keys[i]) {\n            ++i;\n        }\n        if (i < sz && node->keys[i] == key) {\n            outIdx = i;\n            return node;\n        }\n        if (node->leaf) return nullptr;\n        return searchNode(node->children[i], key, outIdx);\n    }\n\n    // Split full child x->children[i] (which has 2*t - 1 keys)\n    void splitChild(Node* x, int i) {\n        Node* y = x->children[i];\n        Node* z = new Node(y->leaf);\n\n        // z receives the upper t - 1 keys of y\n        for (int j = 0; j < t - 1; ++j) {\n            z->keys.push_back(y->keys[j + t]);\n        }\n        // If not leaf, z receives the upper t children of y\n        if (!y->leaf) {\n            for (int j = 0; j < t; ++j) {\n                z->children.push_back(y->children[j + t]);\n            }\n            y->children.resize(t);\n        }\n\n        int middleKey = y->keys[t - 1];\n        y->keys.resize(t - 1);\n\n        x->children.insert(x->children.begin() + i + 1, z);\n        x->keys.insert(x->keys.begin() + i, middleKey);\n    }\n\n    void insertNonFull(Node* x, int key) {\n        int i = static_cast<int>(x->keys.size()) - 1;\n        if (x->leaf) {\n            x->keys.push_back(0);\n            while (i >= 0 && key < x->keys[i]) {\n                x->keys[i + 1] = x->keys[i];\n                --i;\n            }\n            x->keys[i + 1] = key;\n        } else {\n            while (i >= 0 && key < x->keys[i]) {\n                --i;\n            }\n            ++i;\n            if (static_cast<int>(x->children[i]->keys.size()) == 2 * t - 1) {\n                splitChild(x, i);\n                if (key > x->keys[i]) {\n                    ++i;\n                }\n            }\n            insertNonFull(x->children[i], key);\n        }\n    }\n\n    int findKeyIndex(Node* x, int key) const {\n        int idx = 0;\n        int sz = static_cast<int>(x->keys.size());\n        while (idx < sz && x->keys[idx] < key) {\n            ++idx;\n        }\n        return idx;\n    }\n\n    int getPredecessor(Node* x, int idx) const {\n        Node* cur = x->children[idx];\n        while (!cur->leaf) {\n            cur = cur->children.back();\n        }\n        return cur->keys.back();\n    }\n\n    int getSuccessor(Node* x, int idx) const {\n        Node* cur = x->children[idx + 1];\n        while (!cur->leaf) {\n            cur = cur->children.front();\n        }\n        return cur->keys.front();\n    }\n\n    void borrowFromPrev(Node* x, int idx) {\n        Node* child = x->children[idx];\n        Node* sibling = x->children[idx - 1];\n\n        child->keys.insert(child->keys.begin(), x->keys[idx - 1]);\n        if (!child->leaf) {\n            child->children.insert(child->children.begin(), sibling->children.back());\n            sibling->children.pop_back();\n        }\n        x->keys[idx - 1] = sibling->keys.back();\n        sibling->keys.pop_back();\n    }\n\n    void borrowFromNext(Node* x, int idx) {\n        Node* child = x->children[idx];\n        Node* sibling = x->children[idx + 1];\n\n        child->keys.push_back(x->keys[idx]);\n        if (!child->leaf) {\n            child->children.push_back(sibling->children.front());\n            sibling->children.erase(sibling->children.begin());\n        }\n        x->keys[idx] = sibling->keys.front();\n        sibling->keys.erase(sibling->keys.begin());\n    }\n\n    void merge(Node* x, int idx) {\n        Node* child = x->children[idx];\n        Node* sibling = x->children[idx + 1];\n\n        child->keys.push_back(x->keys[idx]);\n        for (int k : sibling->keys) {\n            child->keys.push_back(k);\n        }\n        if (!child->leaf) {\n            for (Node* c : sibling->children) {\n                child->children.push_back(c);\n            }\n        }\n        x->keys.erase(x->keys.begin() + idx);\n        x->children.erase(x->children.begin() + idx + 1);\n        sibling->children.clear();\n        delete sibling;\n    }\n\n    void fill(Node* x, int idx) {\n        if (idx != 0 && static_cast<int>(x->children[idx - 1]->keys.size()) >= t) {\n            borrowFromPrev(x, idx);\n        } else if (idx != static_cast<int>(x->keys.size()) &&\n                   static_cast<int>(x->children[idx + 1]->keys.size()) >= t) {\n            borrowFromNext(x, idx);\n        } else {\n            if (idx != static_cast<int>(x->keys.size())) {\n                merge(x, idx);\n            } else {\n                merge(x, idx - 1);\n            }\n        }\n    }\n\n    bool removeFromNonLeaf(Node* x, int idx) {\n        int key = x->keys[idx];\n        if (static_cast<int>(x->children[idx]->keys.size()) >= t) {\n            int pred = getPredecessor(x, idx);\n            x->keys[idx] = pred;\n            return removeFromNode(x->children[idx], pred);\n        } else if (static_cast<int>(x->children[idx + 1]->keys.size()) >= t) {\n            int succ = getSuccessor(x, idx);\n            x->keys[idx] = succ;\n            return removeFromNode(x->children[idx + 1], succ);\n        } else {\n            merge(x, idx);\n            return removeFromNode(x->children[idx], key);\n        }\n    }\n\n    bool removeFromNode(Node* x, int key) {\n        int idx = findKeyIndex(x, key);\n        int sz = static_cast<int>(x->keys.size());\n\n        if (idx < sz && x->keys[idx] == key) {\n            if (x->leaf) {\n                x->keys.erase(x->keys.begin() + idx);\n                return true;\n            }\n            return removeFromNonLeaf(x, idx);\n        }\n\n        if (x->leaf) return false;\n\n        bool atLastChild = (idx == sz);\n        if (static_cast<int>(x->children[idx]->keys.size()) < t) {\n            fill(x, idx);\n        }\n\n        if (atLastChild && idx > static_cast<int>(x->keys.size())) {\n            return removeFromNode(x->children[idx - 1], key);\n        }\n        return removeFromNode(x->children[idx], key);\n    }\n\n    void inorderHelper(Node* node, std::vector<int>& out) const {\n        if (!node) return;\n        int sz = static_cast<int>(node->keys.size());\n        for (int i = 0; i < sz; ++i) {\n            if (!node->leaf) inorderHelper(node->children[i], out);\n            out.push_back(node->keys[i]);\n        }\n        if (!node->leaf) inorderHelper(node->children[sz], out);\n    }\n\npublic:\n    explicit BTree(int minDegree = 2) : root(nullptr), t(minDegree < 2 ? 2 : minDegree) {}\n\n    ~BTree() {\n        destroy(root);\n    }\n\n    BTree(const BTree&) = delete;\n    BTree& operator=(const BTree&) = delete;\n\n    bool empty() const { return root == nullptr; }\n\n    // READ: search\n    bool search(int key) const {\n        int idx = -1;\n        return searchNode(root, key, idx) != nullptr;\n    }\n\n    // CREATE: insert (ignores duplicates)\n    bool insert(int key) {\n        if (search(key)) return false;\n        if (!root) {\n            root = new Node(true);\n            root->keys.push_back(key);\n            return true;\n        }\n        if (static_cast<int>(root->keys.size()) == 2 * t - 1) {\n            Node* s = new Node(false);\n            s->children.push_back(root);\n            splitChild(s, 0);\n            int i = (s->keys[0] < key) ? 1 : 0;\n            insertNonFull(s->children[i], key);\n            root = s;\n        } else {\n            insertNonFull(root, key);\n        }\n        return true;\n    }\n\n    // DELETE: full CLRS deletion handling leaf, pred/succ, borrow, merge\n    bool remove(int key) {\n        if (!root) return false;\n        bool removed = removeFromNode(root, key);\n        if (root->keys.empty()) {\n            Node* oldRoot = root;\n            if (root->leaf) {\n                root = nullptr;\n            } else {\n                root = root->children[0];\n                oldRoot->children.clear();\n            }\n            delete oldRoot;\n        }\n        return removed;\n    }\n\n    // UPDATE: delete old key and insert new key\n    bool update(int oldKey, int newKey) {\n        if (!search(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (search(newKey)) return false;\n        remove(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    void displayInorder() const {\n        std::vector<int> out;\n        inorderHelper(root, out);\n        std::cout << \"Inorder: [\";\n        for (size_t i = 0; i < out.size(); ++i) {\n            std::cout << out[i] << (i + 1 < out.size() ? \", \" : \"\");\n        }\n        std::cout << \"]\\n\";\n    }\n\n    void displayLevels() const {\n        if (!root) {\n            std::cout << \"(empty tree)\\n\";\n            return;\n        }\n        std::queue<Node*> q;\n        q.push(root);\n        int level = 0;\n        while (!q.empty()) {\n            size_t cnt = q.size();\n            std::cout << \"  L\" << level << \": \";\n            for (size_t i = 0; i < cnt; ++i) {\n                Node* cur = q.front();\n                q.pop();\n                std::cout << \"[\";\n                for (size_t j = 0; j < cur->keys.size(); ++j) {\n                    std::cout << cur->keys[j] << (j + 1 < cur->keys.size() ? \" \" : \"\");\n                }\n                std::cout << \"] \";\n                for (Node* ch : cur->children) {\n                    q.push(ch);\n                }\n            }\n            std::cout << \"\\n\";\n            ++level;\n        }\n    }\n};\n\nint main() {\n    BTree bt(2); // 2-3-4 tree (t=2: 1..3 keys per node)\n    std::cout << \"Empty B-Tree? \" << (bt.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Insert 10, 20, 30, 40, 50 (triggers root split)\n    for (int k : {10, 20, 30, 40, 50}) {\n        bt.insert(k);\n    }\n    std::cout << \"After inserting 10..50:\\n\";\n    bt.displayLevels();\n    bt.displayInorder();\n\n    // Read/Search\n    std::cout << \"search(30): \" << (bt.search(30) ? \"found\" : \"not found\") << \"\\n\";\n    std::cout << \"search(99): \" << (bt.search(99) ? \"found\" : \"not found\") << \"\\n\";\n\n    // Update 30 -> 35\n    bt.update(30, 35);\n    std::cout << \"After update(30, 35):\\n\";\n    bt.displayLevels();\n\n    // Delete 20 (internal key -> predecessor/successor/merge)\n    bt.remove(20);\n    std::cout << \"After remove(20):\\n\";\n    bt.displayLevels();\n    bt.displayInorder();\n\n    // Insert more to grow height, then delete to trigger borrow & merge\n    for (int k : {5, 15, 25, 45, 60}) {\n        bt.insert(k);\n    }\n    std::cout << \"After inserting 5, 15, 25, 45, 60:\\n\";\n    bt.displayLevels();\n\n    bt.remove(15);\n    bt.remove(35);\n    bt.remove(50);\n    std::cout << \"After removing 15, 35, 50:\\n\";\n    bt.displayLevels();\n    bt.displayInorder();\n\n    return 0;\n}\n",
    "scratchOutput": "Empty B-Tree? yes\nAfter inserting 10..50:\n  L0: [20] \n  L1: [10] [30 40 50] \nInorder: [10, 20, 30, 40, 50]\nsearch(30): found\nsearch(99): not found\nAfter update(30, 35):\n  L0: [20] \n  L1: [10] [35 40 50] \nAfter remove(20):\n  L0: [35] \n  L1: [10] [40 50] \nInorder: [10, 35, 40, 50]\nAfter inserting 5, 15, 25, 45, 60:\n  L0: [10 35 45] \n  L1: [5] [15 25] [40] [50 60] \nAfter removing 15, 35, 50:\n  L0: [10 45] \n  L1: [5] [25 40] [60] \nInorder: [5, 10, 25, 40, 45, 60]",
    "codeSections": [
      {
        "title": "splitChild(x, i)",
        "explanation": "Splits a full `2t - 1` key child into two `t - 1` key nodes and promotes the median key into parent `x`."
      },
      {
        "title": "insertNonFull(x, key)",
        "explanation": "Single-pass descent that splits any full child before recursing so leaf insertion never overflows."
      },
      {
        "title": "borrowFromPrev / borrowFromNext / merge",
        "explanation": "Restores the `≥ t` key invariant during deletion by rotating through the parent or coalescing adjacent siblings."
      },
      {
        "title": "removeFromNonLeaf / removeFromNode",
        "explanation": "Implements all three CLRS deletion cases including predecessor/successor replacement and height collapse at root."
      },
      {
        "title": "destroy(node)",
        "explanation": "Recursive post-order destructor ensuring zero memory leaks across splits and merges."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL does not provide a B-Tree. `std::map` and `std::set` use binary **Red-Black Trees** (2 children per node). Production C++ codebases use libraries like Abseil's `btree_map` for cache-friendly in-memory B-Trees.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
