window.DSA_REGISTER_DS({
  "id": "lfu-cache",
  "num": 61,
  "category": "F",
  "title": "LFU Cache",
  "shortDesc": "O(1) bounded cache evicting the Least Frequently Used entry (breaking ties by LRU) using a frequency map of doubly linked lists.",
  "parentRelationship": "Frequency-aware sibling of **LRU Cache** (#60). Replaces the single recency DLL with a hash map of per-frequency DLLs plus a tracked `minFreq` pointer.",
  "tags": [
    "Caching",
    "O(1) All Ops",
    "Frequency Map",
    "Eviction Policy",
    "LeetCode 460"
  ],
  "intro": {
    "what": "An **LFU (Least Frequently Used) Cache** tracks how many times each cached key has been accessed and guarantees **O(1)** `get` and `put`. When full, it evicts the entry with the **lowest access frequency**; ties are broken by evicting the **least recently used** key within that frequency.",
    "purpose": "To retain persistently popular ('hot') entries even when a burst of one-time sequential accesses sweeps through the cache.",
    "whyDeveloped": "LRU suffers from cache pollution whenever a single large scan pushes out frequently needed items. Tracking exact frequencies (Shah, Mitra & Matani 2010 O(1) LFU algorithm) eliminates scan thrashing with zero heap/priority-queue overhead.",
    "problemSolved": "Achieves `O(1)` frequency-ordered eviction without needing an `O(log n)` min-heap or balanced BST.",
    "whereUsed": [
      "Redis eviction policy (`allkeys-lfu` / `volatile-lfu` approximations)",
      "CDN edge caching for popular media assets",
      "Database buffer pools with hot catalog/index pages"
    ],
    "whenToUse": [
      "Workload has skewed popularity (Zipfian hot keys)",
      "Protection against one-time scan pollution is needed",
      "Bounded memory with strict `O(1)` `get`/`put`"
    ],
    "whenToAvoid": [
      "Access patterns shift rapidly over time (old 'hot' keys can linger forever unless frequencies decay)",
      "Simpler recency tracking gives sufficient hit rate (use **LRU Cache** #60)",
      "Memory overhead matters (extra `freqMap` buckets and `freq` counters per entry)"
    ]
  },
  "internalWorking": {
    "overview": "Two hash maps cooperate: `keyMap` maps `key -> Node*`, while `freqMap` maps `frequency -> DoublyLinkedList*`. Each frequency bucket holds entries in MRU-to-LRU order. Tracking `minFreq` makes eviction instant: simply pop `freqMap[minFreq]->tail->prev`. On every `get`/`put` hit, move the node from `freqMap[f]` to the front of `freqMap[f + 1]`; if `freqMap[f]` becomes empty and `f == minFreq`, increment `minFreq` by `1`.",
    "memoryLayout": "Per-entry heap `Node(key, value, freq, prev, next)`, indexed by `keyMap` and grouped inside heap-allocated sentinel `DoublyLinkedList` buckets stored in `freqMap`.",
    "organization": "Each bucket represents one exact integer frequency `f ≥ 1`. Inside each bucket, `head->next` is MRU and `tail->prev` is LRU.",
    "accessMechanism": "`keyMap` locates `Node*` in `O(1)`. Promotion removes it from bucket `f` and pushes it to the front of bucket `f + 1` in `O(1)`.",
    "properties": [
      "`minFreq` never jumps by more than `+1` on a `get`/`put` hit because the promoted node immediately populates `f + 1`",
      "Any brand-new `put` resets `minFreq = 1` unconditionally",
      "Ties in minimum frequency are automatically broken by **LRU** (`popBack()` on `freqMap[minFreq]`)",
      "Empty frequency buckets are freed immediately to prevent unbounded map growth",
      "`capacity == 0` guard avoids dereferencing an empty `freqMap`"
    ],
    "allocation": "Destructor iterates `freqMap` once and deletes each `DoublyLinkedList` (which frees every node and both sentinels) — zero memory leaks.",
    "pointersRefs": "`keyMap` holds non-owning pointers to nodes owned by their active `freqMap[node->freq]` bucket.",
    "diagram": "capacity = 3, minFreq = 2\n\nfreqMap:\n  freq=3: head <-> [10:100] <-> tail\n  freq=2: head <-> [30:350] <-> [20:200] <-> tail  <-- minFreq\n                    (MRU)        (LRU victim!)\n\nput(40, 400): evict freqMap[minFreq].popBack() => [20:200]\n              insert [40:400] into freq=1, set minFreq = 1"
  },
  "crud": {
    "create": {
      "summary": "If full, evict `freqMap[minFreq]->popBack()`; insert new node with `freq = 1` into `freqMap[1]` and set `minFreq = 1`.",
      "details": [
        "Checks `capacity == 0` first",
        "Deletes emptied `minFreq` bucket before creating the `freq=1` bucket"
      ]
    },
    "read": {
      "summary": "`get(key)` locates `Node*` in `keyMap`, promotes it from bucket `f` to `f + 1`, and returns `value` (or `-1`).",
      "details": [
        "If bucket `f` empties and `f == minFreq`, increments `minFreq` in `O(1)`"
      ]
    },
    "update": {
      "summary": "`put(key, value)` on an existing key updates `node->value` and calls `promote(node)` in `O(1)`.",
      "details": [
        "Updates count as an access, incrementing `node->freq` and moving it to MRU of `f + 1`"
      ]
    },
    "deleteOp": {
      "summary": "Automatic eviction removes LFU+LRU victim in `O(1)`. Explicit `erase(key)` removes the node from both maps and updates `minFreq`.",
      "details": [
        "If explicit `erase()` empties the `minFreq` bucket, scans active buckets to restore the true next `minFreq`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "LFUCache cache(3);",
        "state": "empty, minFreq=0"
      },
      {
        "step": "2",
        "operation": "put(10,100), put(20,200), put(30,300)",
        "state": "freq=1: [30:300] <-> [20:200] <-> [10:100], minFreq=1"
      },
      {
        "step": "3",
        "operation": "get(10), get(10), get(20)",
        "state": "freq=3:[10], freq=2:[20], freq=1:[30], minFreq=1"
      },
      {
        "step": "4",
        "operation": "put(30, 350)",
        "state": "freq=3:[10], freq=2:[30:350]<->[20:200], minFreq=2"
      },
      {
        "step": "5",
        "operation": "put(40, 400) [evicts 20]",
        "state": "freq=3:[10], freq=2:[30:350], freq=1:[40:400], minFreq=1"
      },
      {
        "step": "6",
        "operation": "erase(40)",
        "state": "freq=3:[10], freq=2:[30:350], minFreq=2"
      }
    ],
    "specialCases": {
      "summary": "Keeping `minFreq` strictly accurate and freeing empty buckets prevents subtle bugs and leaks.",
      "limitations": [
        {
          "title": "Frequency aging / stale hot keys",
          "explanation": "A key hammered 10,000 times early on may squat in the cache forever even after it stops being useful.",
          "workaround": "Apply periodic decay (halve counters, as in Redis LFU / TinyLFU) for real-world production caches.",
          "complexity": "O(n) periodic"
        },
        {
          "title": "Forgetting to evict BEFORE setting `minFreq = 1`",
          "explanation": "Setting `minFreq = 1` too early causes the eviction step to try deleting from the wrong/missing bucket.",
          "workaround": "Always evict from `freqMap[minFreq]` FIRST, then insert the new node into `freqMap[1]` and set `minFreq = 1`.",
          "complexity": "O(1)"
        },
        {
          "title": "Explicit `erase()` emptying `minFreq` bucket",
          "explanation": "Unlike `promote()` (which guarantees `minFreq + 1` exists), explicit `erase()` can leave a gap.",
          "workaround": "Scan `freqMap` keys only in that rare case (or maintain a sorted freq list for strict `O(1)`).",
          "complexity": "O(buckets)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <unordered_map>\n\nclass LFUCache {\nprivate:\n    struct Node {\n        int key;\n        int value;\n        int freq;\n        Node* prev;\n        Node* next;\n        Node(int k, int v, int f = 1)\n            : key(k), value(v), freq(f), prev(nullptr), next(nullptr) {}\n    };\n\n    struct DoublyLinkedList {\n        Node* head; // MRU inside this frequency bucket\n        Node* tail; // LRU inside this frequency bucket\n        int size;\n\n        DoublyLinkedList()\n            : head(new Node(-1, -1, 0)), tail(new Node(-1, -1, 0)), size(0) {\n            head->next = tail;\n            tail->prev = head;\n        }\n\n        ~DoublyLinkedList() {\n            Node* cur = head;\n            while (cur) {\n                Node* nxt = cur->next;\n                delete cur;\n                cur = nxt;\n            }\n        }\n\n        DoublyLinkedList(const DoublyLinkedList&) = delete;\n        DoublyLinkedList& operator=(const DoublyLinkedList&) = delete;\n\n        bool empty() const { return size == 0; }\n\n        void pushFront(Node* node) {\n            node->next = head->next;\n            node->prev = head;\n            head->next->prev = node;\n            head->next = node;\n            ++size;\n        }\n\n        void remove(Node* node) {\n            node->prev->next = node->next;\n            node->next->prev = node->prev;\n            node->prev = nullptr;\n            node->next = nullptr;\n            --size;\n        }\n\n        Node* popBack() {\n            if (empty()) return nullptr;\n            Node* lru = tail->prev;\n            remove(lru);\n            return lru;\n        }\n    };\n\n    int capacity;\n    int minFreq;\n    std::unordered_map<int, Node*> keyMap;\n    std::unordered_map<int, DoublyLinkedList*> freqMap;\n\n    DoublyLinkedList* getOrCreateList(int freq) {\n        auto it = freqMap.find(freq);\n        if (it == freqMap.end()) {\n            DoublyLinkedList* list = new DoublyLinkedList();\n            freqMap[freq] = list;\n            return list;\n        }\n        return it->second;\n    }\n\n    void promote(Node* node) {\n        int oldFreq = node->freq;\n        DoublyLinkedList* oldList = freqMap[oldFreq];\n        oldList->remove(node);\n        if (oldList->empty()) {\n            if (oldFreq == minFreq) {\n                ++minFreq;\n            }\n            freqMap.erase(oldFreq);\n            delete oldList;\n        }\n        ++node->freq;\n        getOrCreateList(node->freq)->pushFront(node);\n    }\n\npublic:\n    explicit LFUCache(int cap) : capacity(cap < 0 ? 0 : cap), minFreq(0) {}\n\n    ~LFUCache() {\n        for (auto it = freqMap.begin(); it != freqMap.end(); ++it) {\n            delete it->second; // frees all nodes inside each bucket + sentinels\n        }\n    }\n\n    LFUCache(const LFUCache&) = delete;\n    LFUCache& operator=(const LFUCache&) = delete;\n\n    bool empty() const { return keyMap.empty(); }\n    int size() const { return static_cast<int>(keyMap.size()); }\n\n    // READ: O(1) lookup, increments frequency & moves to MRU of next bucket\n    int get(int key) {\n        auto it = keyMap.find(key);\n        if (it == keyMap.end()) return -1;\n        Node* node = it->second;\n        promote(node);\n        return node->value;\n    }\n\n    // CREATE / UPDATE: O(1) insert or update; evicts LFU (tie-break: LRU)\n    void put(int key, int value) {\n        if (capacity == 0) return;\n\n        auto it = keyMap.find(key);\n        if (it != keyMap.end()) {\n            Node* node = it->second;\n            node->value = value;\n            promote(node);\n            return;\n        }\n\n        if (static_cast<int>(keyMap.size()) == capacity) {\n            DoublyLinkedList* minList = freqMap[minFreq];\n            Node* victim = minList->popBack();\n            keyMap.erase(victim->key);\n            delete victim;\n            if (minList->empty()) {\n                freqMap.erase(minFreq);\n                delete minList;\n            }\n        }\n\n        Node* node = new Node(key, value, 1);\n        getOrCreateList(1)->pushFront(node);\n        keyMap[key] = node;\n        minFreq = 1;\n    }\n\n    // DELETE: explicit O(1) removal\n    bool erase(int key) {\n        auto it = keyMap.find(key);\n        if (it == keyMap.end()) return false;\n        Node* node = it->second;\n        int f = node->freq;\n        DoublyLinkedList* list = freqMap[f];\n        list->remove(node);\n        keyMap.erase(it);\n        delete node;\n\n        if (list->empty()) {\n            freqMap.erase(f);\n            delete list;\n            if (keyMap.empty()) {\n                minFreq = 0;\n            } else if (f == minFreq) {\n                // Find next smallest active frequency\n                int nextMin = -1;\n                for (auto fit = freqMap.begin(); fit != freqMap.end(); ++fit) {\n                    if (nextMin == -1 || fit->first < nextMin) {\n                        nextMin = fit->first;\n                    }\n                }\n                minFreq = nextMin;\n            }\n        }\n        return true;\n    }\n\n    void display() const {\n        std::cout << \"LFU (size=\" << size() << \", minFreq=\" << minFreq << \"):\";\n        if (empty()) {\n            std::cout << \" (empty)\\n\";\n            return;\n        }\n        std::cout << \"\\n\";\n        // Print active buckets in ascending frequency order\n        for (int f = minFreq; !freqMap.empty(); ++f) {\n            auto it = freqMap.find(f);\n            if (it == freqMap.end()) {\n                if (f > minFreq + 20) break;\n                continue;\n            }\n            std::cout << \"  freq=\" << f << \": \";\n            Node* cur = it->second->head->next;\n            while (cur != it->second->tail) {\n                std::cout << \"(\" << cur->key << \":\" << cur->value << \")\";\n                cur = cur->next;\n                if (cur != it->second->tail) std::cout << \" <-> \";\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nint main() {\n    LFUCache cache(3);\n    std::cout << \"Empty LFU? \" << (cache.empty() ? \"yes\" : \"no\") << \"\\n\";\n\n    // Insert 10, 20, 30 (all start at freq=1)\n    cache.put(10, 100);\n    cache.put(20, 200);\n    cache.put(30, 300);\n    cache.display();\n\n    // Access 10 twice and 20 once -> freq(10)=3, freq(20)=2, freq(30)=1\n    std::cout << \"get(10) = \" << cache.get(10) << \"\\n\";\n    std::cout << \"get(10) = \" << cache.get(10) << \"\\n\";\n    std::cout << \"get(20) = \" << cache.get(20) << \"\\n\";\n    cache.display();\n\n    // Update 30 -> value 350 (freq becomes 2; 20 and 30 tie at minFreq=2, 20 is LRU)\n    cache.put(30, 350);\n    std::cout << \"After put(30, 350):\\n\";\n    cache.display();\n\n    // Insert 40 -> evicts LFU=2 tie-break LRU (key 20)\n    cache.put(40, 400);\n    std::cout << \"After put(40, 400) [evicts 20]:\\n\";\n    cache.display();\n    std::cout << \"get(20) = \" << cache.get(20) << \" (evicted)\\n\";\n\n    // Explicit delete key 40 (minFreq updates to 2!)\n    cache.erase(40);\n    std::cout << \"After erase(40):\\n\";\n    cache.display();\n\n    return 0;\n}\n",
    "scratchOutput": "Empty LFU? yes\nLFU (size=3, minFreq=1):\n  freq=1: (30:300) <-> (20:200) <-> (10:100)\nget(10) = 100\nget(10) = 100\nget(20) = 200\nLFU (size=3, minFreq=1):\n  freq=1: (30:300)\n  freq=2: (20:200)\n  freq=3: (10:100)\nAfter put(30, 350):\nLFU (size=3, minFreq=2):\n  freq=2: (30:350) <-> (20:200)\n  freq=3: (10:100)\nAfter put(40, 400) [evicts 20]:\nLFU (size=3, minFreq=1):\n  freq=1: (40:400)\n  freq=2: (30:350)\n  freq=3: (10:100)\nget(20) = -1 (evicted)\nAfter erase(40):\nLFU (size=2, minFreq=2):\n  freq=2: (30:350)\n  freq=3: (10:100)",
    "codeSections": [
      {
        "title": "DoublyLinkedList bucket",
        "explanation": "Self-contained sentinel DLL tracking `size`, supporting `O(1)` `pushFront`, `remove`, and `popBack`."
      },
      {
        "title": "promote(node)",
        "explanation": "Moves `node` from `freqMap[oldFreq]` to `freqMap[oldFreq + 1]`, deletes emptied buckets, and increments `minFreq` if needed."
      },
      {
        "title": "put & get",
        "explanation": "Enforces `capacity == 0` guard, evicts `freqMap[minFreq]->popBack()`, and resets `minFreq = 1` on new inserts."
      },
      {
        "title": "erase & ~LFUCache",
        "explanation": "Supports explicit deletion (recomputing `minFreq` when emptied) and frees every bucket + node on destruction."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list + std::unordered_map",
    "stlNote": "Pairing `std::unordered_map<int, std::list<Entry>>` with `std::unordered_map<int, std::list<Entry>::iterator>` uses `std::list::splice` to promote entries across frequency buckets with zero allocations and full RAII safety.",
    "stlCode": "#include <iostream>\n#include <list>\n#include <unordered_map>\n\nclass LFUCacheSTL {\nprivate:\n    struct Entry {\n        int key;\n        int value;\n        int freq;\n    };\n\n    int capacity;\n    int minFreq;\n    std::unordered_map<int, std::list<Entry>::iterator> keyPos;\n    std::unordered_map<int, std::list<Entry>> freqBuckets;\n\n    void touch(std::list<Entry>::iterator it) {\n        int f = it->freq;\n        auto& nextList = freqBuckets[f + 1];\n        it->freq = f + 1;\n        nextList.splice(nextList.begin(), freqBuckets[f], it);\n        if (freqBuckets[f].empty()) {\n            freqBuckets.erase(f);\n            if (minFreq == f) ++minFreq;\n        }\n    }\n\npublic:\n    explicit LFUCacheSTL(int cap) : capacity(cap < 0 ? 0 : cap), minFreq(0) {}\n\n    int get(int key) {\n        auto it = keyPos.find(key);\n        if (it == keyPos.end()) return -1;\n        touch(it->second);\n        return it->second->value;\n    }\n\n    void put(int key, int value) {\n        if (capacity == 0) return;\n        auto it = keyPos.find(key);\n        if (it != keyPos.end()) {\n            it->second->value = value;\n            touch(it->second);\n            return;\n        }\n        if (static_cast<int>(keyPos.size()) == capacity) {\n            auto& bucket = freqBuckets[minFreq];\n            keyPos.erase(bucket.back().key);\n            bucket.pop_back();\n            if (bucket.empty()) freqBuckets.erase(minFreq);\n        }\n        auto& list1 = freqBuckets[1];\n        list1.push_front({key, value, 1});\n        keyPos[key] = list1.begin();\n        minFreq = 1;\n    }\n};\n\nint main() {\n    LFUCacheSTL cache(2);\n    cache.put(1, 10);\n    cache.put(2, 20);\n    std::cout << \"get(1) = \" << cache.get(1) << \"\\n\"; // freq(1)=2, freq(2)=1\n    cache.put(3, 30);                                  // evicts 2\n    std::cout << \"get(2) = \" << cache.get(2) << \"\\n\"; // -1\n    std::cout << \"get(3) = \" << cache.get(3) << \"\\n\"; // 30\n    cache.put(4, 40);                                  // tie at freq=2: evicts 1 (LRU)\n    std::cout << \"get(1) = \" << cache.get(1) << \"\\n\"; // -1\n    std::cout << \"get(4) = \" << cache.get(4) << \"\\n\"; // 40\n    return 0;\n}\n",
    "stlOutput": "get(1) = 10\nget(2) = -1\nget(3) = 30\nget(1) = -1\nget(4) = 40",
    "stlHighlights": [
      {
        "aspect": "Cross-list splice",
        "detail": "`nextList.splice(nextList.begin(), freqBuckets[f], it)` moves a node between two different lists in `O(1)` while keeping `it` valid!"
      },
      {
        "aspect": "Zero raw pointers",
        "detail": "Eliminates manual `new`/`delete` and destructor logic completely."
      },
      {
        "aspect": "Compactness",
        "detail": "Under 60 lines of clean, readable C++17."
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
        "why": "Starts with empty hash maps; grows to `O(capacity)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Evicts `freqMap[minFreq].popBack()`, pushes new node to `freqMap[1]`, sets `minFreq = 1`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Direct lookup in `keyMap`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "`get(key)` finds node and splices it from bucket `f` to `f + 1`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)*",
        "space": "O(1)",
        "why": "Updates value in place and promotes across frequency buckets."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(buckets)",
        "space": "O(1)",
        "why": "Eviction is strict `O(1)` avg; explicit `erase` only scans buckets if it empties `minFreq`."
      },
      {
        "op": "Traversal",
        "best": "O(k)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Iterates all active entries grouped by frequency (`k ≤ capacity`)."
      }
    ],
    "note": "`*` Worst-case `O(n)` applies only to extreme hash-table collisions. Both `get` and `put` are **O(1) average time** and **O(capacity) space**."
  },
  "practicalUses": {
    "realWorld": [
      "Redis `allkeys-lfu` / `volatile-lfu` memory eviction",
      "Content Delivery Networks (CDNs) keeping viral content hot",
      "Database buffer pools resisting full-table scan pollution"
    ],
    "programming": [
      "High-hit-rate caches for skewed read-heavy services",
      "Building block of **W-TinyLFU** (used in Java Caffeine cache)"
    ],
    "competitive": [
      "Hard cache-design implementation problems"
    ],
    "interviews": [
      "LeetCode 460: LFU Cache (classic senior/hard interview design problem)",
      "Explaining why `minFreq` updates correctly without a heap",
      "Comparing LRU vs LFU vs W-TinyLFU"
    ],
    "algorithms": [
      "Shah–Mitra–Matani `O(1)` LFU algorithm",
      "Frequency-decay / Morris counter approximations"
    ],
    "problems": [
      "LeetCode 460: LFU Cache",
      "LeetCode 146: LRU Cache",
      "Design an LFU cache with periodic frequency aging"
    ]
  }
});
