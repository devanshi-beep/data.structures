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
    "scratchCode": "#include <iostream>\n#include <unordered_map>\n\nclass LRUCache {\nprivate:\n    struct Node {\n        int key;\n        int value;\n        Node* prev;\n        Node* next;\n        Node(int k, int v) : key(k), value(v), prev(nullptr), next(nullptr) {}\n    };\n\n    int capacity;\n    Node* head; // sentinel MRU end\n    Node* tail; // sentinel LRU end\n    std::unordered_map<int, Node*> map;\n\n    void addToFront(Node* node) {\n        node->next = head->next;\n        node->prev = head;\n        head->next->prev = node;\n        head->next = node;\n    }\n\n    void detach(Node* node) {\n        node->prev->next = node->next;\n        node->next->prev = node->prev;\n        node->prev = nullptr;\n        node->next = nullptr;\n    }\n\n    void moveToFront(Node* node) {\n        detach(node);\n        addToFront(node);\n    }\n\npublic:\n    explicit LRUCache(int cap)\n        : capacity(cap < 0 ? 0 : cap),\n          head(new Node(-1, -1)),\n          tail(new Node(-1, -1)) {\n        head->next = tail;\n        tail->prev = head;\n    }\n\n    ~LRUCache() {\n        Node* cur = head;\n        while (cur) {\n            Node* nxt = cur->next;\n            delete cur;\n            cur = nxt;\n        }\n    }\n\n    LRUCache(const LRUCache&) = delete;\n    LRUCache& operator=(const LRUCache&) = delete;\n\n    int size() const { return static_cast<int>(map.size()); }\n    bool empty() const { return map.empty(); }\n\n    // READ: O(1) lookup, marks entry as Most Recently Used\n    int get(int key) {\n        auto it = map.find(key);\n        if (it == map.end()) return -1;\n        Node* node = it->second;\n        moveToFront(node);\n        return node->value;\n    }\n\n    // READ (non-promoting check)\n    bool contains(int key) const {\n        return map.find(key) != map.end();\n    }\n\n    // CREATE / UPDATE: O(1) insert or update, evicts LRU if full\n    void put(int key, int value) {\n        if (capacity == 0) return;\n\n        auto it = map.find(key);\n        if (it != map.end()) {\n            Node* node = it->second;\n            node->value = value;\n            moveToFront(node);\n            return;\n        }\n\n        if (static_cast<int>(map.size()) == capacity) {\n            Node* lru = tail->prev;\n            detach(lru);\n            map.erase(lru->key);\n            delete lru;\n        }\n\n        Node* node = new Node(key, value);\n        addToFront(node);\n        map[key] = node;\n    }\n\n    // DELETE: explicit O(1) removal\n    bool erase(int key) {\n        auto it = map.find(key);\n        if (it == map.end()) return false;\n        Node* node = it->second;\n        detach(node);\n        map.erase(it);\n        delete node;\n        return true;\n    }\n\n    void display() const {\n        std::cout << \"LRU [MRU -> LRU]: \";\n        Node* cur = head->next;\n        while (cur != tail) {\n            std::cout << \"(\" << cur->key << \":\" << cur->value << \")\";\n            cur = cur->next;\n            if (cur != tail) std::cout << \" <-> \";\n        }\n        if (empty()) std::cout << \"(empty)\";\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    LRUCache cache(4);\n    std::cout << \"Empty cache? \" << (cache.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Insert 4 entries (capacity = 4)\n    cache.put(10, 100);\n    cache.put(20, 200);\n    cache.put(30, 300);\n    cache.put(40, 400);\n    cache.display();\n\n    // Read key 20 -> promoted to MRU\n    std::cout << \"get(20) = \" << cache.get(20) << \"\\n\";\n    cache.display();\n\n    // Update key 30 -> value 350, promoted to MRU\n    cache.put(30, 350);\n    std::cout << \"After put(30, 350):\\n\";\n    cache.display();\n\n    // Insert key 50 -> evicts LRU (key 10)\n    cache.put(50, 500);\n    std::cout << \"After put(50, 500) [evicts 10]:\\n\";\n    cache.display();\n    std::cout << \"get(10) = \" << cache.get(10) << \" (evicted)\\n\";\n\n    // Explicit delete key 20\n    cache.erase(20);\n    std::cout << \"After erase(20):\\n\";\n    cache.display();\n\n    return 0;\n}\n",
    "scratchOutput": "Empty cache? yes\nLRU [MRU -> LRU]: (40:400) <-> (30:300) <-> (20:200) <-> (10:100)\nget(20) = 200\nLRU [MRU -> LRU]: (20:200) <-> (40:400) <-> (30:300) <-> (10:100)\nAfter put(30, 350):\nLRU [MRU -> LRU]: (30:350) <-> (20:200) <-> (40:400) <-> (10:100)\nAfter put(50, 500) [evicts 10]:\nLRU [MRU -> LRU]: (50:500) <-> (30:350) <-> (20:200) <-> (40:400)\nget(10) = -1 (evicted)\nAfter erase(20):\nLRU [MRU -> LRU]: (50:500) <-> (30:350) <-> (40:400)",
    "codeSections": [
      {
        "title": "Sentinel head & tail",
        "explanation": "Dummy nodes guarantee every real node always has non-null `prev` and `next` pointers."
      },
      {
        "title": "addToFront / detach / moveToFront",
        "explanation": "Pure 4-pointer relinking routines running in strict `O(1)` time without branching."
      },
      {
        "title": "get & put",
        "explanation": "Combines hash-map lookup with MRU promotion and automatic eviction of `tail->prev`."
      },
      {
        "title": "erase & ~LRUCache",
        "explanation": "Supports explicit deletion and walks from `head` to `tail` freeing all allocated nodes cleanly."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list + std::unordered_map",
    "stlNote": "The idiomatic C++17 interview implementation pairs `std::list` with `std::unordered_map<int, std::list<...>::iterator>` and uses `std::list::splice` for zero-allocation `O(1)` promotion.",
    "stlCode": "#include <iostream>\n#include <list>\n#include <unordered_map>\n#include <utility>\n\nclass LRUCacheSTL {\nprivate:\n    int capacity;\n    std::list<std::pair<int, int>> order; // front = MRU, back = LRU\n    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> pos;\n\npublic:\n    explicit LRUCacheSTL(int cap) : capacity(cap < 0 ? 0 : cap) {}\n\n    int get(int key) {\n        auto it = pos.find(key);\n        if (it == pos.end()) return -1;\n        order.splice(order.begin(), order, it->second); // O(1) move to front\n        return it->second->second;\n    }\n\n    void put(int key, int value) {\n        if (capacity == 0) return;\n        auto it = pos.find(key);\n        if (it != pos.end()) {\n            it->second->second = value;\n            order.splice(order.begin(), order, it->second);\n            return;\n        }\n        if (static_cast<int>(order.size()) == capacity) {\n            pos.erase(order.back().first);\n            order.pop_back();\n        }\n        order.emplace_front(key, value);\n        pos[key] = order.begin();\n    }\n\n    bool erase(int key) {\n        auto it = pos.find(key);\n        if (it == pos.end()) return false;\n        order.erase(it->second);\n        pos.erase(it);\n        return true;\n    }\n\n    void display() const {\n        std::cout << \"STL LRU [MRU -> LRU]: \";\n        for (auto it = order.begin(); it != order.end(); ++it) {\n            std::cout << \"(\" << it->first << \":\" << it->second << \")\";\n            auto nxt = it;\n            ++nxt;\n            if (nxt != order.end()) std::cout << \" <-> \";\n        }\n        std::cout << \"\\n\";\n    }\n};\n\nint main() {\n    LRUCacheSTL cache(3);\n    cache.put(1, 10);\n    cache.put(2, 20);\n    cache.put(3, 30);\n    cache.get(1);\n    cache.put(4, 40); // evicts 2\n    cache.display();\n    std::cout << \"get(2) = \" << cache.get(2) << \"\\n\";\n    cache.erase(3);\n    cache.display();\n    return 0;\n}\n",
    "stlOutput": "STL LRU [MRU -> LRU]: (4:40) <-> (1:10) <-> (3:30)\nget(2) = -1\nSTL LRU [MRU -> LRU]: (4:40) <-> (1:10)",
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
    ]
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
