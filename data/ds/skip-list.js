window.DSA_REGISTER_DS({
  "id": "skip-list",
  "num": 56,
  "category": "F",
  "title": "Skip List",
  "shortDesc": "Probabilistic multi-level linked list achieving expected O(log n) search, insert, and delete without tree rotations.",
  "parentRelationship": "Probabilistic counterpart to **AVL Trees** (#24) and **Red-Black Trees** (#25), built by layering express-lane forward pointers on top of a sorted **Singly Linked List** (#6).",
  "tags": [
    "Probabilistic",
    "Sorted List",
    "Lock-Free Friendly",
    "O(log n) Expected",
    "Redis"
  ],
  "intro": {
    "what": "A **Skip List** is a layered sorted linked list where each node randomly promotes itself into higher express lanes with probability `p` (typically `0.5`). Searching begins at the highest lane and drops down a level whenever the next key overshoots the target.",
    "purpose": "To match the `O(log n)` expected speed of balanced binary search trees using simple pointer rewiring instead of complex rotations and color flips.",
    "whyDeveloped": "Invented by William Pugh in 1989 as a simpler, faster-to-implement alternative to AVL/Red-Black trees that also handles concurrent multi-threaded updates much more gracefully.",
    "problemSolved": "Eliminates `O(n)` linear traversal of sorted linked lists and avoids global rebalancing locks required during BST rotations.",
    "whereUsed": [
      "Redis Sorted Sets (`ZSET`)",
      "LevelDB / RocksDB in-memory MemTable",
      "Apache Lucene posting lists",
      "Concurrent lock-free sorted maps (e.g., Java `ConcurrentSkipListMap`)"
    ],
    "whenToUse": [
      "You want sorted ordered CRUD with simple, rotation-free code",
      "High concurrency where local pointer updates beat whole-subtree rotations",
      "Fast sequential range scans along level `0`"
    ],
    "whenToAvoid": [
      "Strict deterministic worst-case `O(log n)` is mandatory (use AVL or Red-Black Tree)",
      "Memory is tight (extra forward pointers increase overhead vs compact arrays)",
      "Ordering isn't needed (Hash Map is `O(1)`)"
    ]
  },
  "internalWorking": {
    "overview": "Level `0` contains every element in sorted order. Each element independently flips a biased coin (`p = 0.5`) to decide its tower height `newLvl` (up to `MAX_LEVEL`). Searches start at `header` on `currentLevel`, step right while `forward[lvl]->key < target`, and drop down until reaching level `0`.",
    "memoryLayout": "Non-contiguous heap nodes; each node stores `(key, value)` plus a `forward` vector of length `level + 1`. A sentinel `header` node holds `MAX_LEVEL + 1` pointers.",
    "organization": "Tower hierarchy where every level `L` is a subsequence of level `L - 1`. Expected number of nodes at level `L` is `n · p^L`.",
    "accessMechanism": "Top-down staircase walk from `(header, currentLevel)` down to level `0`, recording predecessor nodes into `update[lvl]` for inserts and deletes.",
    "properties": [
      "Expected search, insert, and delete time is `O(log n)` with high probability",
      "No rotations, color bits, or parent pointers needed",
      "Average number of forward pointers per node for `p = 0.5` is `1 / (1 - p) = 2`",
      "Deterministic PRNG seed (`std::mt19937(42)`) ensures reproducible debugging/testing",
      "Worst-case time is `O(n)` if all coin flips fail or saturate, though astronomically unlikely"
    ],
    "allocation": "Individual heap allocations per node; destructor walks strictly along `forward[0]` once to free every node including `header`.",
    "pointersRefs": "Each node stores forward pointers for levels `0..nodeLevel`; `update[]` temporarily stores the rightmost predecessor at each level during mutations.",
    "diagram": "L2: header --------------------------> 30 ------------> null\nL1: header ---------> 20 ------------> 30 --------> 50 -> null\nL0: header -> 10 ---> 20 ---> 25 ----> 30 -> 40 --> 50 -> null\n\nSearch(25): L2 (header->30 overshoot, drop) -> L1 (20->30 overshoot, drop)\n            -> L0 (20->25 FOUND!)"
  },
  "crud": {
    "create": {
      "summary": "Locate predecessors in `update[]`, flip coin for tower height `newLvl`, and splice pointers across levels `0..newLvl`.",
      "details": [
        "Updates value in place if the key already exists (upsert)",
        "Raises `currentLevel` and points new `update[lvl]` slots to `header` if `newLvl > currentLevel`"
      ]
    },
    "read": {
      "summary": "Walk express lanes top-down and finish on level `0` in expected `O(log n)`.",
      "details": [
        "`search(key)` skips half of remaining nodes per level on average",
        "Range scans drop to `lo` once and follow `forward[0]`"
      ]
    },
    "update": {
      "summary": "Descend to the matching node and update `cur->value` directly in expected `O(log n)`.",
      "details": [
        "No pointer rewiring needed when modifying payload only",
        "Key changes require `remove(oldKey)` + `insert(newKey, val)`"
      ]
    },
    "deleteOp": {
      "summary": "Populate `update[]`, unlink `cur` across every level it participates in, free memory, and trim empty top levels.",
      "details": [
        "Breaks early as soon as `update[lvl]->forward[lvl] != cur`",
        "Decrements `currentLevel` while `header->forward[currentLevel] == nullptr`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "SkipList sl;",
        "state": "header -> null (size=0, level=0)"
      },
      {
        "step": "2",
        "operation": "insert(10:100..50:500) [seed=42]",
        "state": "multi-level towers built with deterministic mt19937(42)"
      },
      {
        "step": "3",
        "operation": "search(30), search(99)",
        "state": "30: 300, 99: miss"
      },
      {
        "step": "4",
        "operation": "update(30, 350)",
        "state": "node 30 updated in place across all its lane references"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "node 20 unlinked from all lanes and freed (size=4)"
      },
      {
        "step": "6",
        "operation": "insert(25, 60, 5)",
        "state": "L0 contains sorted keys 5,10,25,30,40,50,60 (size=7)"
      }
    ],
    "specialCases": {
      "summary": "Randomized heights trade strict worst-case bounds for dramatic implementation simplicity.",
      "limitations": [
        {
          "title": "Worst-case O(n) pathological coin flips",
          "explanation": "If every insert receives level `0`, the skip list degrades into a singly linked list.",
          "workaround": "For adversarial inputs use a cryptographically seeded RNG or switch to an AVL/Red-Black Tree.",
          "complexity": "O(n) worst"
        },
        {
          "title": "Poor CPU cache locality",
          "explanation": "Nodes are scattered on the heap, causing pointer-chasing cache misses.",
          "workaround": "Use B-Trees/B+ Trees or unrolled skip lists for cache-critical workloads.",
          "complexity": "O(log n)"
        },
        {
          "title": "MAX_LEVEL cap",
          "explanation": "Fixed `MAX_LEVEL = 6` works well up to `2^6 = 64` nodes; larger sets accumulate too many nodes on top lane.",
          "workaround": "Set `MAX_LEVEL ≈ log_{1/p}(expected_max_n)` (e.g., `16–32` for millions of items).",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <limits>\n#include <random>\n#include <vector>\n\nclass SkipList {\nprivate:\n    static const int MAX_LEVEL = 6;\n\n    struct Node {\n        int key;\n        int value;\n        std::vector<Node*> forward;\n\n        Node(int k, int v, int level)\n            : key(k), value(v), forward(level + 1, nullptr) {}\n    };\n\n    Node* header;\n    int currentLevel;\n    int count;\n    std::mt19937 rng;\n    std::bernoulli_distribution coin;\n\n    int randomLevel() {\n        int lvl = 0;\n        while (lvl < MAX_LEVEL && coin(rng)) {\n            ++lvl;\n        }\n        return lvl;\n    }\n\npublic:\n    SkipList()\n        : header(new Node(std::numeric_limits<int>::min(), 0, MAX_LEVEL)),\n          currentLevel(0),\n          count(0),\n          rng(42),       // deterministic seed for reproducible output\n          coin(0.5) {}\n\n    ~SkipList() {\n        Node* cur = header;\n        while (cur) {\n            Node* nxt = cur->forward[0];\n            delete cur;\n            cur = nxt;\n        }\n    }\n\n    SkipList(const SkipList&) = delete;\n    SkipList& operator=(const SkipList&) = delete;\n\n    bool empty() const { return count == 0; }\n    int size() const { return count; }\n\n    // READ: expected O(log n) search\n    bool search(int key, int& outValue) const {\n        Node* cur = header;\n        for (int lvl = currentLevel; lvl >= 0; --lvl) {\n            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {\n                cur = cur->forward[lvl];\n            }\n        }\n        cur = cur->forward[0];\n        if (cur && cur->key == key) {\n            outValue = cur->value;\n            return true;\n        }\n        return false;\n    }\n\n    // CREATE / UPSERT: expected O(log n)\n    void insert(int key, int value) {\n        std::vector<Node*> update(MAX_LEVEL + 1, nullptr);\n        Node* cur = header;\n\n        for (int lvl = currentLevel; lvl >= 0; --lvl) {\n            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {\n                cur = cur->forward[lvl];\n            }\n            update[lvl] = cur;\n        }\n\n        cur = cur->forward[0];\n        if (cur && cur->key == key) {\n            cur->value = value; // update existing\n            return;\n        }\n\n        int newLvl = randomLevel();\n        if (newLvl > currentLevel) {\n            for (int lvl = currentLevel + 1; lvl <= newLvl; ++lvl) {\n                update[lvl] = header;\n            }\n            currentLevel = newLvl;\n        }\n\n        Node* node = new Node(key, value, newLvl);\n        for (int lvl = 0; lvl <= newLvl; ++lvl) {\n            node->forward[lvl] = update[lvl]->forward[lvl];\n            update[lvl]->forward[lvl] = node;\n        }\n        ++count;\n    }\n\n    // UPDATE: expected O(log n)\n    bool update(int key, int newValue) {\n        Node* cur = header;\n        for (int lvl = currentLevel; lvl >= 0; --lvl) {\n            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {\n                cur = cur->forward[lvl];\n            }\n        }\n        cur = cur->forward[0];\n        if (cur && cur->key == key) {\n            cur->value = newValue;\n            return true;\n        }\n        return false;\n    }\n\n    // DELETE: expected O(log n)\n    bool remove(int key) {\n        std::vector<Node*> update(MAX_LEVEL + 1, nullptr);\n        Node* cur = header;\n\n        for (int lvl = currentLevel; lvl >= 0; --lvl) {\n            while (cur->forward[lvl] && cur->forward[lvl]->key < key) {\n                cur = cur->forward[lvl];\n            }\n            update[lvl] = cur;\n        }\n\n        cur = cur->forward[0];\n        if (!cur || cur->key != key) return false;\n\n        for (int lvl = 0; lvl <= currentLevel; ++lvl) {\n            if (update[lvl]->forward[lvl] != cur) break;\n            update[lvl]->forward[lvl] = cur->forward[lvl];\n        }\n        delete cur;\n        --count;\n\n        while (currentLevel > 0 && header->forward[currentLevel] == nullptr) {\n            --currentLevel;\n        }\n        return true;\n    }\n\n    void displayLevels() const {\n        if (count == 0) {\n            std::cout << \"(empty skip list)\\n\";\n            return;\n        }\n        for (int lvl = currentLevel; lvl >= 0; --lvl) {\n            std::cout << \"  L\" << lvl << \": \";\n            Node* cur = header->forward[lvl];\n            while (cur) {\n                std::cout << cur->key << \":\" << cur->value;\n                cur = cur->forward[lvl];\n                if (cur) std::cout << \" -> \";\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nint main() {\n    SkipList sl;\n    std::cout << \"Empty Skip List? \" << (sl.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Insert 10, 20, 30, 40, 50\n    sl.insert(10, 100);\n    sl.insert(20, 200);\n    sl.insert(30, 300);\n    sl.insert(40, 400);\n    sl.insert(50, 500);\n    std::cout << \"After inserting 10..50 (size=\" << sl.size() << \"):\\n\";\n    sl.displayLevels();\n\n    // Search\n    int val = 0;\n    std::cout << \"search(30): \" << (sl.search(30, val) ? std::to_string(val) : \"miss\") << \"\\n\";\n    std::cout << \"search(99): \" << (sl.search(99, val) ? std::to_string(val) : \"miss\") << \"\\n\";\n\n    // Update 30 -> value 350\n    sl.update(30, 350);\n    std::cout << \"After update(30, 350):\\n\";\n    sl.displayLevels();\n\n    // Delete 20\n    sl.remove(20);\n    std::cout << \"After remove(20) (size=\" << sl.size() << \"):\\n\";\n    sl.displayLevels();\n\n    // Insert extra keys to show multi-level express lanes\n    sl.insert(25, 250);\n    sl.insert(60, 600);\n    sl.insert(5, 50);\n    std::cout << \"After inserting 25, 60, 5 (size=\" << sl.size() << \"):\\n\";\n    sl.displayLevels();\n\n    return 0;\n}\n",
    "scratchOutput": "Empty Skip List? yes\nAfter inserting 10..50 (size=5):\n  L5: 40:400\n  L4: 40:400\n  L3: 40:400\n  L2: 40:400\n  L1: 20:200 -> 40:400 -> 50:500\n  L0: 10:100 -> 20:200 -> 30:300 -> 40:400 -> 50:500\nsearch(30): 300\nsearch(99): miss\nAfter update(30, 350):\n  L5: 40:400\n  L4: 40:400\n  L3: 40:400\n  L2: 40:400\n  L1: 20:200 -> 40:400 -> 50:500\n  L0: 10:100 -> 20:200 -> 30:350 -> 40:400 -> 50:500\nAfter remove(20) (size=4):\n  L5: 40:400\n  L4: 40:400\n  L3: 40:400\n  L2: 40:400\n  L1: 40:400 -> 50:500\n  L0: 10:100 -> 30:350 -> 40:400 -> 50:500\nAfter inserting 25, 60, 5 (size=7):\n  L5: 40:400\n  L4: 40:400\n  L3: 40:400\n  L2: 40:400\n  L1: 40:400 -> 50:500 -> 60:600\n  L0: 5:50 -> 10:100 -> 25:250 -> 30:350 -> 40:400 -> 50:500 -> 60:600",
    "codeSections": [
      {
        "title": "Constructor & randomLevel()",
        "explanation": "Allocates sentinel `header` with `INT_MIN` key and initializes deterministic `std::mt19937(42)` + Bernoulli(0.5)."
      },
      {
        "title": "insert(key, value)",
        "explanation": "Captures predecessor nodes at every level into `update[]`, then splices the new node's tower in one pass."
      },
      {
        "title": "remove(key)",
        "explanation": "Unlinks the node bottom-up until it no longer appears, frees it, and shrinks empty upper lanes."
      },
      {
        "title": "~SkipList()",
        "explanation": "Iterates solely along `forward[0]` to safely delete every node (including `header`) with zero leaks."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not contain a Skip List. `std::map` and `std::set` provide ordered associative containers backed by deterministic **Red-Black Trees**.",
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
        "why": "Creates only the sentinel header node."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1) avg",
        "why": "Expected tower height is `2` for `p=0.5`; predecessor search takes expected `O(log n)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Express lanes halve remaining distance per level on average."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No O(1) random index; access is by key lookup (rank augmentable with span counts)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Searches for key and modifies `cur->value` in place."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Finds predecessors into `update[]` and unlinks node from its tower."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear walk along base level `forward[0]` yields sorted order."
      }
    ],
    "note": "All `O(n)` worst cases require exponentially unlikely coin-flip streaks. Space is expected **O(n)** (`2n` pointers on average for `p = 0.5`)."
  },
  "practicalUses": {
    "realWorld": [
      "Redis Sorted Sets (`ZSET`) for leaderboards and range queries",
      "LevelDB & RocksDB concurrent in-memory MemTables",
      "Apache Lucene inverted-index skip pointers",
      "Lock-free concurrent ordered maps"
    ],
    "programming": [
      "Ordered dictionaries without writing Red-Black rotations",
      "Concurrent sorted indexes requiring minimal locking scope",
      "Range-queryable in-memory caches"
    ],
    "competitive": [
      "Alternative to balanced BSTs when order statistics (`span` counts) are needed",
      "Clean implementation for custom sorted containers"
    ],
    "interviews": [
      "LeetCode 1206: Design Skiplist",
      "Why Redis uses a Skip List instead of a Red-Black Tree for `ZSET`",
      "Expected time/space derivation using geometric distribution"
    ],
    "algorithms": [
      "Probabilistic balancing via geometric level promotion",
      "Finger search from last accessed node",
      "Indexed skip list for `O(log n)` k-th element"
    ],
    "problems": [
      "LeetCode 1206: Design Skiplist",
      "Implement Redis-style `ZRANGEBYSCORE` using a Skip List",
      "Augment Skip List with `span` counts for `O(log n)` rank queries"
    ]
  }
});
