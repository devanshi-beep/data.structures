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
    "scratchCode": "#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nstruct Node {\n    int key, val, freq;\n    Node* prev;\n    Node* next;\n    Node(int k, int v) : key(k), val(v), freq(1), prev(nullptr), next(nullptr) {}\n};\n\nstruct FreqList {\n    Node* head;\n    Node* tail;\n    int size = 0;\n    FreqList() {\n        head = new Node(-1, -1);\n        tail = new Node(-1, -1);\n        head->next = tail;\n        tail->prev = head;\n    }\n    void pushFront(Node* x) {\n        x->next = head->next;\n        x->prev = head;\n        head->next->prev = x;\n        head->next = x;\n        size++;\n    }\n    void unlink(Node* x) {\n        x->prev->next = x->next;\n        x->next->prev = x->prev;\n        size--;\n    }\n};\n\nint cap = 3;\nint minFreq = 0;\nunordered_map<int, Node*> nodes;\nunordered_map<int, FreqList*> freqs;\n\nFreqList* getList(int f) {\n    if (!freqs.count(f)) freqs[f] = new FreqList();\n    return freqs[f];\n}\n\nvoid promote(Node* x) {\n    int f = x->freq;\n    freqs[f]->unlink(x);\n    if (f == minFreq && freqs[f]->size == 0) minFreq++;\n    x->freq++;\n    getList(x->freq)->pushFront(x);\n}\n\nint get(int key) {\n    if (!nodes.count(key)) return -1;\n    promote(nodes[key]);\n    return nodes[key]->val;\n}\n\nvoid put(int key, int val) {\n    if (cap == 0) return;\n    if (nodes.count(key)) {\n        nodes[key]->val = val;\n        promote(nodes[key]);\n        return;\n    }\n    if ((int)nodes.size() == cap) {\n        FreqList* fl = freqs[minFreq];\n        Node* victim = fl->tail->prev;  // LRU tie-break inside minFreq\n        fl->unlink(victim);\n        nodes.erase(victim->key);\n        delete victim;\n    }\n    Node* x = new Node(key, val);\n    nodes[key] = x;\n    minFreq = 1;\n    getList(1)->pushFront(x);\n}\n\nvoid eraseKey(int key) {\n    if (!nodes.count(key)) return;\n    Node* x = nodes[key];\n    freqs[x->freq]->unlink(x);\n    nodes.erase(key);\n    delete x;\n    if (nodes.empty()) minFreq = 0;\n    else while (!freqs.count(minFreq) || freqs[minFreq]->size == 0) minFreq++;\n}\n\nvoid display() {\n    cout << \"LFU (minFreq=\" << minFreq << \"):\\n\";\n    for (int f = 1; f <= 5; f++) {\n        if (!freqs.count(f) || freqs[f]->size == 0) continue;\n        cout << \"  freq=\" << f << \": \";\n        Node* cur = freqs[f]->head->next;\n        while (cur != freqs[f]->tail) {\n            cout << \"(\" << cur->key << \":\" << cur->val << \") \";\n            cur = cur->next;\n        }\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    put(10, 100); put(20, 200); put(30, 300);\n    display();\n\n    cout << \"get(10) = \" << get(10) << \"\\n\";\n    cout << \"get(10) = \" << get(10) << \"\\n\";\n    cout << \"get(20) = \" << get(20) << \"\\n\";\n    display();\n\n    put(40, 400);  // evicts 30 (freq=1)\n    cout << \"After put(40, 400):\\n\";\n    display();\n\n    eraseKey(20);\n    cout << \"After erase(20):\\n\";\n    display();\n    return 0;\n}",
    "scratchOutput": "LFU (minFreq=1):\n  freq=1: (30:300) (20:200) (10:100) \nget(10) = 100\nget(10) = 100\nget(20) = 200\nLFU (minFreq=1):\n  freq=1: (30:300) \n  freq=2: (20:200) \n  freq=3: (10:100) \nAfter put(40, 400):\nLFU (minFreq=1):\n  freq=1: (40:400) \n  freq=2: (20:200) \n  freq=3: (10:100) \nAfter erase(20):\nLFU (minFreq=1):\n  freq=1: (40:400) \n  freq=3: (10:100) ",
    "codeSections": [
      {
        "title": "struct Node & struct FreqList",
        "explanation": "Each node stores its access count `freq`; each frequency bucket is a tiny doubly linked list with sentinel `head`/`tail`."
      },
      {
        "title": "promote(x)",
        "explanation": "Moves node `x` from `freqs[f]` to `freqs[f + 1]` and increments `minFreq` if bucket `minFreq` becomes empty."
      },
      {
        "title": "get & put",
        "explanation": "Evicts `freqs[minFreq]->tail->prev` (LRU tie-breaker among least-frequently-used items) when cache is full."
      },
      {
        "title": "eraseKey",
        "explanation": "Unlinks a key from its frequency bucket, frees memory, and repairs `minFreq` if that bucket emptied."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::list + std::unordered_map",
    "stlNote": "Pairing `std::unordered_map<int, std::list<Entry>>` with `std::unordered_map<int, std::list<Entry>::iterator>` uses `std::list::splice` to promote entries across frequency buckets with zero allocations and full RAII safety.",
    "stlCode": "#include <iostream>\n#include <list>\n#include <unordered_map>\nusing namespace std;\n\nstruct Entry { int key, val, freq; };\nint cap = 3, minFreq = 0;\nunordered_map<int, list<Entry>> buckets;\nunordered_map<int, list<Entry>::iterator> pos;\nvoid promote(list<Entry>::iterator it) {\n    int f = it->freq;\n    buckets[f + 1].splice(buckets[f + 1].begin(), buckets[f], it);\n    it->freq++;\n    if (f == minFreq && buckets[f].empty()) minFreq++;\n}\nint get(int key) {\n    if (!pos.count(key)) return -1;\n    promote(pos[key]);\n    return pos[key]->val;\n}\nvoid put(int key, int val) {\n    if (pos.count(key)) {\n        pos[key]->val = val;\n        promote(pos[key]);\n        return;\n    }\n    if ((int)pos.size() == cap) {\n        pos.erase(buckets[minFreq].back().key);\n        buckets[minFreq].pop_back();\n    }\n    buckets[1].push_front({key, val, 1});\n    pos[key] = buckets[1].begin();\n    minFreq = 1;\n}\n\nint main() {\n    put(10, 100); put(20, 200); put(30, 300);\n    get(10); get(10); get(20);\n    put(40, 400);  // evicts 30 (freq=1)\n    cout << \"get(30) = \" << get(30) << \"\\n\";\n    cout << \"get(10) = \" << get(10) << \"\\n\";\n    cout << \"get(40) = \" << get(40) << \"\\n\";\n    return 0;\n}",
    "stlOutput": "get(30) = -1\nget(10) = 100\nget(40) = 400",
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
    ],
    "codeGuide": {
      "problem": "Design an `O(1)` fixed-capacity cache that evicts the Least Frequently Used key, breaking frequency ties by Least Recently Used.",
      "approach": [
        "Track `nodes[key] -> Node*` and `freqs[freq] -> FreqList*` (doubly linked list ordered MRU -> LRU).",
        "Keep an integer `minFreq` pointing to the smallest non-empty frequency bucket.",
        "Every `get` or update calls `promote(x)`: move `x` from `freq` to `freq + 1`, bumping `minFreq` if `freqs[minFreq]` empties.",
        "On overflow in `put`, evict the LRU tail node inside `freqs[minFreq]`, then insert the new node into `freqs[1]` with `minFreq = 1`."
      ],
      "explanation": [
        {
          "line": "if (f == minFreq && freqs[f]->size == 0) minFreq++;",
          "note": "Because `x` moved to `f + 1`, if bucket `f` was `minFreq` and is now empty, the new minimum must be `f + 1`."
        },
        {
          "line": "Node* victim = fl->tail->prev;",
          "note": "Evicting from the tail of `freqs[minFreq]` gives exact LRU tie-breaking."
        },
        {
          "line": "while (!freqs.count(minFreq) || freqs[minFreq]->size == 0) minFreq++;",
          "note": "Keeps `minFreq` valid even after erasing the last node of the minimum frequency bucket."
        }
      ],
      "dryRun": [
        {
          "step": "put 10, 20, 30",
          "detail": "All enter `freq=1`: `(30:300) (20:200) (10:100)`, `minFreq = 1`."
        },
        {
          "step": "get(10), get(10), get(20)",
          "detail": "`30` stays at `freq=1`, `20` moves to `freq=2`, `10` moves to `freq=3`."
        },
        {
          "step": "put(40, 400)",
          "detail": "Cache full -> evicts `30` (`minFreq=1`), inserts `40` at `freq=1`."
        },
        {
          "step": "eraseKey(20)",
          "detail": "Removes `20` from `freq=2`; `40` remains at `freq=1` so `minFreq` stays `1`."
        }
      ],
      "timeComplexity": "get / put / erase: `O(1)` average | Space: `O(capacity)`"
    },
    "stlGuide": {
      "problem": "Build an `O(1)` LFU Cache cleanly using `std::list::splice` and two hash maps with zero manual memory management.",
      "approach": [
        "Use `unordered_map<int, list<Entry>> buckets` to group entries by frequency.",
        "Use `unordered_map<int, list<Entry>::iterator> pos` to jump directly to any key's list node.",
        "Call `splice` in `promote` to move nodes between frequency buckets in `O(1)` without copying."
      ],
      "explanation": [
        {
          "line": "buckets[f + 1].splice(buckets[f + 1].begin(), buckets[f], it);",
          "note": "Transfers the node directly to the front of bucket `f + 1` in `O(1)` while keeping its iterator valid."
        },
        {
          "line": "if (f == minFreq && buckets[f].empty()) minFreq++;",
          "note": "Tracks the active minimum frequency without scanning buckets."
        }
      ],
      "dryRun": [
        {
          "step": "put 10, 20, 30",
          "detail": "All start in `buckets[1]`."
        },
        {
          "step": "get(10), get(10), get(20)",
          "detail": "`30` remains in `buckets[1]`, `20` in `buckets[2]`, `10` in `buckets[3]`."
        },
        {
          "step": "put(40, 400)",
          "detail": "Evicts `30` -> `get(30)` returns `-1`, while `get(10)` and `get(40)` return `100` and `400`."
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
