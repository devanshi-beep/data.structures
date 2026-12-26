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
    "scratchCode": "#include <iostream>\n#include <random>\nusing namespace std;\n\nconst int MAX_LVL = 4;\nmt19937 rng(42);  // fixed seed for reproducible levels\n\nstruct Node {\n    int key, val;\n    Node* next[MAX_LVL];\n    Node(int k, int v) {\n        key = k;\n        val = v;\n        for (int i = 0; i < MAX_LVL; i++) next[i] = nullptr;\n    }\n};\n\nNode* head = new Node(-1, -1);\nint curLvl = 0;\n\nint randomLevel() {\n    int lvl = 0;\n    while ((rng() % 2) && lvl + 1 < MAX_LVL) lvl++;\n    return lvl;\n}\n\nNode* search(int key) {\n    Node* cur = head;\n    for (int i = curLvl; i >= 0; i--) {\n        while (cur->next[i] && cur->next[i]->key < key)\n            cur = cur->next[i];\n    }\n    cur = cur->next[0];\n    if (cur && cur->key == key) return cur;\n    return nullptr;\n}\n\nvoid insert(int key, int val) {\n    Node* update[MAX_LVL];\n    Node* cur = head;\n    for (int i = curLvl; i >= 0; i--) {\n        while (cur->next[i] && cur->next[i]->key < key)\n            cur = cur->next[i];\n        update[i] = cur;\n    }\n    cur = cur->next[0];\n    if (cur && cur->key == key) {\n        cur->val = val;  // update existing key\n        return;\n    }\n    int lvl = randomLevel();\n    if (lvl > curLvl) {\n        for (int i = curLvl + 1; i <= lvl; i++) update[i] = head;\n        curLvl = lvl;\n    }\n    Node* node = new Node(key, val);\n    for (int i = 0; i <= lvl; i++) {\n        node->next[i] = update[i]->next[i];\n        update[i]->next[i] = node;\n    }\n}\n\nvoid removeKey(int key) {\n    Node* update[MAX_LVL];\n    Node* cur = head;\n    for (int i = curLvl; i >= 0; i--) {\n        while (cur->next[i] && cur->next[i]->key < key)\n            cur = cur->next[i];\n        update[i] = cur;\n    }\n    cur = cur->next[0];\n    if (!cur || cur->key != key) return;\n\n    for (int i = 0; i <= curLvl; i++) {\n        if (update[i]->next[i] != cur) break;\n        update[i]->next[i] = cur->next[i];\n    }\n    delete cur;\n    while (curLvl > 0 && !head->next[curLvl]) curLvl--;\n}\n\nvoid display() {\n    for (int i = curLvl; i >= 0; i--) {\n        cout << \"L\" << i << \": \";\n        Node* cur = head->next[i];\n        while (cur) {\n            cout << cur->key << \":\" << cur->val;\n            if (cur->next[i]) cout << \" -> \";\n            cur = cur->next[i];\n        }\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    insert(10, 100); insert(20, 200); insert(30, 300);\n    insert(40, 400); insert(50, 500);\n    display();\n\n    Node* f = search(30);\n    cout << \"search(30): \" << (f ? to_string(f->val) : \"not found\") << \"\\n\";\n    cout << \"search(99): \" << (search(99) ? \"found\" : \"not found\") << \"\\n\";\n\n    insert(30, 350);  // update\n    removeKey(20);\n    cout << \"\\nAfter update(30->350) and remove(20):\\n\";\n    display();\n    return 0;\n}",
    "scratchOutput": "L1: 20:200 -> 50:500\nL0: 10:100 -> 20:200 -> 30:300 -> 40:400 -> 50:500\nsearch(30): 300\nsearch(99): not found\n\nAfter update(30->350) and remove(20):\nL1: 50:500\nL0: 10:100 -> 30:350 -> 40:400 -> 50:500",
    "codeSections": [
      {
        "title": "struct Node & mt19937(42)",
        "explanation": "Each node stores `next[MAX_LVL]` express-lane pointers; a seeded `mt19937` makes node heights reproducible."
      },
      {
        "title": "search(key)",
        "explanation": "Starts at the highest level `curLvl`, walks right while `next->key < key`, then drops one level down."
      },
      {
        "title": "insert(key, val)",
        "explanation": "Records predecessors in `update[]`, updates value if key exists, or links a new node up to `randomLevel()`."
      },
      {
        "title": "removeKey(key)",
        "explanation": "Bypasses the target node on every level where it appears, frees it, and shrinks empty top levels."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL does not contain a Skip List. `std::map` and `std::set` provide ordered associative containers backed by deterministic **Red-Black Trees**.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Get expected `O(log n)` search, insert, and delete on sorted data using simple linked lists instead of complex tree rotations.",
      "approach": [
        "Maintain a sorted base linked list at level `0`, plus sparser express lanes at levels `1..MAX_LVL-1`.",
        "Use a fixed seed `mt19937 rng(42)` and flip a coin in `randomLevel()` so output is deterministic.",
        "Always search top-down: move right until the next key would overshoot, then drop down a level.",
        "Save the last node visited at each level into `update[i]` so `insert` and `removeKey` can splice pointers cleanly."
      ],
      "explanation": [
        {
          "line": "while ((rng() % 2) && lvl + 1 < MAX_LVL) lvl++;",
          "note": "Promotes a node to the next express lane with 50% probability."
        },
        {
          "line": "update[i] = cur;",
          "note": "Stores the exact predecessor at level `i` right before dropping to level `i - 1`."
        },
        {
          "line": "if (cur && cur->key == key) { cur->val = val; return; }",
          "note": "Handles key updates cleanly in `insert` without creating duplicate nodes."
        },
        {
          "line": "while (curLvl > 0 && !head->next[curLvl]) curLvl--;",
          "note": "Trims unused top express lanes after deleting nodes."
        }
      ],
      "dryRun": [
        {
          "step": "insert 10..50",
          "detail": "With seed `42`, keys `20` and `50` get promoted to `L1`; all 5 sit on `L0`."
        },
        {
          "step": "search(30)",
          "detail": "On `L1`, moves to `20`, drops to `L0`, steps to `30` -> returns `300`."
        },
        {
          "step": "insert(30, 350)",
          "detail": "Finds existing key `30` and updates its value in place to `350`."
        },
        {
          "step": "removeKey(20)",
          "detail": "Unlinks `20` from both `L1` and `L0`, leaving `L1: 50:500`."
        }
      ],
      "timeComplexity": "Search / Insert / Update / Delete: `O(log n)` expected (`O(n)` worst-case) | Display: `O(n)` | Space: `O(n)` expected"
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
