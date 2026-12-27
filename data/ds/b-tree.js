window.DSA_REGISTER_DS({
  "id": "b-tree",
  "num": 54,
  "category": "F",
  "title": "B-Tree",
  "shortDesc": "Self-balancing multi-way search tree storing multiple sorted keys per node to keep tree height minimal for disk-based indexes.",
  "intro": {
    "what": "A **B-Tree** of minimum degree `t` is a self-balancing multi-way search tree in which every node holds between `t - 1` and `2t - 1` sorted keys (except the root, which can hold as few as 1) and up to `2t` children. All leaves reside at the exact same depth.",
    "howItWorks": "Each node packs many keys side by side so that one disk page read loads an entire node. Searching scans keys inside the node to locate a match or follow the single child pointer bridging the gap between adjacent keys. On insertion, whenever traversal encounters a full child (`2t - 1` keys), it proactively splits the child into two nodes of `t - 1` keys and pushes the middle key up into the parent.",
    "characteristics": [
      "**High branching factor** keeps height `O(log_t n)`, dramatically reducing disk I/O operations",
      "All leaves lie at the **exact same level** (strictly balanced)",
      "Keys inside every node are kept in strictly sorted order",
      "Proactive top-down splitting prevents overflowing nodes on insertion without backtracking",
      "Stores both keys and data pointers in internal nodes as well as leaves"
    ],
    "whenUsed": "Use a B-Tree in file systems (NTFS, ext4, APFS, Btrfs) and databases where storage lives on slow block devices (SSDs/HDDs) and minimizing page reads matters far more than raw CPU comparisons."
  },
  "algorithms": [
    {
      "name": "Search & Traverse B-Tree",
      "explanation": "In-order traversal recursively visits `child[i]`, prints `keys[i]`, and finishes with `child[numKeys]` to yield all keys in sorted order. Search advances index `i` while `keys[i] < target`; if equal, the key is found, otherwise recurse into `child[i]` unless the node is a leaf.",
      "pseudocode": "function search(node, target):\n    i = 0\n    while i < node.n and target > node.keys[i]:\n        i++\n    if i < node.n and node.keys[i] == target:\n        return node\n    if node.isLeaf:\n        return null\n    return search(node.children[i], target)\n\nfunction traverse(node):\n    for i = 0..node.n - 1:\n        if not node.isLeaf: traverse(node.children[i])\n        print node.keys[i]\n    if not node.isLeaf: traverse(node.children[node.n])",
      "timeComplexity": "O(t log_t n) search, O(n) traversal",
      "spaceComplexity": "O(log_t n) recursion stack"
    },
    {
      "name": "Insert with Node Splitting",
      "explanation": "Checks whether the root is full (`2t - 1` keys); if so, allocates a new root and splits the old root first, increasing tree height by 1. Then `insertNonFull` walks down to a leaf, proactively splitting any full child along the way by moving its median key up into the parent.",
      "pseudocode": "function insert(key):\n    if root is full (2t - 1 keys):\n        newRoot = new Node(leaf=false)\n        newRoot.children[0] = root\n        splitChild(newRoot, 0, root)\n        root = newRoot\n    insertNonFull(root, key)\n\nfunction splitChild(parent, idx, fullChild):\n    right = new Node(fullChild.leaf)\n    copy upper t-1 keys (and t children if internal) to right\n    promote middle key fullChild.keys[t-1] into parent at idx\n    link right as parent.children[idx + 1]",
      "timeComplexity": "O(t log_t n)",
      "spaceComplexity": "O(log_t n) recursion stack"
    }
  ],
  "implementations": [
    {
      "name": "Search & Traverse B-Tree",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct BTreeNode {\n    bool leaf;\n    vector<int> keys;\n    vector<BTreeNode*> child;\n\n    BTreeNode(bool isLeaf) : leaf(isLeaf) {}\n};\n\nclass BTree {\n    BTreeNode* root;\n    int t;\n\n    void splitChild(BTreeNode* parent, int idx) {\n        BTreeNode* full = parent->child[idx];\n        BTreeNode* right = new BTreeNode(full->leaf);\n\n        int midKey = full->keys[t - 1];\n        for (int j = 0; j < t - 1; j++) {\n            right->keys.push_back(full->keys[j + t]);\n        }\n        full->keys.resize(t - 1);\n\n        if (!full->leaf) {\n            for (int j = 0; j < t; j++) {\n                right->child.push_back(full->child[j + t]);\n            }\n            full->child.resize(t);\n        }\n\n        parent->keys.insert(parent->keys.begin() + idx, midKey);\n        parent->child.insert(parent->child.begin() + idx + 1, right);\n    }\n\n    void insertNonFull(BTreeNode* node, int k) {\n        int i = (int)node->keys.size() - 1;\n        if (node->leaf) {\n            node->keys.push_back(0);\n            while (i >= 0 && k < node->keys[i]) {\n                node->keys[i + 1] = node->keys[i];\n                i--;\n            }\n            node->keys[i + 1] = k;\n        } else {\n            while (i >= 0 && k < node->keys[i]) i--;\n            i++;\n            if ((int)node->child[i]->keys.size() == 2 * t - 1) {\n                splitChild(node, i);\n                if (k > node->keys[i]) i++;\n            }\n            insertNonFull(node->child[i], k);\n        }\n    }\n\n    void traverseHelper(BTreeNode* node) const {\n        if (!node) return;\n        int n = (int)node->keys.size();\n        for (int i = 0; i < n; i++) {\n            if (!node->leaf) traverseHelper(node->child[i]);\n            cout << node->keys[i] << \" \";\n        }\n        if (!node->leaf) traverseHelper(node->child[n]);\n    }\n\n    bool searchHelper(BTreeNode* node, int k) const {\n        if (!node) return false;\n        int i = 0;\n        int n = (int)node->keys.size();\n        while (i < n && k > node->keys[i]) i++;\n        if (i < n && node->keys[i] == k) return true;\n        if (node->leaf) return false;\n        return searchHelper(node->child[i], k);\n    }\n\n    void freeTree(BTreeNode* node) {\n        if (!node) return;\n        for (int i = 0; i < (int)node->child.size(); i++) {\n            freeTree(node->child[i]);\n        }\n        delete node;\n    }\n\npublic:\n    BTree(int minDeg) : root(nullptr), t(minDeg) {}\n    ~BTree() { freeTree(root); }\n\n    void insert(int k) {\n        if (!root) {\n            root = new BTreeNode(true);\n            root->keys.push_back(k);\n            return;\n        }\n        if ((int)root->keys.size() == 2 * t - 1) {\n            BTreeNode* newRoot = new BTreeNode(false);\n            newRoot->child.push_back(root);\n            splitChild(newRoot, 0);\n            int i = (newRoot->keys[0] < k) ? 1 : 0;\n            insertNonFull(newRoot->child[i], k);\n            root = newRoot;\n        } else {\n            insertNonFull(root, k);\n        }\n    }\n\n    void traverse() const {\n        traverseHelper(root);\n        cout << endl;\n    }\n\n    bool search(int k) const {\n        return searchHelper(root, k);\n    }\n};\n\nint main() {\n    BTree bt(2); // min degree t = 2 (2-3-4 tree)\n    vector<int> vals = {10, 20, 5, 6, 12, 30, 7, 17};\n    for (int i = 0; i < (int)vals.size(); i++) {\n        bt.insert(vals[i]);\n    }\n\n    cout << \"In-order traversal: \";\n    bt.traverse();\n    cout << \"Search 12: \" << (bt.search(12) ? \"Found\" : \"Not Found\") << endl;\n    cout << \"Search 15: \" << (bt.search(15) ? \"Found\" : \"Not Found\") << endl;\n    return 0;\n}",
      "output": "In-order traversal: 5 6 7 10 12 17 20 30 \nSearch 12: Found\nSearch 15: Not Found"
    },
    {
      "name": "Insert with Node Splitting",
      "code": "#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nstruct BTreeNode {\n    bool leaf;\n    vector<int> keys;\n    vector<BTreeNode*> child;\n\n    BTreeNode(bool isLeaf) : leaf(isLeaf) {}\n};\n\nclass BTree {\n    BTreeNode* root;\n    int t;\n\n    void splitChild(BTreeNode* parent, int idx) {\n        BTreeNode* full = parent->child[idx];\n        BTreeNode* right = new BTreeNode(full->leaf);\n\n        int midKey = full->keys[t - 1];\n        cout << \"  [Split] Promoting middle key \" << midKey << endl;\n\n        for (int j = 0; j < t - 1; j++) {\n            right->keys.push_back(full->keys[j + t]);\n        }\n        full->keys.resize(t - 1);\n\n        if (!full->leaf) {\n            for (int j = 0; j < t; j++) {\n                right->child.push_back(full->child[j + t]);\n            }\n            full->child.resize(t);\n        }\n\n        parent->keys.insert(parent->keys.begin() + idx, midKey);\n        parent->child.insert(parent->child.begin() + idx + 1, right);\n    }\n\n    void insertNonFull(BTreeNode* node, int k) {\n        int i = (int)node->keys.size() - 1;\n        if (node->leaf) {\n            node->keys.push_back(0);\n            while (i >= 0 && k < node->keys[i]) {\n                node->keys[i + 1] = node->keys[i];\n                i--;\n            }\n            node->keys[i + 1] = k;\n        } else {\n            while (i >= 0 && k < node->keys[i]) i--;\n            i++;\n            if ((int)node->child[i]->keys.size() == 2 * t - 1) {\n                splitChild(node, i);\n                if (k > node->keys[i]) i++;\n            }\n            insertNonFull(node->child[i], k);\n        }\n    }\n\n    void freeTree(BTreeNode* node) {\n        if (!node) return;\n        for (int i = 0; i < (int)node->child.size(); i++) {\n            freeTree(node->child[i]);\n        }\n        delete node;\n    }\n\npublic:\n    BTree(int minDeg) : root(nullptr), t(minDeg) {}\n    ~BTree() { freeTree(root); }\n\n    void insert(int k) {\n        cout << \"Insert \" << k << endl;\n        if (!root) {\n            root = new BTreeNode(true);\n            root->keys.push_back(k);\n            return;\n        }\n        if ((int)root->keys.size() == 2 * t - 1) {\n            BTreeNode* newRoot = new BTreeNode(false);\n            newRoot->child.push_back(root);\n            splitChild(newRoot, 0);\n            int i = (newRoot->keys[0] < k) ? 1 : 0;\n            insertNonFull(newRoot->child[i], k);\n            root = newRoot;\n        } else {\n            insertNonFull(root, k);\n        }\n    }\n\n    void printLevels() const {\n        if (!root) return;\n        queue<BTreeNode*> q;\n        q.push(root);\n        int level = 0;\n        while (!q.empty()) {\n            int sz = (int)q.size();\n            cout << \"Level \" << level++ << \": \";\n            for (int c = 0; c < sz; c++) {\n                BTreeNode* cur = q.front();\n                q.pop();\n                cout << \"[\";\n                for (int i = 0; i < (int)cur->keys.size(); i++) {\n                    if (i > 0) cout << \",\";\n                    cout << cur->keys[i];\n                }\n                cout << \"] \";\n                for (int i = 0; i < (int)cur->child.size(); i++) {\n                    q.push(cur->child[i]);\n                }\n            }\n            cout << endl;\n        }\n    }\n};\n\nint main() {\n    BTree bt(2); // max 3 keys per node\n    vector<int> vals = {10, 20, 30, 40, 50, 60, 70};\n    for (int i = 0; i < (int)vals.size(); i++) {\n        bt.insert(vals[i]);\n    }\n    cout << \"Final B-Tree structure:\" << endl;\n    bt.printLevels();\n    return 0;\n}",
      "output": "Insert 10\nInsert 20\nInsert 30\nInsert 40\n  [Split] Promoting middle key 20\nInsert 50\nInsert 60\n  [Split] Promoting middle key 40\nInsert 70\nFinal B-Tree structure:\nLevel 0: [20,40] \nLevel 1: [10] [30] [50,60,70] "
    }
  ],
  "problems": [
    {
      "name": "Search in a Binary Search Tree",
      "description": "Foundational search-tree lookup; compare binary branching with multi-way B-Tree key scanning.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/search-in-a-binary-search-tree/"
    },
    {
      "name": "Insert into a Binary Search Tree",
      "description": "Fundamental ordered tree insertion; contrasts with B-Tree proactive node splitting.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/insert-into-a-binary-search-tree/"
    },
    {
      "name": "Practice Questions on B and B+ Trees",
      "description": "Order calculations, node capacity bounds, key promotions, and disk block indexing exercises.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/practice-questions-on-b-and-b-trees/"
    }
  ]
});
