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
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <functional>\n#include <stdexcept>\n#include <algorithm>\n#include <cmath>\n#include <utility>\n\ntemplate <typename K, typename V, typename Hash = std::hash<K>>\nclass CustomUnorderedMap {\nprivate:\n    struct Node {\n        K key;\n        V value;\n        Node* next;\n        Node(const K& k, const V& v, Node* n) : key(k), value(v), next(n) {}\n    };\n\n    std::vector<Node*> buckets;\n    size_t elemCount;\n    float maxLoad;\n    Hash hasher;\n\n    static bool isPrime(size_t n) {\n        if (n < 2) return false;\n        if (n == 2 || n == 3) return true;\n        if (n % 2 == 0 || n % 3 == 0) return false;\n        for (size_t i = 5; i * i <= n; i += 6) {\n            if (n % i == 0 || n % (i + 2) == 0) return false;\n        }\n        return true;\n    }\n\n    static size_t nextPrime(size_t n) {\n        while (!isPrime(n)) ++n;\n        return n;\n    }\n\n    void maybeGrow() {\n        if (static_cast<float>(elemCount + 1) > maxLoad * buckets.size()) {\n            size_t target = nextPrime(std::max<size_t>(buckets.size() * 2, 5));\n            rehash(target);\n        }\n    }\n\npublic:\n    explicit CustomUnorderedMap(size_t initialBuckets = 5, float maxLoadFactorVal = 1.0f)\n        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),\n          elemCount(0),\n          maxLoad(maxLoadFactorVal > 0.0f ? maxLoadFactorVal : 1.0f) {}\n\n    ~CustomUnorderedMap() { clear(); }\n\n    CustomUnorderedMap(const CustomUnorderedMap&) = delete;\n    CustomUnorderedMap& operator=(const CustomUnorderedMap&) = delete;\n\n    // Hash-policy interface mirroring std::unordered_map\n    size_t size() const { return elemCount; }\n    bool empty() const { return elemCount == 0; }\n    size_t bucket_count() const { return buckets.size(); }\n    float load_factor() const {\n        return static_cast<float>(elemCount) / static_cast<float>(buckets.size());\n    }\n    float max_load_factor() const { return maxLoad; }\n    void max_load_factor(float ml) { if (ml > 0.0f) maxLoad = ml; }\n\n    size_t bucket(const K& key) const {\n        return hasher(key) % buckets.size();\n    }\n\n    size_t bucket_size(size_t b) const {\n        size_t cnt = 0;\n        Node* curr = buckets[b];\n        while (curr != nullptr) { ++cnt; curr = curr->next; }\n        return cnt;\n    }\n\n    void rehash(size_t n) {\n        size_t minNeeded = static_cast<size_t>(std::ceil(static_cast<double>(elemCount) / maxLoad));\n        size_t newCap = nextPrime(std::max(n, std::max<size_t>(minNeeded, 1)));\n        if (newCap == buckets.size()) return;\n        std::vector<Node*> newBuckets(newCap, nullptr);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                size_t idx = hasher(curr->key) % newCap;\n                curr->next = newBuckets[idx];\n                newBuckets[idx] = curr;\n                curr = nxt;\n            }\n        }\n        buckets.swap(newBuckets);\n    }\n\n    void reserve(size_t expectedElements) {\n        size_t needed = static_cast<size_t>(std::ceil(static_cast<double>(expectedElements) / maxLoad));\n        if (needed > buckets.size()) rehash(needed);\n    }\n\n    void clear() {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                delete curr;\n                curr = nxt;\n            }\n            buckets[i] = nullptr;\n        }\n        elemCount = 0;\n    }\n\n    // CREATE: insert without overwriting\n    bool insert(const K& key, const V& value) {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return false;\n        }\n        maybeGrow();\n        idx = bucket(key);\n        buckets[idx] = new Node(key, value, buckets[idx]);\n        ++elemCount;\n        return true;\n    }\n\n    // READ: throws std::out_of_range if absent\n    V& at(const K& key) {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return c->value;\n        }\n        throw std::out_of_range(\"CustomUnorderedMap::at: key not found\");\n    }\n\n    const V& at(const K& key) const {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return c->value;\n        }\n        throw std::out_of_range(\"CustomUnorderedMap::at: key not found\");\n    }\n\n    size_t count(const K& key) const {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return 1;\n        }\n        return 0;\n    }\n\n    // UPDATE / UPSERT via operator[]\n    V& operator[](const K& key) {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return c->value;\n        }\n        maybeGrow();\n        idx = bucket(key);\n        buckets[idx] = new Node(key, V(), buckets[idx]);\n        ++elemCount;\n        return buckets[idx]->value;\n    }\n\n    // DELETE\n    size_t erase(const K& key) {\n        size_t idx = bucket(key);\n        Node* curr = buckets[idx];\n        Node* prev = nullptr;\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                if (prev == nullptr) buckets[idx] = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                --elemCount;\n                return 1;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return 0;\n    }\n\n    void displaySorted() const {\n        std::vector<std::pair<K, V>> items;\n        items.reserve(elemCount);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            for (Node* c = buckets[i]; c != nullptr; c = c->next) {\n                items.push_back(std::make_pair(c->key, c->value));\n            }\n        }\n        std::sort(items.begin(), items.end());\n        std::cout << \"{ \";\n        for (size_t i = 0; i < items.size(); ++i) {\n            std::cout << items[i].first << \":\" << items[i].second;\n            if (i + 1 < items.size()) std::cout << \", \";\n        }\n        std::cout << \" } | size=\" << elemCount << \", buckets=\" << buckets.size()\n                  << \", load=\" << load_factor() << \"\\n\";\n    }\n};\n\nint main() {\n    CustomUnorderedMap<int, int> um(5, 1.0f);\n\n    std::cout << \"=== CREATE ===\\n\";\n    um.insert(10, 100);\n    um.insert(20, 200);\n    um.insert(30, 300);\n    um.insert(40, 400);\n    um.insert(50, 500);\n    um.displaySorted();\n\n    std::cout << \"=== READ ===\\n\";\n    std::cout << \"at(30) = \" << um.at(30) << \", count(99) = \" << um.count(99) << \"\\n\";\n    try {\n        std::cout << um.at(99) << \"\\n\";\n    } catch (const std::out_of_range& e) {\n        std::cout << \"Caught expected exception: \" << e.what() << \"\\n\";\n    }\n\n    std::cout << \"=== UPDATE (30 -> 35) & RESERVE ===\\n\";\n    um[30] = 35;\n    um.reserve(10); // ensures capacity >= 10 without rehashing per insert\n    um.displaySorted();\n\n    std::cout << \"=== DELETE (20) ===\\n\";\n    std::cout << \"erase(20) returned: \" << um.erase(20) << \"\\n\";\n    um.displaySorted();\n    return 0;\n}",
    "scratchOutput": "=== CREATE ===\n{ 10:100, 20:200, 30:300, 40:400, 50:500 } | size=5, buckets=5, load=1\n=== READ ===\nat(30) = 300, count(99) = 0\nCaught expected exception: CustomUnorderedMap::at: key not found\n=== UPDATE (30 -> 35) & RESERVE ===\n{ 10:100, 20:200, 30:35, 40:400, 50:500 } | size=5, buckets=11, load=0.454545\n=== DELETE (20) ===\nerase(20) returned: 1\n{ 10:100, 30:35, 40:400, 50:500 } | size=4, buckets=11, load=0.363636",
    "codeSections": [
      {
        "title": "Full Hash-Policy API",
        "explanation": "Implements `bucket_count()`, `bucket(k)`, `bucket_size(b)`, `load_factor()`, `max_load_factor()`, `rehash(n)`, and `reserve(n)` matching `std::unordered_map` semantics."
      },
      {
        "title": "Exception-Safe `at()` vs Upsert `operator[]`",
        "explanation": "`at()` throws `std::out_of_range` when the key is missing (never mutates the map), whereas `operator[]` default-inserts `V()` if absent and returns a mutable reference."
      },
      {
        "title": "Default `max_load_factor = 1.0f`",
        "explanation": "Mirrors the C++ standard's default threshold, growing to the next prime when `elemCount + 1 > maxLoad * buckets.size()`."
      },
      {
        "title": "Node Relinking in `rehash()`",
        "explanation": "Reuses already-allocated `Node` objects directly, preserving pointer/reference stability for mapped values."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "Direct C++17 STL demonstration using `<unordered_map>`, including safe lookup, C++17 `insert_or_assign`, custom hash functor for `std::pair<int,int>`, and bucket inspection.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\n#include <utility>\n#include <stdexcept>\n\nstruct PairHash {\n    size_t operator()(const std::pair<int, int>& p) const {\n        size_t h1 = std::hash<int>()(p.first);\n        size_t h2 = std::hash<int>()(p.second);\n        return h1 ^ (h2 + 0x9e3779b9 + (h1 << 6) + (h1 >> 2));\n    }\n};\n\nvoid printSorted(const std::unordered_map<int, int>& um) {\n    std::vector<std::pair<int, int>> v(um.begin(), um.end());\n    std::sort(v.begin(), v.end());\n    std::cout << \"{ \";\n    for (size_t i = 0; i < v.size(); ++i) {\n        std::cout << v[i].first << \":\" << v[i].second;\n        if (i + 1 < v.size()) std::cout << \", \";\n    }\n    std::cout << \" }\\n\";\n}\n\nint main() {\n    std::unordered_map<int, int> um;\n    um.reserve(10);\n\n    // CREATE\n    um.insert(std::make_pair(10, 100));\n    um.emplace(20, 200);\n    um.try_emplace(30, 300);\n    um[40] = 400;\n    um.insert_or_assign(50, 500);\n    std::cout << \"After CREATE: \";\n    printSorted(um);\n\n    // READ\n    std::cout << \"at(30) = \" << um.at(30) << \"\\n\";\n    auto it = um.find(99);\n    std::cout << \"find(99) missing? \" << (it == um.end() ? \"YES\" : \"NO\") << \"\\n\";\n\n    // UPDATE\n    um.insert_or_assign(30, 35);\n    std::cout << \"After UPDATE (30->35): \";\n    printSorted(um);\n\n    // DELETE\n    um.erase(20);\n    std::cout << \"After DELETE (20): \";\n    printSorted(um);\n    std::cout << \"buckets=\" << um.bucket_count() << \", load=\" << um.load_factor() << \"\\n\";\n\n    // Custom key example: pair<int, int>\n    std::unordered_map<std::pair<int, int>, int, PairHash> grid;\n    grid[std::make_pair(2, 3)] = 42;\n    std::cout << \"grid[(2,3)] = \" << grid.at(std::make_pair(2, 3)) << \"\\n\";\n    return 0;\n}",
    "stlOutput": "After CREATE: { 10:100, 20:200, 30:300, 40:400, 50:500 }\nat(30) = 300\nfind(99) missing? YES\nAfter UPDATE (30->35): { 10:100, 20:200, 30:35, 40:400, 50:500 }\nAfter DELETE (20): { 10:100, 30:35, 40:400, 50:500 }\nbuckets=11, load=0.363636\ngrid[(2,3)] = 42",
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
