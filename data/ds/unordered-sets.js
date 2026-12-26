window.DSA_REGISTER_DS({
  "id": "unordered-sets",
  "num": 19,
  "category": "B",
  "title": "Unordered Sets",
  "shortDesc": "C++-style hash-bucket unique-key container mirroring std::unordered_set semantics: bucket_count, load_factor, reserve/rehash, duplicate rejection, and O(1) avg membership.",
  "parentRelationship": "Concrete C++ container model implementing the `Hash Set` (#17) ADT on top of a `Hash Table` (#15). Sibling to `std::unordered_map` (#18, key-value), `std::set` (sorted Red-Black Tree), and `std::unordered_multiset` (allows duplicates).",
  "tags": [
    "std::unordered_set",
    "Unique Keys",
    "Buckets",
    "reserve",
    "Average O(1)",
    "C++17"
  ],
  "intro": {
    "what": "An Unordered Set is the standard C++ hash-based set (`std::unordered_set<Key, Hash, KeyEqual>`). It maintains a collection of **unique, immutable keys** distributed into dynamically resized hash buckets, giving average `O(1)` insertion, membership testing, and deletion without maintaining sorted order.",
    "purpose": "To provide fast deduplication and presence/absence checks in C++ with zero boilerplate and explicit hash-table tuning controls.",
    "whyDeveloped": "Standardized in C++11 alongside `std::unordered_map` so programs that do not need `std::set`'s sorted ordering avoid paying `O(log n)` per operation.",
    "problemSolved": "Eliminates writing custom bucket chaining and rehashing for unique-key lookup tables, while exposing `bucket_count()`, `load_factor()`, `reserve()`, and `rehash()`.",
    "whereUsed": [
      "Visited-state tracking in BFS/DFS and backtracking searches",
      "Deduplicating logs, IDs, words, and file paths in C++ utilities",
      "Fast blocklists/allowlists in networking and compiler passes",
      "Linear-time expected set intersection and difference algorithms"
    ],
    "whenToUse": [
      "Keys must be unique and order does not matter",
      "Average `O(1)` insert/find/erase is prioritized over worst-case `O(log n)`",
      "You want `reserve()` to pre-allocate buckets before bulk ingestion"
    ],
    "whenToAvoid": [
      "You need sorted traversal, minimum/maximum extraction, or range queries (use `std::set`)",
      "Duplicate elements must be stored (use `std::multiset` or `std::unordered_multiset`)",
      "You want tiny memory footprint for dense integers `0..N-1` (use `std::bitset` or `vector<char>`)"
    ]
  },
  "internalWorking": {
    "overview": "Like `std::unordered_map`, `std::unordered_set` uses **separate chaining** with a bucket pointer array and a single linked list of unique-key nodes. Default `max_load_factor()` is `1.0f`. Inserting an existing key is a no-op returning `pair{existingIt, false}`. When `size() + 1 > max_load_factor() * bucket_count()`, it rehashes to a larger prime bucket count.",
    "memoryLayout": "Heap-allocated bucket array (`Node*` pointers) plus one heap node per distinct key containing `{Key key, Node* next}` (and optionally cached hash code in libstdc++).",
    "organization": "Each unique key appears in exactly one bucket determined by `hasher(key) % bucket_count()`. Iteration order is unspecified and changes after rehashing.",
    "accessMechanism": "Hash the key once to jump directly to its bucket, then compare equality along that bucket chain. No random indexing or ordered predecessor/successor operations exist.",
    "properties": [
      "**Immutable keys**: Stored keys are `const`; modifying them requires `erase` + `insert` (or C++17 `extract()` + reinsert).",
      "**Duplicate rejection**: `insert(x).second` is `true` only when `x` was absent before the call.",
      "**Iterator vs reference stability**: Rehashing invalidates iterators, while pointers/references to existing keys remain valid.",
      "**C++17 note**: `.contains(x)` was added in C++20; in C++17 use `find(x) != end()` or `count(x) > 0`."
    ],
    "allocation": "Allocates one node per unique key and a dynamic bucket pointer array resized during `rehash()` / `reserve()`.",
    "pointersRefs": "Erasing an element invalidates only iterators/references to that specific element; other nodes remain valid until erased or cleared.",
    "diagram": "CustomUnorderedSet<int>  (B = 5, maxLoad = 1.0)\n\n  bucket(k) = hash(k) % 5\n  [0] -> [50] -> [40] -> [30] -> [20] -> [10] -> nullptr  (worst case if all % 5 == 0)\n\n  reserve(10) -> rehash to B = 11:\n  [6]->[50]  [7]->[40]  [8]->[30]  [9]->[20]  [10]->[10]  (chains length 1!)"
  },
  "crud": {
    "create": {
      "summary": "Insert unique keys via `insert(k)` or `emplace(args...)`; duplicates are cleanly rejected.",
      "details": [
        "Checks bucket for existing match before allocating.",
        "Returns `{true}` (or `{iter, true}` in STL) if newly inserted, `{false}` if duplicate.",
        "Triggers rehash automatically when load exceeds `max_load_factor()`."
      ]
    },
    "read": {
      "summary": "Query membership via `find(k)`, `count(k)`, or custom `contains(k)` helper.",
      "details": [
        "Computes hash index and checks only that single bucket.",
        "`count(k)` returns strictly `0` or `1` since keys are unique."
      ]
    },
    "update": {
      "summary": "Replace `oldKey` with `newKey` using `erase(oldKey)` + `insert(newKey)` (or C++17 `extract`).",
      "details": [
        "Check `oldKey` exists before replacing.",
        "Re-insertion places `newKey` in its proper hash bucket.",
        "In C++17 STL, `auto nh = s.extract(oldKey);` lets you mutate `nh.value() = newKey;` and call `s.insert(std::move(nh));` without reallocating the node!"
      ]
    },
    "deleteOp": {
      "summary": "Remove a key by value (`erase(k)`), by iterator (`erase(it)`), or remove all (`clear()`).",
      "details": [
        "`erase(k)` returns `1` if removed, `0` if absent.",
        "Use `it = s.erase(it)` when filtering elements during iteration."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "CustomUnorderedSet<int> us(5, 1.0f)",
        "state": "B=5, n=0, load=0.00"
      },
      {
        "step": "2",
        "operation": "insert(10, 20, 30, 40, 50) + insert(20)",
        "state": "B=5, n=5, dup 20 rejected | {10,20,30,40,50}"
      },
      {
        "step": "3",
        "operation": "contains(30) & count(99)",
        "state": "contains(30)=true, count(99)=0"
      },
      {
        "step": "4",
        "operation": "update(30, 35) [erase+insert]",
        "state": "n=5 | {10,20,35,40,50}"
      },
      {
        "step": "5",
        "operation": "erase(20)",
        "state": "n=4, load=0.80 | {10,35,40,50}"
      },
      {
        "step": "6",
        "operation": "reserve(10) -> Final state",
        "state": "B=11, n=4, load=0.36 | {10,35,40,50}"
      }
    ],
    "specialCases": {
      "summary": "Be aware of C++17 API differences (no `.contains()`), anti-hash collision risk, and immutable keys.",
      "limitations": [
        {
          "title": "No `.contains()` in C++17",
          "explanation": "`std::unordered_set::contains()` was introduced in C++20 and will fail to compile under `-std=c++1z`.",
          "workaround": "Use `s.find(k) != s.end()` or `s.count(k) > 0`.",
          "complexity": "O(1) avg"
        },
        {
          "title": "Anti-Hash Attack on Integer Keys",
          "explanation": "Default `std::hash<int>` is often identity, letting crafted inputs degrade lookups to `O(n)`.",
          "workaround": "Provide a salted `splitmix64` custom hash functor.",
          "complexity": "O(n) if attacked"
        },
        {
          "title": "No `lower_bound` / Order Statistics",
          "explanation": "Unordered sets cannot find the smallest element `>= x` or the `k`-th element.",
          "workaround": "Use `std::set` (for `lower_bound`) or GNU PBDS `ordered_set` (for `k`-th element).",
          "complexity": "O(n) scan"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <functional>\n#include <algorithm>\n#include <cmath>\n\ntemplate <typename K, typename Hash = std::hash<K>>\nclass CustomUnorderedSet {\nprivate:\n    struct Node {\n        K key;\n        Node* next;\n        Node(const K& k, Node* n) : key(k), next(n) {}\n    };\n\n    std::vector<Node*> buckets;\n    size_t elemCount;\n    float maxLoad;\n    Hash hasher;\n\n    static bool isPrime(size_t n) {\n        if (n < 2) return false;\n        if (n == 2 || n == 3) return true;\n        if (n % 2 == 0 || n % 3 == 0) return false;\n        for (size_t i = 5; i * i <= n; i += 6) {\n            if (n % i == 0 || n % (i + 2) == 0) return false;\n        }\n        return true;\n    }\n\n    static size_t nextPrime(size_t n) {\n        while (!isPrime(n)) ++n;\n        return n;\n    }\n\n    void maybeGrow() {\n        if (static_cast<float>(elemCount + 1) > maxLoad * buckets.size()) {\n            rehash(nextPrime(std::max<size_t>(buckets.size() * 2, 5)));\n        }\n    }\n\npublic:\n    explicit CustomUnorderedSet(size_t initialBuckets = 5, float ml = 1.0f)\n        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),\n          elemCount(0),\n          maxLoad(ml > 0.0f ? ml : 1.0f) {}\n\n    ~CustomUnorderedSet() { clear(); }\n\n    CustomUnorderedSet(const CustomUnorderedSet&) = delete;\n    CustomUnorderedSet& operator=(const CustomUnorderedSet&) = delete;\n\n    size_t size() const { return elemCount; }\n    bool empty() const { return elemCount == 0; }\n    size_t bucket_count() const { return buckets.size(); }\n    float load_factor() const {\n        return static_cast<float>(elemCount) / static_cast<float>(buckets.size());\n    }\n    float max_load_factor() const { return maxLoad; }\n    void max_load_factor(float ml) { if (ml > 0.0f) maxLoad = ml; }\n    size_t bucket(const K& key) const { return hasher(key) % buckets.size(); }\n\n    void rehash(size_t n) {\n        size_t minNeeded = static_cast<size_t>(std::ceil(static_cast<double>(elemCount) / maxLoad));\n        size_t newCap = nextPrime(std::max(n, std::max<size_t>(minNeeded, 1)));\n        if (newCap == buckets.size()) return;\n        std::vector<Node*> nextBuckets(newCap, nullptr);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                size_t idx = hasher(curr->key) % newCap;\n                curr->next = nextBuckets[idx];\n                nextBuckets[idx] = curr;\n                curr = nxt;\n            }\n        }\n        buckets.swap(nextBuckets);\n    }\n\n    void reserve(size_t expected) {\n        size_t needed = static_cast<size_t>(std::ceil(static_cast<double>(expected) / maxLoad));\n        if (needed > buckets.size()) rehash(needed);\n    }\n\n    void clear() {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                delete curr;\n                curr = nxt;\n            }\n            buckets[i] = nullptr;\n        }\n        elemCount = 0;\n    }\n\n    // CREATE: returns true if inserted, false if duplicate\n    bool insert(const K& key) {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return false;\n        }\n        maybeGrow();\n        idx = bucket(key);\n        buckets[idx] = new Node(key, buckets[idx]);\n        ++elemCount;\n        return true;\n    }\n\n    // READ\n    size_t count(const K& key) const {\n        size_t idx = bucket(key);\n        for (Node* c = buckets[idx]; c != nullptr; c = c->next) {\n            if (c->key == key) return 1;\n        }\n        return 0;\n    }\n\n    bool contains(const K& key) const { return count(key) == 1; }\n\n    // DELETE\n    size_t erase(const K& key) {\n        size_t idx = bucket(key);\n        Node* curr = buckets[idx];\n        Node* prev = nullptr;\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                if (prev == nullptr) buckets[idx] = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                --elemCount;\n                return 1;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return 0;\n    }\n\n    // UPDATE: erase oldKey + insert newKey\n    bool update(const K& oldKey, const K& newKey) {\n        if (!contains(oldKey)) return false;\n        if (oldKey == newKey) return true;\n        if (contains(newKey)) return false;\n        erase(oldKey);\n        insert(newKey);\n        return true;\n    }\n\n    void displaySorted() const {\n        std::vector<K> vals;\n        vals.reserve(elemCount);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            for (Node* c = buckets[i]; c != nullptr; c = c->next) vals.push_back(c->key);\n        }\n        std::sort(vals.begin(), vals.end());\n        std::cout << \"{ \";\n        for (size_t i = 0; i < vals.size(); ++i) {\n            std::cout << vals[i] << (i + 1 < vals.size() ? \", \" : \" \");\n        }\n        std::cout << \"} | size=\" << elemCount << \", buckets=\" << buckets.size()\n                  << \", load=\" << load_factor() << \"\\n\";\n    }\n};\n\nint main() {\n    CustomUnorderedSet<int> us(5, 1.0f);\n\n    std::cout << \"=== CREATE ===\\n\";\n    us.insert(10);\n    us.insert(20);\n    us.insert(30);\n    us.insert(40);\n    us.insert(50);\n    std::cout << \"duplicate insert(20): \" << (us.insert(20) ? \"INSERTED\" : \"REJECTED\") << \"\\n\";\n    us.displaySorted();\n\n    std::cout << \"=== READ ===\\n\";\n    std::cout << \"contains(30): \" << (us.contains(30) ? \"true\" : \"false\")\n              << \", count(99): \" << us.count(99) << \"\\n\";\n\n    std::cout << \"=== UPDATE (30 -> 35) ===\\n\";\n    us.update(30, 35);\n    us.displaySorted();\n\n    std::cout << \"=== DELETE (20) & RESERVE(10) ===\\n\";\n    us.erase(20);\n    us.reserve(10);\n    us.displaySorted();\n    return 0;\n}",
    "scratchOutput": "=== CREATE ===\nduplicate insert(20): REJECTED\n{ 10, 20, 30, 40, 50 } | size=5, buckets=5, load=1\n=== READ ===\ncontains(30): true, count(99): 0\n=== UPDATE (30 -> 35) ===\n{ 10, 20, 35, 40, 50 } | size=5, buckets=5, load=1\n=== DELETE (20) & RESERVE(10) ===\n{ 10, 35, 40, 50 } | size=4, buckets=11, load=0.363636",
    "codeSections": [
      {
        "title": "Bucket & Load Factor API",
        "explanation": "Exposes `bucket_count()`, `bucket(key)`, `load_factor()`, `max_load_factor()`, `rehash()`, and `reserve()` just like `std::unordered_set`."
      },
      {
        "title": "Prime-Sized Rehashing",
        "explanation": "`rehash()` computes the next prime `>= max(n, ceil(elemCount / maxLoad))` and relinks existing `Node` pointers without allocating new nodes."
      },
      {
        "title": "Strict Uniqueness",
        "explanation": "`insert()` returns `false` on duplicate keys; `count()` returns strictly `0` or `1`."
      },
      {
        "title": "C++17 Compatible `contains()`",
        "explanation": "Our custom class includes `.contains()` for clarity while reminding readers that STL `std::unordered_set` added `.contains()` only in C++20."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_set",
    "stlNote": "Standard C++17 `std::unordered_set<int>` demonstrating CRUD, C++17 node-handle `extract()` update, deduplication, and bucket statistics.",
    "stlCode": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nvoid printSorted(const std::unordered_set<int>& us, const char* prefix) {\n    std::vector<int> v(us.begin(), us.end());\n    std::sort(v.begin(), v.end());\n    std::cout << prefix << \"{ \";\n    for (size_t i = 0; i < v.size(); ++i) {\n        std::cout << v[i] << (i + 1 < v.size() ? \", \" : \" \");\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    std::unordered_set<int> us;\n    us.reserve(10);\n\n    // CREATE\n    us.insert(10);\n    us.insert(20);\n    us.insert(30);\n    us.insert(40);\n    us.insert(50);\n    auto r = us.insert(30);\n    std::cout << \"Re-insert 30 succeeded? \" << (r.second ? \"YES\" : \"NO\") << \"\\n\";\n    printSorted(us, \"After CREATE: \");\n\n    // READ\n    std::cout << \"find(30): \" << (us.find(30) != us.end() ? \"FOUND\" : \"MISSING\")\n              << \", count(99): \" << us.count(99) << \"\\n\";\n\n    // UPDATE (erase + insert; works in all C++11/14/17 compilers including GCC 6.3)\n    // Note: On GCC 7+, us.extract(30) can also mutate and reinsert without reallocating.\n    if (us.erase(30) > 0) {\n        us.insert(35);\n    }\n    printSorted(us, \"After UPDATE (30->35): \");\n\n    // DELETE\n    us.erase(20);\n    printSorted(us, \"After DELETE (20): \");\n    std::cout << \"size=\" << us.size() << \", buckets=\" << us.bucket_count()\n              << \", load=\" << us.load_factor() << \"\\n\";\n\n    // Quick deduplication\n    std::vector<int> raw = {5, 3, 5, 1, 3, 9};\n    std::unordered_set<int> uniqueVals(raw.begin(), raw.end());\n    printSorted(uniqueVals, \"Deduplicated: \");\n    return 0;\n}",
    "stlOutput": "Re-insert 30 succeeded? NO\nAfter CREATE: { 10, 20, 30, 40, 50 }\nfind(30): FOUND, count(99): 0\nAfter UPDATE (30->35): { 10, 20, 35, 40, 50 }\nAfter DELETE (20): { 10, 35, 40, 50 }\nsize=4, buckets=11, load=0.363636\nDeduplicated: { 1, 3, 5, 9 }",
    "stlHighlights": [
      {
        "aspect": "C++17 `extract()`",
        "detail": "Unlinks a node without freeing memory so its key can be updated and reinserted cleanly into its new hash bucket."
      },
      {
        "aspect": "Range Constructor",
        "detail": "`std::unordered_set<int> s(v.begin(), v.end())` deduplicates a vector in one line in `O(n)` average time."
      },
      {
        "aspect": "No `.contains()` in C++17",
        "detail": "Use `find(k) != end()` or `count(k) > 0` under `-std=c++1z`."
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
        "why": "Minimal empty state; range construction from `n` items is `O(n)` avg."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amort",
        "worst": "O(n)",
        "space": "O(1) amort",
        "why": "Single bucket check + node prepend; rehash amortizes to `O(1)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`find` / `count` inspect only the hashed bucket."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Membership only; no positional `[]` access exists."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`extract` + reinsert (or `erase` + `insert`)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`erase(key)` or `erase(it)` unlinks the node."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Single linked chain across buckets gives linear `O(n)` iteration in STL."
      }
    ],
    "note": "Always check `us.insert(x).second` instead of doing `if (!us.count(x)) us.insert(x);` — that halves the number of hash lookups!"
  },
  "practicalUses": {
    "realWorld": [
      "Tracking unique visitors, deduplicated event IDs, and processed message keys",
      "Word/dictionary allowlists and denylists in real-time filters",
      "Detecting cycles in dependency graphs and symbolic execution engines"
    ],
    "programming": [
      "One-line deduplication of vectors and streams",
      "Visited set for BFS/DFS when keys are strings, pairs, or sparse ints",
      "Fast cross-membership checks between two datasets"
    ],
    "competitive": [
      "Longest Consecutive Sequence, Jewels and Stones, Two-Sum existence check",
      "Tracking seen prefix sums or seen bitmasks",
      "Fast check for valid coordinates or forbidden states"
    ],
    "interviews": [
      "Why does `unordered_set` forbid mutating elements directly?",
      "Difference between `std::set` and `std::unordered_set` (time, memory, ordering, invalidation)",
      "How does `extract()` update a key without reallocating?"
    ],
    "algorithms": [
      "Linear-time expected duplicate detection",
      "Cycle detection (Happy Number, Linked List Cycle)",
      "Hash-based set intersection"
    ],
    "problems": [
      "Contains Duplicate (LeetCode 217)",
      "Longest Consecutive Sequence (LeetCode 128)",
      "Intersection of Two Arrays (LeetCode 349)",
      "Single Number / Missing Number variants (LeetCode 268)",
      "Design HashSet (LeetCode 705)"
    ]
  }
});
