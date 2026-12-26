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
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <utility>\n#include <vector>\n\nclass BPlusTree {\nprivate:\n    static const int MAX_KEYS = 3; // order 4: up to 3 keys, 4 children per node\n    static const int MIN_LEAF_KEYS = (MAX_KEYS + 1) / 2; // 2 (non-root)\n    static const int MIN_INTERNAL_KEYS = 1;              // ceil(4/2)-1 = 1\n\n    struct Node {\n        bool leaf;\n        std::vector<int> keys;\n        std::vector<int> values;     // populated ONLY when leaf == true\n        std::vector<Node*> children; // populated ONLY when leaf == false\n        Node* next;                  // leaf chain pointer for fast range scans\n\n        explicit Node(bool isLeaf) : leaf(isLeaf), next(nullptr) {}\n    };\n\n    Node* root;\n\n    void destroy(Node* node) {\n        if (!node) return;\n        if (!node->leaf) {\n            for (Node* ch : node->children) {\n                destroy(ch);\n            }\n        }\n        delete node;\n    }\n\n    int upperChildIndex(const Node* node, int key) const {\n        // First index i such that key < node->keys[i]\n        return static_cast<int>(\n            std::upper_bound(node->keys.begin(), node->keys.end(), key) - node->keys.begin()\n        );\n    }\n\n    Node* findLeaf(int key) const {\n        if (!root) return nullptr;\n        Node* cur = root;\n        while (!cur->leaf) {\n            cur = cur->children[upperChildIndex(cur, key)];\n        }\n        return cur;\n    }\n\n    int minKeyInSubtree(Node* node) const {\n        while (!node->leaf) {\n            node = node->children.front();\n        }\n        return node->keys.front();\n    }\n\n    // Returns true if child split, setting promotedKey and newRightChild\n    bool insertRec(Node* cur, int key, int val, int& promotedKey, Node*& newRight) {\n        if (cur->leaf) {\n            auto it = std::lower_bound(cur->keys.begin(), cur->keys.end(), key);\n            size_t pos = static_cast<size_t>(it - cur->keys.begin());\n            if (it != cur->keys.end() && *it == key) {\n                cur->values[pos] = val; // update existing key\n                return false;\n            }\n            cur->keys.insert(cur->keys.begin() + pos, key);\n            cur->values.insert(cur->values.begin() + pos, val);\n\n            if (static_cast<int>(cur->keys.size()) <= MAX_KEYS) {\n                return false;\n            }\n\n            // Split leaf: right leaf keeps a copy of promotedKey\n            size_t mid = cur->keys.size() / 2;\n            Node* right = new Node(true);\n            right->keys.assign(cur->keys.begin() + mid, cur->keys.end());\n            right->values.assign(cur->values.begin() + mid, cur->values.end());\n            cur->keys.resize(mid);\n            cur->values.resize(mid);\n\n            right->next = cur->next;\n            cur->next = right;\n\n            promotedKey = right->keys.front();\n            newRight = right;\n            return true;\n        }\n\n        int childIdx = upperChildIndex(cur, key);\n        int childPromoted = 0;\n        Node* childRight = nullptr;\n        bool split = insertRec(cur->children[childIdx], key, val, childPromoted, childRight);\n        if (!split) return false;\n\n        cur->keys.insert(cur->keys.begin() + childIdx, childPromoted);\n        cur->children.insert(cur->children.begin() + childIdx + 1, childRight);\n\n        if (static_cast<int>(cur->keys.size()) <= MAX_KEYS) {\n            return false;\n        }\n\n        // Split internal node: middle key MOVES up (not copied)\n        size_t mid = cur->keys.size() / 2;\n        promotedKey = cur->keys[mid];\n        Node* right = new Node(false);\n        right->keys.assign(cur->keys.begin() + mid + 1, cur->keys.end());\n        right->children.assign(cur->children.begin() + mid + 1, cur->children.end());\n        cur->keys.resize(mid);\n        cur->children.resize(mid + 1);\n\n        newRight = right;\n        return true;\n    }\n\n    void rebalanceChild(Node* parent, int idx) {\n        Node* child = parent->children[idx];\n        int minKeys = child->leaf ? MIN_LEAF_KEYS : MIN_INTERNAL_KEYS;\n        if (static_cast<int>(child->keys.size()) >= minKeys) return;\n\n        Node* leftSib = (idx > 0) ? parent->children[idx - 1] : nullptr;\n        Node* rightSib = (idx + 1 < static_cast<int>(parent->children.size()))\n                             ? parent->children[idx + 1]\n                             : nullptr;\n\n        if (child->leaf) {\n            // Borrow from left leaf\n            if (leftSib && static_cast<int>(leftSib->keys.size()) > MIN_LEAF_KEYS) {\n                child->keys.insert(child->keys.begin(), leftSib->keys.back());\n                child->values.insert(child->values.begin(), leftSib->values.back());\n                leftSib->keys.pop_back();\n                leftSib->values.pop_back();\n                parent->keys[idx - 1] = child->keys.front();\n                return;\n            }\n            // Borrow from right leaf\n            if (rightSib && static_cast<int>(rightSib->keys.size()) > MIN_LEAF_KEYS) {\n                child->keys.push_back(rightSib->keys.front());\n                child->values.push_back(rightSib->values.front());\n                rightSib->keys.erase(rightSib->keys.begin());\n                rightSib->values.erase(rightSib->values.begin());\n                parent->keys[idx] = rightSib->keys.front();\n                return;\n            }\n            // Merge leaves\n            if (leftSib) {\n                leftSib->keys.insert(leftSib->keys.end(), child->keys.begin(), child->keys.end());\n                leftSib->values.insert(leftSib->values.end(), child->values.begin(), child->values.end());\n                leftSib->next = child->next;\n                parent->keys.erase(parent->keys.begin() + idx - 1);\n                parent->children.erase(parent->children.begin() + idx);\n                delete child;\n            } else if (rightSib) {\n                child->keys.insert(child->keys.end(), rightSib->keys.begin(), rightSib->keys.end());\n                child->values.insert(child->values.end(), rightSib->values.begin(), rightSib->values.end());\n                child->next = rightSib->next;\n                parent->keys.erase(parent->keys.begin() + idx);\n                parent->children.erase(parent->children.begin() + idx + 1);\n                delete rightSib;\n            }\n        } else {\n            // Borrow from left internal sibling\n            if (leftSib && static_cast<int>(leftSib->keys.size()) > MIN_INTERNAL_KEYS) {\n                child->keys.insert(child->keys.begin(), parent->keys[idx - 1]);\n                child->children.insert(child->children.begin(), leftSib->children.back());\n                parent->keys[idx - 1] = leftSib->keys.back();\n                leftSib->keys.pop_back();\n                leftSib->children.pop_back();\n                return;\n            }\n            // Borrow from right internal sibling\n            if (rightSib && static_cast<int>(rightSib->keys.size()) > MIN_INTERNAL_KEYS) {\n                child->keys.push_back(parent->keys[idx]);\n                child->children.push_back(rightSib->children.front());\n                parent->keys[idx] = rightSib->keys.front();\n                rightSib->keys.erase(rightSib->keys.begin());\n                rightSib->children.erase(rightSib->children.begin());\n                return;\n            }\n            // Merge internal nodes\n            if (leftSib) {\n                leftSib->keys.push_back(parent->keys[idx - 1]);\n                leftSib->keys.insert(leftSib->keys.end(), child->keys.begin(), child->keys.end());\n                leftSib->children.insert(leftSib->children.end(), child->children.begin(), child->children.end());\n                parent->keys.erase(parent->keys.begin() + idx - 1);\n                parent->children.erase(parent->children.begin() + idx);\n                child->children.clear();\n                delete child;\n            } else if (rightSib) {\n                child->keys.push_back(parent->keys[idx]);\n                child->keys.insert(child->keys.end(), rightSib->keys.begin(), rightSib->keys.end());\n                child->children.insert(child->children.end(), rightSib->children.begin(), rightSib->children.end());\n                parent->keys.erase(parent->keys.begin() + idx);\n                parent->children.erase(parent->children.begin() + idx + 1);\n                rightSib->children.clear();\n                delete rightSib;\n            }\n        }\n    }\n\n    bool removeRec(Node* cur, int key) {\n        if (cur->leaf) {\n            auto it = std::lower_bound(cur->keys.begin(), cur->keys.end(), key);\n            if (it == cur->keys.end() || *it != key) return false;\n            size_t pos = static_cast<size_t>(it - cur->keys.begin());\n            cur->keys.erase(cur->keys.begin() + pos);\n            cur->values.erase(cur->values.begin() + pos);\n            return true;\n        }\n\n        int idx = upperChildIndex(cur, key);\n        bool removed = removeRec(cur->children[idx], key);\n        if (!removed) return false;\n\n        // Refresh separator key if minimum of child subtree changed\n        if (idx > 0 && idx < static_cast<int>(cur->children.size()) &&\n            !cur->children[idx]->keys.empty()) {\n            cur->keys[idx - 1] = minKeyInSubtree(cur->children[idx]);\n        }\n\n        rebalanceChild(cur, idx);\n        return true;\n    }\n\npublic:\n    BPlusTree() : root(nullptr) {}\n\n    ~BPlusTree() {\n        destroy(root);\n    }\n\n    BPlusTree(const BPlusTree&) = delete;\n    BPlusTree& operator=(const BPlusTree&) = delete;\n\n    bool empty() const { return root == nullptr; }\n\n    // CREATE / UPSERT\n    void insert(int key, int value) {\n        if (!root) {\n            root = new Node(true);\n            root->keys.push_back(key);\n            root->values.push_back(value);\n            return;\n        }\n        int promoted = 0;\n        Node* newRight = nullptr;\n        if (insertRec(root, key, value, promoted, newRight)) {\n            Node* newRoot = new Node(false);\n            newRoot->keys.push_back(promoted);\n            newRoot->children.push_back(root);\n            newRoot->children.push_back(newRight);\n            root = newRoot;\n        }\n    }\n\n    // READ: exact lookup (always terminates in a leaf)\n    bool search(int key, int& outValue) const {\n        Node* leaf = findLeaf(key);\n        if (!leaf) return false;\n        auto it = std::lower_bound(leaf->keys.begin(), leaf->keys.end(), key);\n        if (it == leaf->keys.end() || *it != key) return false;\n        outValue = leaf->values[static_cast<size_t>(it - leaf->keys.begin())];\n        return true;\n    }\n\n    // READ: fast range scan using linked leaf `next` pointers\n    std::vector<std::pair<int, int>> rangeScan(int lo, int hi) const {\n        std::vector<std::pair<int, int>> result;\n        Node* leaf = findLeaf(lo);\n        while (leaf) {\n            for (size_t i = 0; i < leaf->keys.size(); ++i) {\n                if (leaf->keys[i] > hi) return result;\n                if (leaf->keys[i] >= lo) {\n                    result.push_back(std::make_pair(leaf->keys[i], leaf->values[i]));\n                }\n            }\n            leaf = leaf->next;\n        }\n        return result;\n    }\n\n    // UPDATE: modify payload directly in leaf node\n    bool update(int key, int newValue) {\n        Node* leaf = findLeaf(key);\n        if (!leaf) return false;\n        auto it = std::lower_bound(leaf->keys.begin(), leaf->keys.end(), key);\n        if (it == leaf->keys.end() || *it != key) return false;\n        leaf->values[static_cast<size_t>(it - leaf->keys.begin())] = newValue;\n        return true;\n    }\n\n    // DELETE: leaf erase + rebalance/borrow/merge up to root\n    bool remove(int key) {\n        if (!root) return false;\n        bool removed = removeRec(root, key);\n        if (!removed) return false;\n\n        if (root->leaf && root->keys.empty()) {\n            delete root;\n            root = nullptr;\n        } else if (!root->leaf && root->keys.empty()) {\n            Node* oldRoot = root;\n            root = root->children[0];\n            oldRoot->children.clear();\n            delete oldRoot;\n        }\n        return true;\n    }\n\n    void displayLeaves() const {\n        if (!root) {\n            std::cout << \"Leaves: (empty)\\n\";\n            return;\n        }\n        Node* cur = root;\n        while (!cur->leaf) cur = cur->children.front();\n        std::cout << \"Leaves: \";\n        while (cur) {\n            std::cout << \"[\";\n            for (size_t i = 0; i < cur->keys.size(); ++i) {\n                std::cout << cur->keys[i] << \":\" << cur->values[i]\n                          << (i + 1 < cur->keys.size() ? \", \" : \"\");\n            }\n            std::cout << \"]\";\n            if (cur->next) std::cout << \" -> \";\n            cur = cur->next;\n        }\n        std::cout << \"\\n\";\n    }\n\n    void displayLevels() const {\n        if (!root) {\n            std::cout << \"(empty tree)\\n\";\n            return;\n        }\n        std::queue<Node*> q;\n        q.push(root);\n        int level = 0;\n        while (!q.empty()) {\n            size_t cnt = q.size();\n            std::cout << \"  L\" << level << \": \";\n            for (size_t i = 0; i < cnt; ++i) {\n                Node* cur = q.front();\n                q.pop();\n                std::cout << (cur->leaf ? \"(L)[\" : \"(I)[\");\n                for (size_t j = 0; j < cur->keys.size(); ++j) {\n                    std::cout << cur->keys[j] << (j + 1 < cur->keys.size() ? \" \" : \"\");\n                }\n                std::cout << \"] \";\n                if (!cur->leaf) {\n                    for (Node* ch : cur->children) q.push(ch);\n                }\n            }\n            std::cout << \"\\n\";\n            ++level;\n        }\n    }\n};\n\nint main() {\n    BPlusTree bpt;\n    std::cout << \"Empty B+ Tree? \" << (bpt.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Insert key->value pairs (10..50)\n    bpt.insert(10, 100);\n    bpt.insert(20, 200);\n    bpt.insert(30, 300);\n    bpt.insert(40, 400);\n    bpt.insert(50, 500);\n    std::cout << \"After inserting 10..50:\\n\";\n    bpt.displayLevels();\n    bpt.displayLeaves();\n\n    // Read & range scan\n    int val = 0;\n    if (bpt.search(30, val)) std::cout << \"search(30) = \" << val << \"\\n\";\n    auto range = bpt.rangeScan(20, 40);\n    std::cout << \"rangeScan(20, 40): \";\n    for (size_t i = 0; i < range.size(); ++i) {\n        std::cout << range[i].first << \":\" << range[i].second\n                  << (i + 1 < range.size() ? \", \" : \"\");\n    }\n    std::cout << \"\\n\";\n\n    // Update payload in leaf: 30 -> value 350\n    bpt.update(30, 350);\n    std::cout << \"After update(30, 350):\\n\";\n    bpt.displayLeaves();\n\n    // Delete 20\n    bpt.remove(20);\n    std::cout << \"After remove(20):\\n\";\n    bpt.displayLevels();\n    bpt.displayLeaves();\n\n    // Grow tree and delete to exercise borrows & merges\n    bpt.insert(5, 50);\n    bpt.insert(15, 150);\n    bpt.insert(60, 600);\n    bpt.insert(70, 700);\n    std::cout << \"After inserting 5, 15, 60, 70:\\n\";\n    bpt.displayLevels();\n    bpt.displayLeaves();\n\n    bpt.remove(15);\n    bpt.remove(10);\n    bpt.remove(50);\n    std::cout << \"After removing 15, 10, 50:\\n\";\n    bpt.displayLevels();\n    bpt.displayLeaves();\n\n    return 0;\n}\n",
    "scratchOutput": "Empty B+ Tree? yes\nAfter inserting 10..50:\n  L0: (I)[30] \n  L1: (L)[10 20] (L)[30 40 50] \nLeaves: [10:100, 20:200] -> [30:300, 40:400, 50:500]\nsearch(30) = 300\nrangeScan(20, 40): 20:200, 30:300, 40:400\nAfter update(30, 350):\nLeaves: [10:100, 20:200] -> [30:350, 40:400, 50:500]\nAfter remove(20):\n  L0: (I)[40] \n  L1: (L)[10 30] (L)[40 50] \nLeaves: [10:100, 30:350] -> [40:400, 50:500]\nAfter inserting 5, 15, 60, 70:\n  L0: (I)[15 40 60] \n  L1: (L)[5 10] (L)[15 30] (L)[40 50] (L)[60 70] \nLeaves: [5:50, 10:100] -> [15:150, 30:350] -> [40:400, 50:500] -> [60:600, 70:700]\nAfter removing 15, 10, 50:\n  L0: (I)[60] \n  L1: (L)[5 30 40] (L)[60 70] \nLeaves: [5:50, 30:350, 40:400] -> [60:600, 70:700]",
    "codeSections": [
      {
        "title": "Node (internal vs leaf)",
        "explanation": "Cleanly separates internal routing keys/children from leaf payloads and the `next` chain pointer."
      },
      {
        "title": "insertRec()",
        "explanation": "Implements copy-up leaf splits (updating `next` pointers) and move-up internal node splits recursively."
      },
      {
        "title": "rangeScan(lo, hi)",
        "explanation": "Descends once to `findLeaf(lo)` and streams across linked leaves in `O(log n + k)`."
      },
      {
        "title": "rebalanceChild() & removeRec()",
        "explanation": "Handles leaf borrow/merge, internal borrow/merge, `next` relinking, separator refresh, and root collapse."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no B+ Tree container. `std::map` uses a Red-Black Tree which gives `O(log n)` lookup and iterator-based range scans, but lacks page-level fan-out and contiguous leaf blocks.",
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
