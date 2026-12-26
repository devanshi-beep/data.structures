window.DSA_REGISTER_DS({
  "id": "hash-maps",
  "num": 16,
  "category": "B",
  "title": "Hash Maps",
  "shortDesc": "Key-value dictionary built on top of a hash table, enforcing unique keys with average O(1) insert, upsert, lookup, update, and deletion.",
  "parentRelationship": "Direct specialization of `Hash Tables` (#15) focused on the **unique-key → value dictionary ADT** (`put`, `get`, `containsKey`, `remove`). Contrasts with `Hash Sets` (#17, keys only), `Multimaps` (#20, duplicate keys), and `std::map` (ordered Red-Black Tree).",
  "tags": [
    "Key-Value",
    "Dictionary",
    "Upsert",
    "Unique Keys",
    "Average O(1)",
    "Chaining"
  ],
  "intro": {
    "what": "A Hash Map is a **key-value associative array (dictionary)** backed by a hash table where every key is **unique** and maps to exactly one value. Operations center on `put(key, value)` (insert or update/upsert), `get(key)`, `containsKey(key)`, `update(key, newVal)`, and `remove(key)`.",
    "purpose": "To associate rich values (counts, structs, objects, lists) with arbitrary unique keys and retrieve or update them in average `O(1)` time without sorting overhead.",
    "whyDeveloped": "Arrays index values only by contiguous integers `0..n-1`. Hash maps generalize array indexing to strings, IDs, tuples, or arbitrary structs while maintaining near-instant access.",
    "problemSolved": "Avoids scanning lists of pairs (`O(n)`) or navigating comparison trees (`O(log n)`) whenever code needs fast key-to-value lookup and mutation, such as caching, indexing, or frequency counting.",
    "whereUsed": [
      "JSON objects, configuration dictionaries, and HTTP header maps",
      "User-session lookups (`sessionId -> UserProfile`) in web backends",
      "Frequency counters (`token -> count`) in analytics and NLP pipelines",
      "In-memory caches and object registries in game engines and compilers"
    ],
    "whenToUse": [
      "Each key maps to exactly one value and keys are unique",
      "You need fast `O(1)` average lookup, insertion, and upsert by key",
      "Key ordering is irrelevant to your output or queries"
    ],
    "whenToAvoid": [
      "Multiple values must be stored directly under the same key without wrapping in a vector (use `Multimap`)",
      "You only need key membership with no associated value (use `Hash Set`)",
      "You need keys kept sorted or want range iteration (`lower_bound` / `upper_bound`)"
    ]
  },
  "internalWorking": {
    "overview": "Internally, a Hash Map stores `(key, value)` entries inside hash-indexed buckets using separate chaining (as implemented below) or open addressing. Every key is passed through a templated hash functor `Hash(key)` and mapped to a bucket slot via `h % bucketCount`. Unlike a strict `insert`, a Hash Map's signature **upsert (`put`)** searches the bucket first: if the key exists, it updates the value in place; otherwise, it inserts a new node and rehashes if the load factor exceeds threshold.",
    "memoryLayout": "A heap-allocated contiguous vector of bucket head pointers (`std::vector<Node*>`) points to singly-linked chains of heap-allocated `Node{key, value, next}` objects. Values sit right beside their keys inside each node.",
    "organization": "Each unique key exists in at most one bucket and at most one node. Colliding distinct keys share the same bucket linked list. Empty buckets simply hold `nullptr`.",
    "accessMechanism": "Compute `idx = hasher(key) % buckets.size()`, jump to `buckets[idx]` in `O(1)`, and compare `curr->key == key` across that bucket's chain. Because rehashing bounds the load factor (typically `<= 0.75`), chains average fewer than 1 node.",
    "properties": [
      "**Unique keys**: Inserting an already-existing key either updates its value (`put`/`insert_or_assign`) or leaves the existing entry unchanged (`insert`).",
      "**Upsert semantics**: One call creates missing entries or refreshes existing ones.",
      "**Value mutation is cheap**: Updating a value never changes the hash or bucket placement.",
      "**Templated key/value support**: Works with any key type providing a hash functor and `operator==`.",
      "**Unordered iteration**: Bucket traversal yields entries in hash order, not insertion or sorted order."
    ],
    "allocation": "Bucket array grows geometrically (e.g., `2x`) during rehash, transferring existing node pointers without copying keys or values. Each unique entry allocates one `Node` until removed or cleared.",
    "pointersRefs": "Pointer-based chaining guarantees that references/pointers returned by `find()` remain valid across insertions and rehashes — only deleting that specific key invalidates its pointer.",
    "diagram": "HashMap<int, std::string>  (B = 7, n = 5, alpha = 0.71)\n\n  [0] -> nullptr\n  [1] -> (15,\"fig\") -> nullptr\n  [2] -> (30,\"date\") -> nullptr\n  [3] -> (10,\"apple\") -> (50,\"kiwi\") -> nullptr   (collision chain)\n  [4] -> nullptr\n  [5] -> (40,\"grape\") -> nullptr\n  [6] -> (20,\"berry\") -> nullptr\n\n  put(30, \"plum\") -> updates (30,\"date\") IN PLACE -> no new node!"
  },
  "crud": {
    "create": {
      "summary": "Insert a new `(key, value)` pair with `put()` (upsert) or `insert()` (no overwrite if key exists).",
      "details": [
        "Search the target bucket for `key` first so uniqueness is strictly enforced.",
        "With `put(k, v)`: overwrite `node->value` if found, otherwise insert new node and rehash if load exceeds `maxLoadFactor`.",
        "With `insert(k, v)`: return `false` if key already exists."
      ]
    },
    "read": {
      "summary": "Retrieve the value pointer or copy associated with `key`, or report absence cleanly.",
      "details": [
        "`find(key)` returns `V*` (`nullptr` when missing) so callers distinguish missing keys from zero values.",
        "`containsKey(key)` returns `bool` (`find(key) != nullptr`).",
        "`get(key, out)` writes to an output parameter and returns `bool` without throwing."
      ]
    },
    "update": {
      "summary": "Modify the value mapped to an existing key in `O(1)` average time.",
      "details": [
        "`update(key, newValue)` succeeds only if `key` already exists (returns `false` for missing keys).",
        "`put(key, newValue)` acts as upsert: updates if found, inserts otherwise.",
        "No node movement or rehashing occurs because the key's hash is unchanged."
      ]
    },
    "deleteOp": {
      "summary": "Remove a key and its mapped value from the bucket chain and release memory.",
      "details": [
        "Hash `key` to find its bucket, unlink the matching node, `delete` it, and decrement `count`.",
        "Return `true` if erased, `false` if the key was absent.",
        "Other entries in the same collision chain remain intact."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create HashMap<int,int>(B=7)",
        "state": "B=7, n=0, empty map {}"
      },
      {
        "step": "2",
        "operation": "put(10,1), put(20,2), put(30,3), put(40,4), put(50,5)",
        "state": "n=5, alpha=0.71 | {10:1, 20:2, 30:3, 40:4, 50:5}"
      },
      {
        "step": "3",
        "operation": "get(30) & containsKey(99)",
        "state": "get(30) -> 3 (found); containsKey(99) -> false"
      },
      {
        "step": "4",
        "operation": "update(30, 35)  [or put(30, 35)]",
        "state": "30 updated in place: {10:1, 20:2, 30:35, 40:4, 50:5}"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "20 unlinked & freed | n=4 | {10:1, 30:35, 40:4, 50:5}"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "n=4, unique keys intact: {10:1, 30:35, 40:4, 50:5}"
      }
    ],
    "specialCases": {
      "summary": "Subtle bugs around Hash Maps usually involve accidental insertion on read, key mutation, or unhashable custom types.",
      "limitations": [
        {
          "title": "Silent Default-Insertion with `operator[]`",
          "explanation": "Accessing `map[missingKey]` inserts a default-constructed value (`0` or `\"\"`), inflating `size()` unexpectedly.",
          "workaround": "Use `find()` or `at()` for read-only lookups; reserve `operator[]` for writes/counters (`freq[x]++`).",
          "complexity": "O(1) avg"
        },
        {
          "title": "Custom Key Types Need Hash + Equality",
          "explanation": "Structs and `std::pair` have no default `std::hash` specialization in C++17.",
          "workaround": "Provide a custom hash functor combining field hashes (e.g., XOR with golden ratio shift) and ensure `operator==` is defined.",
          "complexity": "O(key size)"
        },
        {
          "title": "Hash Collisions Degrade Latency",
          "explanation": "Pathological key distributions can push many keys into the same bucket.",
          "workaround": "Use quality hash mixing and keep `maxLoadFactor <= 0.75`.",
          "complexity": "O(n) worst"
        },
        {
          "title": "No Range Queries or Min/Max Key",
          "explanation": "Hash maps cannot answer 'smallest key >= x' efficiently.",
          "workaround": "Use `std::map` (Red-Black Tree) when ordering or range queries are needed.",
          "complexity": "O(n) scan"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <functional>\n#include <algorithm>\n#include <utility>\n\ntemplate <typename K, typename V, typename Hash = std::hash<K>>\nclass HashMap {\nprivate:\n    struct Node {\n        K key;\n        V value;\n        Node* next;\n        Node(const K& k, const V& v, Node* n) : key(k), value(v), next(n) {}\n    };\n\n    std::vector<Node*> buckets;\n    size_t count;\n    double maxLoad;\n    Hash hasher;\n\n    size_t bucketIndex(const K& key, size_t cap) const {\n        return hasher(key) % cap;\n    }\n\n    void rehash(size_t newCap) {\n        std::vector<Node*> nextBuckets(newCap, nullptr);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                size_t idx = bucketIndex(curr->key, newCap);\n                curr->next = nextBuckets[idx];\n                nextBuckets[idx] = curr;\n                curr = nxt;\n            }\n        }\n        buckets.swap(nextBuckets);\n    }\n\npublic:\n    explicit HashMap(size_t initialCap = 7, double loadThreshold = 0.75)\n        : buckets(initialCap > 0 ? initialCap : 7, nullptr),\n          count(0),\n          maxLoad(loadThreshold) {}\n\n    ~HashMap() { clear(); }\n\n    HashMap(const HashMap&) = delete;\n    HashMap& operator=(const HashMap&) = delete;\n\n    void clear() {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nxt = curr->next;\n                delete curr;\n                curr = nxt;\n            }\n            buckets[i] = nullptr;\n        }\n        count = 0;\n    }\n\n    // CREATE / UPSERT: inserts new key or updates existing key's value\n    bool put(const K& key, const V& value) {\n        size_t idx = bucketIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                curr->value = value;\n                return false; // updated existing\n            }\n            curr = curr->next;\n        }\n        if (static_cast<double>(count + 1) / buckets.size() > maxLoad) {\n            rehash(buckets.size() * 2 + 1);\n            idx = bucketIndex(key, buckets.size());\n        }\n        buckets[idx] = new Node(key, value, buckets[idx]);\n        ++count;\n        return true; // inserted new\n    }\n\n    // READ\n    V* find(const K& key) {\n        size_t idx = bucketIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) return &(curr->value);\n            curr = curr->next;\n        }\n        return nullptr;\n    }\n\n    const V* find(const K& key) const {\n        size_t idx = bucketIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) return &(curr->value);\n            curr = curr->next;\n        }\n        return nullptr;\n    }\n\n    bool containsKey(const K& key) const {\n        return find(key) != nullptr;\n    }\n\n    // UPDATE existing key only\n    bool update(const K& key, const V& newValue) {\n        V* ptr = find(key);\n        if (ptr == nullptr) return false;\n        *ptr = newValue;\n        return true;\n    }\n\n    // DELETE\n    bool remove(const K& key) {\n        size_t idx = bucketIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        Node* prev = nullptr;\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                if (prev == nullptr) buckets[idx] = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                --count;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    size_t size() const { return count; }\n    size_t bucketCount() const { return buckets.size(); }\n    bool empty() const { return count == 0; }\n\n    void displaySorted() const {\n        std::vector<std::pair<K, V>> entries;\n        entries.reserve(count);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                entries.push_back(std::make_pair(curr->key, curr->value));\n                curr = curr->next;\n            }\n        }\n        std::sort(entries.begin(), entries.end());\n        std::cout << \"{ \";\n        for (size_t i = 0; i < entries.size(); ++i) {\n            std::cout << entries[i].first << \" -> \" << entries[i].second;\n            if (i + 1 < entries.size()) std::cout << \", \";\n        }\n        std::cout << \" } (size=\" << count << \", buckets=\" << buckets.size() << \")\\n\";\n    }\n};\n\nint main() {\n    HashMap<int, int> map(7, 0.75);\n\n    std::cout << \"=== CREATE ===\\n\";\n    map.put(10, 1);\n    map.put(20, 2);\n    map.put(30, 3);\n    map.put(40, 4);\n    map.put(50, 5);\n    map.displaySorted();\n\n    std::cout << \"=== READ ===\\n\";\n    int* found = map.find(30);\n    std::cout << \"find(30): \" << (found ? *found : -1) << \"\\n\";\n    std::cout << \"containsKey(99): \" << (map.containsKey(99) ? \"true\" : \"false\") << \"\\n\";\n\n    std::cout << \"=== UPDATE (30 -> 35) ===\\n\";\n    map.update(30, 35);\n    map.put(60, 6); // triggers rehash 7 -> 15\n    map.displaySorted();\n\n    std::cout << \"=== DELETE (20) ===\\n\";\n    std::cout << \"remove(20): \" << (map.remove(20) ? \"removed\" : \"missing\") << \"\\n\";\n    map.displaySorted();\n    return 0;\n}",
    "scratchOutput": "=== CREATE ===\n{ 10 -> 1, 20 -> 2, 30 -> 3, 40 -> 4, 50 -> 5 } (size=5, buckets=7)\n=== READ ===\nfind(30): 3\ncontainsKey(99): false\n=== UPDATE (30 -> 35) ===\n{ 10 -> 1, 20 -> 2, 30 -> 35, 40 -> 4, 50 -> 5, 60 -> 6 } (size=6, buckets=15)\n=== DELETE (20) ===\nremove(20): removed\n{ 10 -> 1, 30 -> 35, 40 -> 4, 50 -> 5, 60 -> 6 } (size=5, buckets=15)",
    "codeSections": [
      {
        "title": "Generic Template Parameters",
        "explanation": "`template <typename K, typename V, typename Hash = std::hash<K>>` works with ints, strings, or custom structs with a user-supplied hash functor."
      },
      {
        "title": "`put()` Upsert Logic",
        "explanation": "Walks the target bucket once: updates `value` in place if `key` matches (returning `false` to indicate update), or inserts a new node (returning `true`) after checking load factor."
      },
      {
        "title": "Pointer-Returning `find()`",
        "explanation": "Returns `V*` (`nullptr` when missing) so both `containsKey()` and `update()` reuse the exact same lookup code without throwing exceptions or needing `std::optional`."
      },
      {
        "title": "Automatic Growth (`2 * cap + 1`)",
        "explanation": "Odd growth factor keeps bucket counts non-powers-of-two, reducing simple modulo clustering."
      },
      {
        "title": "Clean Memory Management",
        "explanation": "`clear()` frees every linked node and resets bucket heads; destructor invokes `clear()`, and copying is disabled to prevent shallow-copy bugs."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "`std::unordered_map<K, V>` is C++17's standard hash map. Use `insert_or_assign` for upsert, `try_emplace` to avoid constructing unused values, and `find` for safe reads.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nvoid printMap(const std::unordered_map<int, int>& mp) {\n    std::vector<std::pair<int, int>> v(mp.begin(), mp.end());\n    std::sort(v.begin(), v.end());\n    std::cout << \"{ \";\n    for (size_t i = 0; i < v.size(); ++i) {\n        std::cout << v[i].first << \" -> \" << v[i].second;\n        if (i + 1 < v.size()) std::cout << \", \";\n    }\n    std::cout << \" }\\n\";\n}\n\nint main() {\n    std::unordered_map<int, int> mp;\n\n    // CREATE\n    mp.try_emplace(10, 1);\n    mp.try_emplace(20, 2);\n    mp.try_emplace(30, 3);\n    mp.try_emplace(40, 4);\n    mp[50] = 5;\n    std::cout << \"After CREATE: \";\n    printMap(mp);\n\n    // READ\n    auto it = mp.find(30);\n    std::cout << \"find(30): \" << (it != mp.end() ? it->second : -1) << \"\\n\";\n    std::cout << \"count(99): \" << mp.count(99) << \"\\n\";\n\n    // UPDATE\n    mp.insert_or_assign(30, 35);\n    std::cout << \"After UPDATE (30 -> 35): \";\n    printMap(mp);\n\n    // DELETE\n    mp.erase(20);\n    std::cout << \"After DELETE (20): \";\n    printMap(mp);\n\n    // String frequency example\n    std::unordered_map<std::string, int> freq;\n    std::vector<std::string> words = {\"dsa\", \"cpp\", \"dsa\", \"hash\", \"cpp\", \"dsa\"};\n    for (size_t i = 0; i < words.size(); ++i) ++freq[words[i]];\n    std::cout << \"freq[\\\"dsa\\\"] = \" << freq[\"dsa\"] << \", freq[\\\"cpp\\\"] = \" << freq[\"cpp\"] << \"\\n\";\n    return 0;\n}",
    "stlOutput": "After CREATE: { 10 -> 1, 20 -> 2, 30 -> 3, 40 -> 4, 50 -> 5 }\nfind(30): 3\ncount(99): 0\nAfter UPDATE (30 -> 35): { 10 -> 1, 20 -> 2, 30 -> 35, 40 -> 4, 50 -> 5 }\nAfter DELETE (20): { 10 -> 1, 30 -> 35, 40 -> 4, 50 -> 5 }\nfreq[\"dsa\"] = 3, freq[\"cpp\"] = 2",
    "stlHighlights": [
      {
        "aspect": "Upsert (`insert_or_assign`)",
        "detail": "C++17 method returning `pair<iterator, bool>` where `.second` is `true` for insert and `false` for assignment."
      },
      {
        "aspect": "`try_emplace`",
        "detail": "C++17 method that only constructs the mapped value if the key does not already exist."
      },
      {
        "aspect": "Safe Read (`find` / `at`)",
        "detail": "`find` never mutates the map; `at` throws `std::out_of_range` if missing."
      },
      {
        "aspect": "Reference Stability",
        "detail": "References to mapped values stay valid even across `rehash()`."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(B)",
        "avg": "O(B)",
        "worst": "O(B)",
        "space": "O(B)",
        "why": "Initializes `B` empty bucket pointers."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amort",
        "worst": "O(n)",
        "space": "O(1) amort",
        "why": "Hashes key once and prepends if absent; occasional rehash amortizes to `O(1)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Checks only one bucket chain of average length `<= maxLoad`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Direct jump to bucket followed by key equality check."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "In-place overwrite of `node->value` after bucket lookup."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Unlinks target node inside its bucket chain."
      },
      {
        "op": "Traversal",
        "best": "O(n + B)",
        "avg": "O(n + B)",
        "worst": "O(n + B)",
        "space": "O(1)",
        "why": "Visits every bucket plus all `n` nodes."
      }
    ],
    "note": "In interviews, always state: average `O(1)` for CRUD, worst-case `O(n)` if all keys collide, and `O(n)` auxiliary space."
  },
  "practicalUses": {
    "realWorld": [
      "Session stores, API rate-limiters, and auth token registries",
      "Key-value configuration parsing and environment variable lookup",
      "Inverted index term dictionaries in search engines"
    ],
    "programming": [
      "Frequency counting (`freq[x]++`) and grouping (`map[key].push_back(item)`)",
      "Memoizing recursive computations with non-contiguous states",
      "Fast ID-to-object mapping in simulations and backend services"
    ],
    "competitive": [
      "Two-Sum, 4Sum II, Longest Subarray with Sum K, Contiguous Array",
      "First index / last index tracking (`firstSeen[val] = i`)",
      "Coordinate mapping and bijection checks (Isomorphic Strings)"
    ],
    "interviews": [
      "Explain how `HashMap.put()` handles duplicates and triggers resizing",
      "Compare `HashMap` vs `TreeMap` (`std::unordered_map` vs `std::map`)",
      "Build `O(1)` `get/put/delete/getRandom` or LRU cache using a Hash Map"
    ],
    "algorithms": [
      "Frequency-count hashing & sliding window with character map",
      "Prefix-sum + hash map subarray counting",
      "Graph cloning (`unordered_map<Node*, Node*>`) and memoized DFS"
    ],
    "problems": [
      "Two Sum (LeetCode 1)",
      "Group Anagrams (LeetCode 49)",
      "Isomorphic Strings (LeetCode 205)",
      "Copy List with Random Pointer (LeetCode 138)",
      "Design HashMap (LeetCode 706)"
    ]
  }
});
