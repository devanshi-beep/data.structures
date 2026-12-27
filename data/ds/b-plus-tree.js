window.DSA_REGISTER_DS({
  "id": "b-plus-tree",
  "num": 55,
  "category": "F",
  "title": "B+ Tree",
  "shortDesc": "Database-friendly variant of B-Tree where all records live in linked leaf nodes for blazing-fast range scans and higher fan-out.",
  "intro": {
    "what": "A **B+ Tree** is a balanced multi-way search tree similar to a B-Tree, except **all actual data keys/records reside exclusively in leaf nodes**, while internal nodes hold only routing keys. Adjacent leaves are linked together as a sequential linked list.",
    "howItWorks": "Because internal nodes omit data pointers, they fit far more routing keys per disk page (higher fan-out and shorter height). On a leaf split, the right leaf keeps a **copy** of the separator key, and that separator is copied upward into the parent. Range queries `[lo, hi]` descend to the leaf containing `lo` and then simply follow `next` leaf pointers until keys exceed `hi`.",
    "characteristics": [
      "Internal nodes store **routing keys only**, maximizing page fan-out",
      "All records live in **leaf nodes**, so every search traverses the exact same height",
      "Leaves are connected via `next` pointers for fast sequential and `BETWEEN` range scans",
      "Leaf splits **copy** the middle key upward; internal splits **push** the middle key upward",
      "Standard index structure in relational databases (MySQL InnoDB, PostgreSQL, SQLite)"
    ],
    "whenUsed": "Use a B+ Tree whenever you need disk-backed indexing with both fast point lookups and efficient ordered range scans (such as SQL `WHERE id BETWEEN a AND b` or `ORDER BY` queries)."
  },
  "algorithms": [
    {
      "name": "Insert with Leaf Splitting & Linked Scan",
      "explanation": "Descends to the target leaf node and inserts the key in sorted order. If a leaf overflows beyond `maxKeys`, split it into left and right leaves, link `left->next = right`, and **copy** `right->keys[0]` up to the parent. If an internal node overflows, **push** its middle key upward without keeping it in either child.",
      "pseudocode": "function insert(key):\n    result = insertRec(root, key)\n    if result indicates split (promotedKey, rightNode):\n        root = new InternalNode(keys=[promotedKey], children=[root, rightNode])\n\nfunction splitLeaf(leaf):\n    right = new Leaf()\n    move upper half of leaf.keys to right\n    right.next = leaf.next; leaf.next = right\n    return (right.keys[0], right) // copy separator up",
      "timeComplexity": "O(log_B n)",
      "spaceComplexity": "O(log_B n) recursion stack"
    },
    {
      "name": "Search & Range Query",
      "explanation": "Point search routes through internal nodes until reaching the unique leaf that can hold `target`, then scans the leaf. Range query `[lo, hi]` descends once to the leaf for `lo`, collects all keys `>= lo` and `<= hi`, and walks `leaf = leaf->next` until a key exceeds `hi` or the leaf list ends.",
      "pseudocode": "function findLeaf(node, key):\n    while not node.isLeaf:\n        i = first index where key < node.keys[i] (or node.n)\n        node = node.children[i]\n    return node\n\nfunction rangeQuery(lo, hi):\n    leaf = findLeaf(root, lo)\n    result = []\n    while leaf != null:\n        for k in leaf.keys:\n            if k > hi: return result\n            if k >= lo: result.append(k)\n        leaf = leaf.next\n    return result",
      "timeComplexity": "O(log_B n + k) where k is output size",
      "spaceComplexity": "O(1) auxiliary (excluding result)"
    }
  ],
  "implementations": [
    {
      "name": "Insert with Leaf Splitting & Linked Scan",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nconst int MAX_KEYS = 3; // Order 4 B+ Tree\n\nstruct BPlusNode {\n    bool leaf;\n    vector<int> keys;\n    vector<BPlusNode*> child;\n    BPlusNode* next;\n\n    BPlusNode(bool isLeaf) : leaf(isLeaf), next(nullptr) {}\n};\n\nclass BPlusTree {\n    BPlusNode* root;\n\n    struct SplitResult {\n        bool didSplit;\n        int upKey;\n        BPlusNode* right;\n    };\n\n    SplitResult insertRec(BPlusNode* node, int key) {\n        if (node->leaf) {\n            int pos = 0;\n            while (pos < (int)node->keys.size() && node->keys[pos] < key) pos++;\n            node->keys.insert(node->keys.begin() + pos, key);\n\n            if ((int)node->keys.size() <= MAX_KEYS) {\n                return {false, 0, nullptr};\n            }\n\n            int mid = (int)node->keys.size() / 2;\n            BPlusNode* right = new BPlusNode(true);\n            for (int i = mid; i < (int)node->keys.size(); i++) {\n                right->keys.push_back(node->keys[i]);\n            }\n            node->keys.resize(mid);\n            right->next = node->next;\n            node->next = right;\n            return {true, right->keys[0], right}; // copy key up\n        }\n\n        int i = 0;\n        while (i < (int)node->keys.size() && key >= node->keys[i]) i++;\n        SplitResult res = insertRec(node->child[i], key);\n        if (!res.didSplit) return {false, 0, nullptr};\n\n        node->keys.insert(node->keys.begin() + i, res.upKey);\n        node->child.insert(node->child.begin() + i + 1, res.right);\n\n        if ((int)node->keys.size() <= MAX_KEYS) {\n            return {false, 0, nullptr};\n        }\n\n        int mid = (int)node->keys.size() / 2;\n        int promote = node->keys[mid];\n        BPlusNode* right = new BPlusNode(false);\n        for (int j = mid + 1; j < (int)node->keys.size(); j++) {\n            right->keys.push_back(node->keys[j]);\n        }\n        for (int j = mid + 1; j < (int)node->child.size(); j++) {\n            right->child.push_back(node->child[j]);\n        }\n        node->keys.resize(mid);\n        node->child.resize(mid + 1);\n        return {true, promote, right}; // push key up\n    }\n\n    void freeTree(BPlusNode* node) {\n        if (!node) return;\n        for (int i = 0; i < (int)node->child.size(); i++) {\n            freeTree(node->child[i]);\n        }\n        delete node;\n    }\n\npublic:\n    BPlusTree() : root(new BPlusNode(true)) {}\n    ~BPlusTree() { freeTree(root); }\n\n    void insert(int key) {\n        SplitResult res = insertRec(root, key);\n        if (res.didSplit) {\n            BPlusNode* newRoot = new BPlusNode(false);\n            newRoot->keys.push_back(res.upKey);\n            newRoot->child.push_back(root);\n            newRoot->child.push_back(res.right);\n            root = newRoot;\n        }\n    }\n\n    void printLeaves() const {\n        BPlusNode* cur = root;\n        while (!cur->leaf) cur = cur->child[0];\n        cout << \"Linked leaves: \";\n        while (cur) {\n            cout << \"[\";\n            for (int i = 0; i < (int)cur->keys.size(); i++) {\n                if (i > 0) cout << \",\";\n                cout << cur->keys[i];\n            }\n            cout << \"]\";\n            if (cur->next) cout << \" -> \";\n            cur = cur->next;\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    BPlusTree tree;\n    vector<int> vals = {10, 20, 5, 15, 25, 30, 35, 12, 18};\n    for (int i = 0; i < (int)vals.size(); i++) {\n        tree.insert(vals[i]);\n    }\n    tree.printLeaves();\n    return 0;\n}",
      "output": "Linked leaves: [5,10,12] -> [15,18,20] -> [25,30,35]"
    },
    {
      "name": "Search & Range Query",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nconst int MAX_KEYS = 3;\n\nstruct BPlusNode {\n    bool leaf;\n    vector<int> keys;\n    vector<BPlusNode*> child;\n    BPlusNode* next;\n\n    BPlusNode(bool isLeaf) : leaf(isLeaf), next(nullptr) {}\n};\n\nclass BPlusTree {\n    BPlusNode* root;\n\n    struct SplitResult {\n        bool didSplit;\n        int upKey;\n        BPlusNode* right;\n    };\n\n    SplitResult insertRec(BPlusNode* node, int key) {\n        if (node->leaf) {\n            int pos = 0;\n            while (pos < (int)node->keys.size() && node->keys[pos] < key) pos++;\n            node->keys.insert(node->keys.begin() + pos, key);\n            if ((int)node->keys.size() <= MAX_KEYS) return {false, 0, nullptr};\n\n            int mid = (int)node->keys.size() / 2;\n            BPlusNode* right = new BPlusNode(true);\n            for (int i = mid; i < (int)node->keys.size(); i++) right->keys.push_back(node->keys[i]);\n            node->keys.resize(mid);\n            right->next = node->next;\n            node->next = right;\n            return {true, right->keys[0], right};\n        }\n\n        int i = 0;\n        while (i < (int)node->keys.size() && key >= node->keys[i]) i++;\n        SplitResult res = insertRec(node->child[i], key);\n        if (!res.didSplit) return {false, 0, nullptr};\n\n        node->keys.insert(node->keys.begin() + i, res.upKey);\n        node->child.insert(node->child.begin() + i + 1, res.right);\n        if ((int)node->keys.size() <= MAX_KEYS) return {false, 0, nullptr};\n\n        int mid = (int)node->keys.size() / 2;\n        int promote = node->keys[mid];\n        BPlusNode* right = new BPlusNode(false);\n        for (int j = mid + 1; j < (int)node->keys.size(); j++) right->keys.push_back(node->keys[j]);\n        for (int j = mid + 1; j < (int)node->child.size(); j++) right->child.push_back(node->child[j]);\n        node->keys.resize(mid);\n        node->child.resize(mid + 1);\n        return {true, promote, right};\n    }\n\n    BPlusNode* findLeaf(int key) const {\n        BPlusNode* cur = root;\n        while (!cur->leaf) {\n            int i = 0;\n            while (i < (int)cur->keys.size() && key >= cur->keys[i]) i++;\n            cur = cur->child[i];\n        }\n        return cur;\n    }\n\n    void freeTree(BPlusNode* node) {\n        if (!node) return;\n        for (int i = 0; i < (int)node->child.size(); i++) freeTree(node->child[i]);\n        delete node;\n    }\n\npublic:\n    BPlusTree() : root(new BPlusNode(true)) {}\n    ~BPlusTree() { freeTree(root); }\n\n    void insert(int key) {\n        SplitResult res = insertRec(root, key);\n        if (res.didSplit) {\n            BPlusNode* newRoot = new BPlusNode(false);\n            newRoot->keys.push_back(res.upKey);\n            newRoot->child.push_back(root);\n            newRoot->child.push_back(res.right);\n            root = newRoot;\n        }\n    }\n\n    bool search(int key) const {\n        BPlusNode* leaf = findLeaf(key);\n        for (int i = 0; i < (int)leaf->keys.size(); i++) {\n            if (leaf->keys[i] == key) return true;\n        }\n        return false;\n    }\n\n    vector<int> rangeQuery(int lo, int hi) const {\n        vector<int> out;\n        BPlusNode* leaf = findLeaf(lo);\n        while (leaf) {\n            for (int i = 0; i < (int)leaf->keys.size(); i++) {\n                int k = leaf->keys[i];\n                if (k > hi) return out;\n                if (k >= lo) out.push_back(k);\n            }\n            leaf = leaf->next;\n        }\n        return out;\n    }\n};\n\nint main() {\n    BPlusTree tree;\n    vector<int> vals = {5, 10, 12, 15, 18, 20, 25, 30, 35, 40};\n    for (int i = 0; i < (int)vals.size(); i++) tree.insert(vals[i]);\n\n    cout << \"Search 18: \" << (tree.search(18) ? \"Found\" : \"Not Found\") << endl;\n    cout << \"Search 22: \" << (tree.search(22) ? \"Found\" : \"Not Found\") << endl;\n\n    vector<int> res = tree.rangeQuery(12, 30);\n    cout << \"Range [12, 30]: \";\n    for (int i = 0; i < (int)res.size(); i++) cout << res[i] << \" \";\n    cout << endl;\n    return 0;\n}",
      "output": "Search 18: Found\nSearch 22: Not Found\nRange [12, 30]: 12 15 18 20 25 30 "
    }
  ],
  "problems": [
    {
      "name": "Range Sum of BST",
      "description": "Collect and sum ordered keys falling inside `[low, high]`; illustrates why B+ Tree linked leaves excel at range queries.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/range-sum-of-bst/"
    },
    {
      "name": "Insertion in a B+ Tree",
      "description": "Walk through leaf overflow handling, key copying, internal splits, and leaf pointer linking.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/insertion-in-a-b-tree/"
    },
    {
      "name": "Practice Questions on B and B+ Trees",
      "description": "Exam-style questions on B+ Tree fan-out, leaf capacity, and sequential scan cost.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/practice-questions-on-b-and-b-trees/"
    }
  ]
});
