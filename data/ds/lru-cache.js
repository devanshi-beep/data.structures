window.DSA_REGISTER_DS({
  "id": "lru-cache",
  "num": 60,
  "category": "F",
  "title": "LRU Cache",
  "shortDesc": "O(1) bounded cache evicting the Least Recently Used entry by combining a Hash Map with a Doubly Linked List.",
  "parentRelationship": "Hybrid composition of **Hash Map** (#16) for `O(1)` key lookup and **Doubly Linked List** (#7) for `O(1)` recency reordering. Companion to **LFU Cache** (#61).",
  "tags": [
    "Caching",
    "O(1) All Ops",
    "Hash Map + DLL",
    "Eviction Policy",
    "System Design"
  ],
  "intro": {
    "what": "An **LRU (Least Recently Used) Cache** stores up to `capacity` key-value pairs and guarantees **O(1)** average `get`, `put`, and `erase`. When full, it automatically evicts whichever entry has gone untouched the longest.",
    "purpose": "To exploit temporal locality: data accessed recently is likely to be accessed again soon, so keeping hot entries in fast memory boosts hit rates.",
    "whyDeveloped": "Used since early virtual-memory paging systems (approximate LRU / Clock) to decide which page frames stay in RAM when memory fills up.",
    "problemSolved": "A plain hash map cannot track access order; a plain queue/list cannot look up or reposition arbitrary keys in `O(1)`. Pairing both achieves `O(1)` for every operation simultaneously.",
    "whereUsed": [
      "CPU/OS page replacement and buffer pool managers (InnoDB, PostgreSQL)",
      "In-memory application caches (Redis `allkeys-lru`, Memcached)",
      "Browser caches, DNS resolver caches, and CDN edge nodes"
    ],
    "whenToUse": [
      "Recent accesses strongly predict near-future accesses (temporal locality)",
      "Fixed memory capacity requires deterministic `O(1)` eviction",
      "Classic coding-interview and production caching scenarios"
    ],
    "whenToAvoid": [
      "One-time sequential scans flush the entire cache (scan resistance favors LRU-K / LFU / ARC)",
      "Frequency matters more than recency (use **LFU Cache** #61)",
      "Multi-threaded hotspots without sharding (single global DLL lock becomes a bottleneck)"
    ]
  },
  "internalWorking": {
    "overview": "A hash map maps `key -> Node*` directly into a doubly linked list bounded by sentinel `head` (MRU side) and `tail` (LRU side) nodes. Every `get` or `put` hit unlinks the node and re-inserts it right after `head` in `O(1)`. On overflow, the node immediately before `tail` is evicted and erased from both structures.",
    "memoryLayout": "Heap-allocated DLL nodes containing `(key, value, prev, next)` referenced by pointers stored inside an `std::unordered_map<int, Node*>`.",
    "organization": "Strict recency invariant: `head->next` is ALWAYS the most recently used entry; `tail->prev` is ALWAYS the least recently used entry.",
    "accessMechanism": "Hash map lookup finds `Node*` in `O(1)` average time; pointer splicing moves it to `head->next` in exactly four pointer assignments.",
    "properties": [
      "Sentinel `head` and `tail` nodes eliminate every null-pointer boundary check",
      "Node stores `key` as well as `value` so eviction can call `map.erase(lru->key)` in `O(1)`",
      "Memory size is strictly bounded by `capacity` entries",
      "`capacity == 0` guard prevents evicting from an empty list",
      "All operations (`get`, `put`, `erase`) run in `O(1)` average time"
    ],
    "allocation": "One heap node per cached item plus two permanent sentinels freed in `~LRUCache()`.",
    "pointersRefs": "Hash map stores raw owning-equivalent `Node*` pointers; DLL owns ordering via `prev`/`next` pointers.",
    "diagram": "capacity = 3\n\nmap: { 30->N30, 10->N10, 20->N20 }\n\nhead <-> [30:300] <-> [10:100] <-> [20:200] <-> tail\n           (MRU)                     (LRU)\n\nput(40, 400): evict tail->prev (20:200), erase 20 from map, add [40:400] at head:\nhead <-> [40:400] <-> [30:300] <-> [10:100] <-> tail"
  },
  "crud": {
    "create": {
      "summary": "Allocate a new node, insert at `head->next`, and record `map[key] = node` (evicting `tail->prev` if full).",
      "details": [
        "Guarded cleanly when `capacity == 0`",
        "Eviction removes `lru->key` from `map` before deleting `lru`"
      ]
    },
    "read": {
      "summary": "`get(key)` looks up `Node*` in `map`, promotes it to MRU (`moveToFront`), and returns `value` (or `-1` on miss).",
      "details": [
        "Read-only `contains(key)` peeks without altering recency order"
      ]
    },
    "update": {
      "summary": "`put(key, value)` on an existing key overwrites `node->value` in place and promotes it to MRU.",
      "details": [
        "Zero allocation or eviction happens on an update hit"
      ]
    },
    "deleteOp": {
      "summary": "`erase(key)` detaches the node from the DLL, removes the entry from `map`, and deletes the node in `O(1)`.",
      "details": [
        "Implicit deletion also happens automatically via LRU eviction when capacity is exceeded"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "LRUCache cache(4);",
        "state": "head <-> tail (empty, cap=4)"
      },
      {
        "step": "2",
        "operation": "put(10,100)..put(40,400)",
        "state": "[40:400] <-> [30:300] <-> [20:200] <-> [10:100]"
      },
      {
        "step": "3",
        "operation": "get(20)",
        "state": "returns 200; [20:200] <-> [40:400] <-> [30:300] <-> [10:100]"
      },
      {
        "step": "4",
        "operation": "put(30, 350)",
        "state": "[30:350] <-> [20:200] <-> [40:400] <-> [10:100]"
      },
      {
        "step": "5",
        "operation": "put(50, 500) [evicts 10]",
        "state": "[50:500] <-> [30:350] <-> [20:200] <-> [40:400]"
      },
      {
        "step": "6",
        "operation": "erase(20)",
        "state": "[50:500] <-> [30:350] <-> [40:400]"
      }
    ],
    "specialCases": {
      "summary": "Small implementation bugs (missing `key` in node, `capacity == 0`, stale map entries) dominate LRU bugs.",
      "limitations": [
        {
          "title": "Forgetting to store `key` in `Node`",
          "explanation": "Evicting `tail->prev` requires removing its key from `map` in `O(1)`.",
          "workaround": "Store both `key` and `value` inside every DLL node.",
          "complexity": "O(1)"
        },
        {
          "title": "Cache pollution from sequential scans",
          "explanation": "Scanning `capacity` unique one-off items evicts every genuinely hot item.",
          "workaround": "Consider **LFU** (#61), **TinyLFU**, or segmented **LRU-2 / ARC** caches.",
          "complexity": "O(1)"
        },
        {
          "title": "Single-lock contention in concurrency",
          "explanation": "Because even `get()` mutates the DLL pointers, read locks cannot be shared.",
          "workaround": "Shard the cache into independent buckets or batch promotions asynchronously.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nstruct Node {\n    int key, val;\n    Node* prev;\n    Node* next;\n    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}\n};\n\nint cap = 3;\nunordered_map<int, Node*> mp;\nNode* head = new Node(-1, -1);  // dummy MRU sentinel\nNode* tail = new Node(-1, -1);  // dummy LRU sentinel\n\nvoid unlink(Node* node) {\n    node->prev->next = node->next;\n    node->next->prev = node->prev;\n}\n\nvoid pushFront(Node* node) {\n    node->next = head->next;\n    node->prev = head;\n    head->next->prev = node;\n    head->next = node;\n}\n\nint get(int key) {\n    if (!mp.count(key)) return -1;\n    Node* node = mp[key];\n    unlink(node);\n    pushFront(node);  // mark as most recently used\n    return node->val;\n}\n\nvoid put(int key, int val) {\n    if (mp.count(key)) {\n        Node* node = mp[key];\n        node->val = val;\n        unlink(node);\n        pushFront(node);\n        return;\n    }\n    if ((int)mp.size() == cap) {\n        Node* lru = tail->prev;\n        unlink(lru);\n        mp.erase(lru->key);\n        delete lru;\n    }\n    Node* node = new Node(key, val);\n    mp[key] = node;\n    pushFront(node);\n}\n\nvoid eraseKey(int key) {\n    if (!mp.count(key)) return;\n    Node* node = mp[key];\n    unlink(node);\n    mp.erase(key);\n    delete node;\n}\n\nvoid display() {\n    cout << \"LRU [MRU -> LRU]: \";\n    Node* cur = head->next;\n    while (cur != tail) {\n        cout << \"(\" << cur->key << \":\" << cur->val << \")\";\n        if (cur->next != tail) cout << \" <-> \";\n        cur = cur->next;\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    head->next = tail;\n    tail->prev = head;\n\n    put(10, 100); put(20, 200); put(30, 300);\n    display();\n\n    cout << \"get(10) = \" << get(10) << \"\\n\";\n    display();\n\n    put(40, 400);  // evicts 20 (LRU)\n    cout << \"After put(40, 400):\\n\";\n    display();\n\n    eraseKey(10);\n    cout << \"After erase(10):\\n\";\n    display();\n    return 0;\n}",
    "scratchOutput": "LRU [MRU -> LRU]: (30:300) <-> (20:200) <-> (10:100)\nget(10) = 100\nLRU [MRU -> LRU]: (10:100) <-> (30:300) <-> (20:200)\nAfter put(40, 400):\nLRU [MRU -> LRU]: (40:400) <-> (10:100) <-> (30:300)\nAfter erase(10):\nLRU [MRU -> LRU]: (40:400) <-> (30:300)",
    "codeSections": [
      {
        "title": "struct Node + dummy head/tail",
        "explanation": "A doubly linked list with sentinel `head` (MRU side) and `tail` (LRU side) avoids all null edge cases."
      },
      {
        "title": "unlink & pushFront",
        "explanation": "Two 4-line pointer helpers detach any node and re-insert it at the MRU front in `O(1)`."
      },
      {
        "title": "get(key)",
        "explanation": "Looks up `mp[key]`, moves the node to front, and returns its value (or `-1` if missing)."
      },
      {
        "title": "put(key, val) & eraseKey",
        "explanation": "Updates existing keys, evicts `tail->prev` when full, or deletes a specific key in `O(1)`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list + std::unordered_map",
    "stlNote": "The idiomatic C++17 interview implementation pairs `std::list` with `std::unordered_map<int, std::list<...>::iterator>` and uses `std::list::splice` for zero-allocation `O(1)` promotion.",
    "stlCode": "#include <iostream>\n#include <list>\n#include <unordered_map>\n#include <utility>\nusing namespace std;\n\nint cap = 3;\nlist<pair<int, int>> order;  // front = MRU, back = LRU\nunordered_map<int, list<pair<int, int>>::iterator> mp;\n\nint get(int key) {\n    if (!mp.count(key)) return -1;\n    order.splice(order.begin(), order, mp[key]);  // move to front in O(1)\n    return mp[key]->second;\n}\n\nvoid put(int key, int val) {\n    if (mp.count(key)) {\n        mp[key]->second = val;\n        order.splice(order.begin(), order, mp[key]);\n        return;\n    }\n    if ((int)order.size() == cap) {\n        mp.erase(order.back().first);\n        order.pop_back();\n    }\n    order.push_front({key, val});\n    mp[key] = order.begin();\n}\n\nvoid display() {\n    cout << \"LRU: \";\n    for (auto p : order) cout << \"(\" << p.first << \":\" << p.second << \") \";\n    cout << \"\\n\";\n}\n\nint main() {\n    put(10, 100); put(20, 200); put(30, 300);\n    display();\n    cout << \"get(10) = \" << get(10) << \"\\n\";\n    put(40, 400);  // evicts 20\n    display();\n    return 0;\n}",
    "stlOutput": "LRU: (30:300) (20:200) (10:100) \nget(10) = 100\nLRU: (40:400) (10:100) (30:300) ",
    "stlHighlights": [
      {
        "aspect": "Iterator stability",
        "detail": "`std::list` iterators remain valid across inserts, erases (of other elements), and `splice`."
      },
      {
        "aspect": "Zero-copy move",
        "detail": "`order.splice(order.begin(), order, it)` relinks list nodes in `O(1)` without copying pairs."
      },
      {
        "aspect": "RAII cleanup",
        "detail": "No manual `new`/`delete` or custom destructor required."
      }
    ],
    "codeGuide": {
      "problem": "Design a fixed-capacity cache with `O(1)` `get`, `put`, and `erase` that always evicts the Least Recently Used item when full.",
      "approach": [
        "Pair an `unordered_map<int, Node*>` (for `O(1)` lookup) with a doubly linked list (for `O(1)` reordering).",
        "Keep two dummy sentinel nodes: `head` (most recently used end) and `tail` (least recently used end).",
        "On every `get` or update in `put`, unlink the node and push it right after `head`.",
        "When inserting at full capacity, evict and delete `tail->prev`."
      ],
      "explanation": [
        {
          "line": "head->next = tail; tail->prev = head;",
          "note": "Sentinel nodes eliminate empty-list and single-node special cases."
        },
        {
          "line": "unlink(node); pushFront(node);",
          "note": "Promotes any accessed key to MRU in exact `O(1)` pointer operations."
        },
        {
          "line": "Node* lru = tail->prev;",
          "note": "The oldest untouched item is always sitting immediately before `tail`."
        }
      ],
      "dryRun": [
        {
          "step": "put(10), put(20), put(30)",
          "detail": "Order `[MRU -> LRU]`: `(30:300) <-> (20:200) <-> (10:100)`."
        },
        {
          "step": "get(10)",
          "detail": "Returns `100` and promotes `10`: `(10:100) <-> (30:300) <-> (20:200)`."
        },
        {
          "step": "put(40, 400)",
          "detail": "Cache full -> evicts `20` (at `tail->prev`), inserts `40` at front."
        },
        {
          "step": "eraseKey(10)",
          "detail": "Unlinks `10` and erases from `mp`; remaining `(40:400) <-> (30:300)`."
        }
      ],
      "timeComplexity": "get / put / erase: `O(1)` average | Space: `O(capacity)`"
    },
    "stlGuide": {
      "problem": "Write the shortest clean interview-ready LRU Cache using C++ STL without manual `new`/`delete` or raw pointers.",
      "approach": [
        "Use `list<pair<int, int>> order` where front = MRU and back = LRU.",
        "Store list iterators inside `unordered_map<int, list<pair<int, int>>::iterator> mp`.",
        "Use `order.splice(order.begin(), order, it)` to move an element to the front in `O(1)` without invalidating iterators."
      ],
      "explanation": [
        {
          "line": "order.splice(order.begin(), order, mp[key]);",
          "note": "Relinks an existing list node to the front with zero memory allocation."
        },
        {
          "line": "mp.erase(order.back().first); order.pop_back();",
          "note": "Evicts the LRU entry from both map and list in `O(1)`."
        }
      ],
      "dryRun": [
        {
          "step": "put 10, 20, 30",
          "detail": "`order`: `(30:300) (20:200) (10:100)`."
        },
        {
          "step": "get(10)",
          "detail": "Splices `10` to front -> `(10:100) (30:300) (20:200)`."
        },
        {
          "step": "put(40, 400)",
          "detail": "Pops `20` from back, pushes `40` to front."
        }
      ],
      "timeComplexity": "get / put: `O(1)` average | Space: `O(capacity)`"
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
        "why": "Allocates only the two sentinel nodes (grows up to `O(capacity)`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "DLL insert + map insert (and optional LRU evict); worst case only on rare hash rehash/collision."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Hash map lookup finds node directly."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "`get(key)` finds node and splices it to `head->next`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Updates `node->value` in place and promotes to front."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Explicit `erase` and automatic eviction both detach and delete in `O(1)` avg."
      },
      {
        "op": "Traversal",
        "best": "O(k)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Walks `head->next` to `tail` in MRU-to-LRU order (`k ≤ capacity`)."
      }
    ],
    "note": "`*` Hash-map worst case `O(n)` occurs only under extreme hash collisions; with good hashing, **every operation is O(1) average**."
  },
  "practicalUses": {
    "realWorld": [
      "OS virtual memory page replacement approximations",
      "Database buffer pool management",
      "Redis (`allkeys-lru`) and Memcached eviction engines",
      "Web browsers and CDN edge caches"
    ],
    "programming": [
      "Memoization caches with bounded memory",
      "API response caching layers",
      "ORM first-level entity caches"
    ],
    "competitive": [
      "Custom O(1) simulation & caching design problems"
    ],
    "interviews": [
      "LeetCode 146: LRU Cache (one of the most frequently asked interview questions)",
      "Follow-ups: thread safety, TTL expiration, sharding, custom allocator"
    ],
    "algorithms": [
      "Temporal-locality eviction policies",
      "Hash Map + Doubly Linked List composition pattern"
    ],
    "problems": [
      "LeetCode 146: LRU Cache",
      "LeetCode 460: LFU Cache (next topic!)",
      "Design a thread-safe LRU cache with TTL"
    ]
  }
});
