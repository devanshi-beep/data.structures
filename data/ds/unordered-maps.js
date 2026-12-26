window.DSA_REGISTER_DS({
  "id": "unordered-maps",
  "num": 18,
  "category": "B",
  "title": "Unordered Maps",
  "shortDesc": "C++-style associative hash-bucket map mirroring std::unordered_map semantics: unique keys, configurable max_load_factor, rehash/reserve, at(), and operator[].",
  "parentRelationship": "Concrete C++ container model implementing the `Hash Map` (#16) ADT on top of a `Hash Table` (#15). Paired conceptually with `std::map` (ordered Red-Black Tree) — see comparison **Hash Map vs Ordered Map**.",
  "tags": [
    "std::unordered_map",
    "Buckets",
    "max_load_factor",
    "reserve",
    "Average O(1)",
    "C++17"
  ],
  "intro": {
    "what": "An Unordered Map is the standard C++ hash-bucket dictionary (`std::unordered_map<Key, T, Hash, KeyEqual>`). It enforces **unique keys**, organizes entries into dynamically resized **buckets**, and exposes fine-grained hash-policy controls: `bucket_count()`, `bucket(key)`, `bucket_size(i)`, `load_factor()`, `max_load_factor()`, `rehash(n)`, and `reserve(n)`.",
    "purpose": "To give C++ developers a production-ready, customizable hash map with average `O(1)` operations, pointer/reference stability across rehashes, and explicit control over memory/collision tuning.",
    "whyDeveloped": "Early C++98 had only tree-based `std::map` (`O(log n)`). C++11 standardized `std::unordered_map` (from TR1) to deliver true average `O(1)` associative lookup directly in the standard library.",
    "problemSolved": "Eliminates manual chaining/rehashing boilerplate while providing `operator[]`, exception-safe `at()`, C++17 `try_emplace` / `insert_or_assign`, and bucket diagnostics.",
    "whereUsed": [
      "Default dictionary choice in modern C++ systems, games, and competitive programming",
      "Symbol tables, AST metadata maps, and memoization caches",
      "Event dispatch tables (`eventName -> callback`)",
      "Adjacency maps for dynamically labeled graphs"
    ],
    "whenToUse": [
      "You need average `O(1)` key-value operations in C++ and order does not matter",
      "You want bucket/load-factor control (`reserve`) to avoid repeated rehashing",
      "You need pointer/reference stability to mapped values across insertions"
    ],
    "whenToAvoid": [
      "You need keys in sorted order or want `lower_bound` / `upper_bound` (use `std::map`)",
      "You face adversarial hash-collision tests without a custom randomized hash (e.g., `splitmix64`)",
      "You need maximum cache locality for tiny maps (a sorted `std::vector<pair>` is often faster below ~32 items)"
    ]
  },
  "internalWorking": {
    "overview": "Per the C++ standard, `std::unordered_map` is implemented with **separate chaining** (almost always a bucket array pointing into a **single singly-linked list** holding all elements, which makes iteration `O(n)` instead of `O(n + B)`!). Default `max_load_factor()` is `1.0f`. When an insertion would exceed `bucket_count() * max_load_factor()`, the container allocates a larger prime-sized bucket array and relinks existing nodes.",
    "memoryLayout": "Each entry is a heap-allocated node holding `std::pair<const Key, T>`, a `next` pointer, and often a cached `size_t hash_code` (libstdc++ caches hash codes for complex types like `std::string` so rehashing skips recomputing hashes!).",
    "organization": "Elements sharing the same `hash(key) % bucket_count()` occupy contiguous segments of the internal list (a bucket). `begin(b)` and `end(b)` iterate just bucket `b`.",
    "accessMechanism": "`hasher(key) % bucket_count()` locates the bucket in `O(1)`, followed by `KeyEqual` comparisons across that bucket's nodes. `at(k)` throws `std::out_of_range` if missing; `operator[](k)` inserts `T{}` if missing.",
    "properties": [
      "**Single-linked chaining**: Allows `O(n)` full traversal and `O(1)` node relinking on rehash.",
      "**Iterator vs reference invalidation**: Rehash **invalidates all iterators** (`begin()`/`end()`), yet **references and pointers to elements stay valid**!",
      "**`reserve(n)` vs `rehash(b)`**: `reserve(n)` sets bucket count to fit `n` elements without rehashing (`ceil(n / max_load_factor)`), whereas `rehash(b)` requests at least `b` buckets directly.",
      "**`const Key`**: Keys are immutable once inserted (`value_type` is `std::pair<const Key, T>`)."
    ],
    "allocation": "Uses the template `Allocator` (default `std::allocator`). Every unique key allocates a node; the bucket pointer array is allocated separately and replaced on rehash.",
    "pointersRefs": "Deleting an element invalidates only iterators/references to that erased element. Inserting without rehash keeps all iterators valid; inserting WITH rehash invalidates iterators but preserves element references.",
    "diagram": "libstdc++ std::unordered_map Layout (Separate Chaining over One List)\n\n  buckets[]:\n   [0] ──────────────┐\n   [1] -> nullptr    ▼\n   [2] ──────────► [node(10:1)] -> [node(40:4)] -> [node(30:3)] -> nullptr\n                     ^  bucket 0      ^  bucket 2\n   (bucket[b] stores pointer to node BEFORE first element of bucket b)"
  },
  "crud": {
    "create": {
      "summary": "Add unique `(key, value)` entries via `insert`, `emplace`, `try_emplace`, `insert_or_assign`, or `operator[]`.",
      "details": [
        "`try_emplace(k, args...)` constructs value in place ONLY if `k` is absent (C++17).",
        "`insert(pair)` rejects duplicates and returns `pair<iterator, bool>`.",
        "`operator[](k) = v` inserts default `T{}` first if missing, then assigns `v`."
      ]
    },
    "read": {
      "summary": "Look up by key with `find(k)`, `count(k)`, or bounds-checked `at(k)`.",
      "details": [
        "`find(k)` returns an iterator (`end()` if missing) without mutating the map.",
        "`at(k)` returns `T&` or throws `std::out_of_range` if absent (usable on `const` maps!).",
        "`count(k)` returns `1` if present, `0` otherwise."
      ]
    },
    "update": {
      "summary": "Modify mapped values via iterator, `at(k)`, `operator[](k)`, or `insert_or_assign(k, v)`.",
      "details": [
        "`it->second = newVal` updates directly after a `find(k)` check.",
        "`insert_or_assign(k, newVal)` updates existing keys or inserts new ones in C++17.",
        "`operator[](k) = newVal` works for default-constructible types."
      ]
    },
    "deleteOp": {
      "summary": "Remove entries by key, by iterator, or clear the entire map.",
      "details": [
        "`erase(key)` removes the matching node and returns `1` (or `0` if not found).",
        "`erase(it)` removes in `O(1)` average time and returns an iterator to the next element (safe inside loops!).",
        "`clear()` destroys all nodes (usually keeping bucket capacity allocated)."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "CustomUnorderedMap<int,int> um(5, 1.0f)",
        "state": "B=5, n=0, load=0.00"
      },
      {
        "step": "2",
        "operation": "insert(10,100), (20,200), (30,300), (40,400), (50,500)",
        "state": "B=5, n=5, load=1.00 | {10:100,20:200,30:300,40:400,50:500}"
      },
      {
        "step": "3",
        "operation": "at(30) & find(99)",
        "state": "at(30)=300; find(99)==end"
      },
      {
        "step": "4",
        "operation": "um[30] = 35",
        "state": "30 updated in place -> {10:100,20:200,30:35,40:400,50:500}"
      },
      {
        "step": "5",
        "operation": "erase(20)",
        "state": "n=4, load=0.80 | {10:100,30:35,40:400,50:500}"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "B=5, n=4, load=0.80 | {10:100,30:35,40:400,50:500}"
      }
    ],
    "specialCases": {
      "summary": "Most `std::unordered_map` bugs come from `operator[]` misuse, anti-hash collisions, or iterator invalidation during rehash.",
      "limitations": [
        {
          "title": "Predictable `std::hash<int>` (Anti-Hash Hacking)",
          "explanation": "In GCC libstdc++, `std::hash<int>` is often the identity function (`h(x) = x`). Adversarial multiples of the bucket count force `O(n^2)` total time.",
          "workaround": "Pass a randomized `splitmix64` custom hash functor in competitive programming or untrusted-input services.",
          "complexity": "O(n) per op if attacked"
        },
        {
          "title": "Default-Insertion Side Effect of `operator[]`",
          "explanation": "`if (um[k] == 0)` silently inserts `k -> 0` even when you only wanted to check `k`.",
          "workaround": "Use `um.find(k)` or `um.count(k)` before reading.",
          "complexity": "O(1) avg"
        },
        {
          "title": "Erasing While Iterating",
          "explanation": "Calling `um.erase(it)` invalidates `it`; incrementing `++it` afterward is undefined behavior.",
          "workaround": "Write `it = um.erase(it);` when erasing inside a loop.",
          "complexity": "O(1) avg"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key, val;\n    Node* next;\n};\n\nNode* table[SIZE];\nint totalCount = 0;\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nvoid insert(int key, int val) {\n    int idx = hashFunc(key);\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {\n        if (temp->key == key) {\n            temp->val = val;\n            return;\n        }\n    }\n    table[idx] = new Node{key, val, table[idx]};\n    totalCount++;\n}\n\nvoid findKey(int key) {\n    int idx = hashFunc(key);\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {\n        if (temp->key == key) {\n            cout << \"find(\" << key << \") = \" << temp->val << \"\\n\";\n            return;\n        }\n    }\n    cout << \"find(\" << key << \") = not found\\n\";\n}\n\nvoid eraseKey(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            totalCount--;\n            cout << \"Erased \" << key << \"\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << \"Key \" << key << \" not found\\n\";\n}\n\nvoid displayStats() {\n    double load = static_cast<double>(totalCount) / SIZE;\n    cout << \"size=\" << totalCount << \", buckets=\" << SIZE << \", load=\" << load << \"\\n\";\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        cout << \"[\" << i << \"] -> \";\n        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)\n            cout << \"(\" << temp->key << \":\" << temp->val << \") \";\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    insert(10, 100);\n    insert(20, 200);\n    insert(33, 330);\n    insert(47, 470);\n    insert(20, 250);\n    displayStats();\n    findKey(33);\n    findKey(99);\n    eraseKey(20);\n    eraseKey(99);\n    displayStats();\n    return 0;\n}",
    "scratchOutput": "size=4, buckets=10, load=0.4\n[0] -> (20:250) (10:100) \n[3] -> (33:330) \n[7] -> (47:470) \nfind(33) = 330\nfind(99) = not found\nErased 20\nKey 99 not found\nsize=3, buckets=10, load=0.3\n[0] -> (10:100) \n[3] -> (33:330) \n[7] -> (47:470) ",
    "codeSections": [
      {
        "title": "Buckets & Element Counter",
        "explanation": "Tracks `table[SIZE]` (`SIZE = 10`) alongside `totalCount` so load factor (`totalCount / SIZE`) is always `O(1)` to compute."
      },
      {
        "title": "Insert / Update",
        "explanation": "`insert` updates existing keys in place without changing `totalCount`, and prepends new nodes while incrementing `totalCount`."
      },
      {
        "title": "Lookup & Safe Erase",
        "explanation": "`findKey` searches one bucket chain; `eraseKey` unlinks head or interior nodes and decrements `totalCount`."
      },
      {
        "title": "Bucket Diagnostics",
        "explanation": "`displayStats` prints `size`, `buckets`, and `load` alongside non-empty bucket chains."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "Direct C++17 STL demonstration using `<unordered_map>`, including safe lookup, C++17 `insert_or_assign`, custom hash functor for `std::pair<int,int>`, and bucket inspection.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid printSorted(const unordered_map<int, int>& um) {\n    vector<pair<int, int>> v(um.begin(), um.end());\n    sort(v.begin(), v.end());\n    cout << \"{ \";\n    for (auto& p : v) cout << p.first << \":\" << p.second << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    unordered_map<int, int> um;\n    um.reserve(10);\n    um[10] = 100;\n    um[20] = 200;\n    um[33] = 330;\n    um[47] = 470;\n    printSorted(um);\n\n    cout << \"at(33) = \" << um.at(33) << \"\\n\";\n    cout << \"find(99) missing? \" << (um.find(99) == um.end() ? \"Yes\" : \"No\") << \"\\n\";\n\n    um[20] = 250;\n    um.erase(33);\n    printSorted(um);\n    cout << \"size=\" << um.size() << \", buckets=\" << um.bucket_count()\n         << \", load=\" << um.load_factor() << \"\\n\";\n    return 0;\n}",
    "stlOutput": "{ 10:100 20:200 33:330 47:470 }\nat(33) = 330\nfind(99) missing? Yes\n{ 10:100 20:250 47:470 }\nsize=3, buckets=11, load=0.272727",
    "stlHighlights": [
      {
        "aspect": "Custom Hash Functor",
        "detail": "`std::pair` has no default `std::hash` in C++17 — supply a functor like `PairHash` combining hashes cleanly."
      },
      {
        "aspect": "Pre-sizing (`reserve`)",
        "detail": "Call `um.reserve(N)` before bulk inserts to prevent repeated reallocations and keep latency flat."
      },
      {
        "aspect": "Safe Erasure Loop",
        "detail": "Use `for (auto it = um.begin(); it != um.end(); ) { if (cond) it = um.erase(it); else ++it; }`."
      },
      {
        "aspect": "Unordered Guarantee",
        "detail": "Iteration order is unspecified and may differ across compilers or runs — never rely on it."
      }
    ],
    "codeGuide": {
      "problem": "Model `std::unordered_map` basics from scratch: unique key-value buckets, upsert, lookup, erase, and load-factor reporting.",
      "approach": [
        "Use a fixed array of 10 bucket pointers with separate chaining.",
        "Maintain `totalCount` to compute `load = totalCount / SIZE` in constant time.",
        "Implement `insert` (upsert), `findKey`, `eraseKey`, and `displayStats`."
      ],
      "explanation": [
        {
          "line": "int totalCount = 0;",
          "note": "Tracks number of stored unique keys for O(1) size and load factor."
        },
        {
          "line": "double load = static_cast<double>(totalCount) / SIZE;",
          "note": "Casts to `double` to avoid integer division truncation."
        },
        {
          "line": "if (temp->key == key) { temp->val = val; return; }",
          "note": "Updates existing key without incrementing `totalCount`."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 10, 20, 33, 47",
          "detail": "Buckets 0 (20, 10), 3 (33), 7 (47); totalCount = 4, load = 0.4."
        },
        {
          "step": "2. insert(20, 250)",
          "detail": "Key 20 updates in place; totalCount stays 4."
        },
        {
          "step": "3. findKey(33) & findKey(99)",
          "detail": "Prints 330 for 33 and not found for 99."
        },
        {
          "step": "4. eraseKey(20) & eraseKey(99)",
          "detail": "Deletes 20 so totalCount = 3, load = 0.3; 99 prints not found."
        }
      ],
      "timeComplexity": "Average O(1) for insert, find, update, and erase; worst case O(n) if all keys collide in one bucket. Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Show core `std::unordered_map` features: `reserve`, `operator[]`, `at`, `find`, `erase`, `bucket_count`, and `load_factor`.",
      "approach": [
        "Pre-size buckets with `reserve(10)` to avoid repeated rehashing.",
        "Use `at()` when a key must exist and `find()` when it may be missing.",
        "Sort entries before printing for deterministic stdout."
      ],
      "explanation": [
        {
          "line": "um.reserve(10);",
          "note": "Pre-allocates enough buckets for at least 10 elements."
        },
        {
          "line": "um.at(33)",
          "note": "Reads key 33 safely without inserting a default value."
        },
        {
          "line": "um.bucket_count() / um.load_factor()",
          "note": "Exposes internal hash-table bucket count and load factor."
        }
      ],
      "dryRun": [
        {
          "step": "1. Reserve & insert 4 keys",
          "detail": "Sorted map: { 10:100 20:200 33:330 47:470 }."
        },
        {
          "step": "2. Read 33 & check 99",
          "detail": "at(33) returns 330; find(99) equals end()."
        },
        {
          "step": "3. Update 20 & erase 33",
          "detail": "Final map: { 10:100 20:250 47:470 }, size=3."
        }
      ],
      "timeComplexity": "Average O(1) for insert, at, find, update, and erase; O(n log n) only to sort output."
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
        "why": "Default-constructed map allocates minimal/zero buckets until first insert (or `O(B)` with initial size)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amort",
        "worst": "O(n)",
        "space": "O(1) amort",
        "why": "Average constant; single rehash is `O(n)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`find` / `count` check one hash bucket."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`at(k)` and `operator[](k)` hash key and scan its bucket."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`insert_or_assign` / `it->second` update in place."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`erase(key)` or `erase(it)` unlinks node."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Single internal linked list in `std::unordered_map` visits all `n` nodes in `O(n)` (custom vector-of-lists is `O(n + B)`)."
      }
    ],
    "note": "In Codeforces/competitive programming, always attach a custom `splitmix64` hash to `std::unordered_map<int, int>` or use `gp_hash_table` to avoid `O(n^2)` anti-hash hack tests."
  },
  "practicalUses": {
    "realWorld": [
      "High-throughput C++ services mapping request IDs or handles to state objects",
      "Compiler AST/IR maps and dynamic property dictionaries",
      "Game engines mapping entity IDs to component records"
    ],
    "programming": [
      "Instant memoization of states with `try_emplace`",
      "Grouping records by key (`unordered_map<string, vector<Record>>`)",
      "Custom-key caching with user-defined hash functors"
    ],
    "competitive": [
      "Fast frequency maps when sorted iteration is unnecessary",
      "Prefix-sum lookups and 2-sum / 4-sum reductions",
      "Grid coordinate dictionaries using `PairHash`"
    ],
    "interviews": [
      "Explain `operator[]` vs `at()` vs `find()` vs `insert_or_assign()`",
      "Explain iterator vs reference invalidation during `rehash()`",
      "Compare `std::unordered_map` vs `std::map` trade-offs"
    ],
    "algorithms": [
      "Subarray sum equals K",
      "Sliding window distinct count (`freq[x]--`, erase when 0)",
      "LRU Cache hash index"
    ],
    "problems": [
      "Two Sum (LeetCode 1)",
      "Subarray Sum Equals K (LeetCode 560)",
      "Longest Substring with At Most K Distinct Characters (LeetCode 340)",
      "Brick Wall (LeetCode 554)",
      "Insert Delete GetRandom O(1) (LeetCode 380)"
    ]
  }
});
