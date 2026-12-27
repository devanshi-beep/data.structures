window.DSA_REGISTER_DS({
  "id": "skip-list",
  "num": 56,
  "category": "F",
  "title": "Skip List",
  "shortDesc": "Layered probabilistic linked list that achieves O(log n) expected search, insert, and delete without complex tree rotations.",
  "intro": {
    "what": "A **Skip List** is a probabilistic data structure built from stacked sorted linked lists. Level 0 holds all elements in order, while each higher level acts as an **express lane** skipping over roughly half the nodes below it.",
    "howItWorks": "Each inserted node flips a fair coin (using `mt19937(42)` here for deterministic output) to pick its height `lvl` up to `MAX_LEVEL`. Searching starts at the header node on the highest active level, steps right while the next key is smaller than `target`, then drops down a level. Because heights decay geometrically, searches, insertions, and deletions run in `O(log n)` expected time.",
    "characteristics": [
      "`O(log n)` expected time for search, insertion, and deletion",
      "Uses **randomization** instead of strict AVL/Red-Black tree rotations",
      "Simple pointer rewiring makes concurrent/lock-free implementations easier than balanced trees",
      "Maintains elements in **sorted order** at level 0 for fast range iteration",
      "Expected extra pointers per node is only `1 / (1 - p) = 2` when `p = 0.5`"
    ],
    "whenUsed": "Use a Skip List when you want a sorted dynamic map or set with simple code, fast range queries, and easy concurrency — such as Redis sorted sets (`ZSET`) and memtables inside LSM-tree storage engines (LevelDB, RocksDB)."
  },
  "algorithms": [
    {
      "name": "Search & Insert (Multi-Level, mt19937(42))",
      "explanation": "Search walks right while `cur->next[lvl]->key < target` and drops downward. Insert records the last node visited on each level in `update[]`, picks a random height via `mt19937(42)`, allocates the new node, and splices its forward pointers into levels `0..newLevel`.",
      "pseudocode": "function insert(key):\n    update = array of size MAX_LEVEL\n    cur = head\n    for lvl = currentLevel down to 0:\n        while cur.next[lvl] != null and cur.next[lvl].key < key:\n            cur = cur.next[lvl]\n        update[lvl] = cur\n    newLvl = randomLevel()\n    node = new Node(key, newLvl)\n    for lvl = 0..newLvl:\n        node.next[lvl] = update[lvl].next[lvl]\n        update[lvl].next[lvl] = node",
      "timeComplexity": "O(log n) expected, O(n) worst",
      "spaceComplexity": "O(n) expected"
    },
    {
      "name": "Delete Node",
      "explanation": "Traces the search path into `update[]` on every active level. If `update[0]->next[0]` matches `key`, unlinks the target node from every level where `update[lvl]->next[lvl] == target`, frees the node, and shrinks `currentLevel` whenever top express lanes become empty.",
      "pseudocode": "function erase(key):\n    update = array of size MAX_LEVEL\n    cur = head\n    for lvl = currentLevel down to 0:\n        while cur.next[lvl] != null and cur.next[lvl].key < key:\n            cur = cur.next[lvl]\n        update[lvl] = cur\n    target = cur.next[0]\n    if target == null or target.key != key: return false\n    for lvl = 0..currentLevel:\n        if update[lvl].next[lvl] != target: break\n        update[lvl].next[lvl] = target.next[lvl]\n    delete target\n    while currentLevel > 0 and head.next[currentLevel] == null:\n        currentLevel--\n    return true",
      "timeComplexity": "O(log n) expected, O(n) worst",
      "spaceComplexity": "O(1) auxiliary"
    }
  ],
  "implementations": [
    {
      "name": "Search & Insert (Multi-Level, mt19937(42))",
      "code": "#include <iostream>\n#include <random>\n#include <vector>\nusing namespace std;\n\nconst int MAX_LEVEL = 6;\n\nstruct SkipNode {\n    int key;\n    vector<SkipNode*> next;\n\n    SkipNode(int k, int level) : key(k), next(level + 1, nullptr) {}\n};\n\nclass SkipList {\n    SkipNode* head;\n    int level;\n    mt19937 rng;\n\n    int randomLevel() {\n        int lvl = 0;\n        while ((rng() & 1) && lvl < MAX_LEVEL - 1) {\n            lvl++;\n        }\n        return lvl;\n    }\n\npublic:\n    SkipList() : head(new SkipNode(-1, MAX_LEVEL - 1)), level(0), rng(42) {}\n\n    ~SkipList() {\n        SkipNode* cur = head;\n        while (cur) {\n            SkipNode* nxt = cur->next[0];\n            delete cur;\n            cur = nxt;\n        }\n    }\n\n    void insert(int key) {\n        vector<SkipNode*> update(MAX_LEVEL, head);\n        SkipNode* cur = head;\n        for (int i = level; i >= 0; i--) {\n            while (cur->next[i] && cur->next[i]->key < key) {\n                cur = cur->next[i];\n            }\n            update[i] = cur;\n        }\n\n        int newLvl = randomLevel();\n        if (newLvl > level) {\n            level = newLvl;\n        }\n\n        SkipNode* node = new SkipNode(key, newLvl);\n        for (int i = 0; i <= newLvl; i++) {\n            node->next[i] = update[i]->next[i];\n            update[i]->next[i] = node;\n        }\n    }\n\n    bool search(int key) const {\n        SkipNode* cur = head;\n        for (int i = level; i >= 0; i--) {\n            while (cur->next[i] && cur->next[i]->key < key) {\n                cur = cur->next[i];\n            }\n        }\n        cur = cur->next[0];\n        return cur != nullptr && cur->key == key;\n    }\n\n    void display() const {\n        for (int i = level; i >= 0; i--) {\n            cout << \"Level \" << i << \": \";\n            SkipNode* cur = head->next[i];\n            while (cur) {\n                cout << cur->key << \" \";\n                cur = cur->next[i];\n            }\n            cout << endl;\n        }\n    }\n};\n\nint main() {\n    SkipList sl;\n    vector<int> vals = {3, 6, 7, 9, 12, 19, 17, 26, 21, 25};\n    for (int i = 0; i < (int)vals.size(); i++) {\n        sl.insert(vals[i]);\n    }\n\n    sl.display();\n    cout << \"Search 19: \" << (sl.search(19) ? \"Found\" : \"Not Found\") << endl;\n    cout << \"Search 15: \" << (sl.search(15) ? \"Found\" : \"Not Found\") << endl;\n    return 0;\n}",
      "output": "Level 1: 6 12 26 \nLevel 0: 3 6 7 9 12 17 19 21 25 26 \nSearch 19: Found\nSearch 15: Not Found"
    },
    {
      "name": "Delete Node",
      "code": "#include <iostream>\n#include <random>\n#include <vector>\nusing namespace std;\n\nconst int MAX_LEVEL = 6;\n\nstruct SkipNode {\n    int key;\n    vector<SkipNode*> next;\n\n    SkipNode(int k, int level) : key(k), next(level + 1, nullptr) {}\n};\n\nclass SkipList {\n    SkipNode* head;\n    int level;\n    mt19937 rng;\n\n    int randomLevel() {\n        int lvl = 0;\n        while ((rng() & 1) && lvl < MAX_LEVEL - 1) {\n            lvl++;\n        }\n        return lvl;\n    }\n\npublic:\n    SkipList() : head(new SkipNode(-1, MAX_LEVEL - 1)), level(0), rng(42) {}\n\n    ~SkipList() {\n        SkipNode* cur = head;\n        while (cur) {\n            SkipNode* nxt = cur->next[0];\n            delete cur;\n            cur = nxt;\n        }\n    }\n\n    void insert(int key) {\n        vector<SkipNode*> update(MAX_LEVEL, head);\n        SkipNode* cur = head;\n        for (int i = level; i >= 0; i--) {\n            while (cur->next[i] && cur->next[i]->key < key) {\n                cur = cur->next[i];\n            }\n            update[i] = cur;\n        }\n\n        int newLvl = randomLevel();\n        if (newLvl > level) level = newLvl;\n\n        SkipNode* node = new SkipNode(key, newLvl);\n        for (int i = 0; i <= newLvl; i++) {\n            node->next[i] = update[i]->next[i];\n            update[i]->next[i] = node;\n        }\n    }\n\n    bool erase(int key) {\n        vector<SkipNode*> update(MAX_LEVEL, nullptr);\n        SkipNode* cur = head;\n        for (int i = level; i >= 0; i--) {\n            while (cur->next[i] && cur->next[i]->key < key) {\n                cur = cur->next[i];\n            }\n            update[i] = cur;\n        }\n\n        SkipNode* target = cur->next[0];\n        if (!target || target->key != key) return false;\n\n        for (int i = 0; i <= level; i++) {\n            if (update[i]->next[i] != target) break;\n            update[i]->next[i] = target->next[i];\n        }\n        delete target;\n\n        while (level > 0 && head->next[level] == nullptr) {\n            level--;\n        }\n        return true;\n    }\n\n    void printBase() const {\n        SkipNode* cur = head->next[0];\n        while (cur) {\n            cout << cur->key << \" \";\n            cur = cur->next[0];\n        }\n        cout << endl;\n    }\n};\n\nint main() {\n    SkipList sl;\n    vector<int> vals = {3, 6, 7, 9, 12, 17, 19, 25};\n    for (int i = 0; i < (int)vals.size(); i++) sl.insert(vals[i]);\n\n    cout << \"Before delete: \";\n    sl.printBase();\n\n    cout << \"Erase 12: \" << (sl.erase(12) ? \"Deleted\" : \"Missing\") << endl;\n    cout << \"Erase 99: \" << (sl.erase(99) ? \"Deleted\" : \"Missing\") << endl;\n    cout << \"Erase 3:  \" << (sl.erase(3) ? \"Deleted\" : \"Missing\") << endl;\n\n    cout << \"After delete:  \";\n    sl.printBase();\n    return 0;\n}",
      "output": "Before delete: 3 6 7 9 12 17 19 25 \nErase 12: Deleted\nErase 99: Missing\nErase 3:  Deleted\nAfter delete:  6 7 9 17 19 25 "
    }
  ],
  "problems": [
    {
      "name": "Design Skiplist",
      "description": "Implement a probabilistic Skip List supporting `search`, `add`, and `erase` in `O(log n)` average time.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-skiplist/"
    },
    {
      "name": "Skip List | Set 3 (Searching and Deletion)",
      "description": "Walk through pointer updates and level pruning while deleting nodes from a multi-level Skip List.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/skip-list-set-3-searching-and-deletion/"
    },
    {
      "name": "Design HashSet",
      "description": "Implement a dynamic set supporting add, contains, and remove operations; compare hash buckets with Skip List lookup.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-hashset/"
    }
  ]
});
