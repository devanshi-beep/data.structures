window.DSA_REGISTER_DS({
  "id": "hash-tables",
  "num": 15,
  "category": "B",
  "title": "Hash Tables",
  "shortDesc": "Core associative structure that maps keys to bucket indices using a hash function, delivering average O(1) lookup, insertion, and deletion with collision resolution.",
  "parentRelationship": "Foundational parent of Category B (Hash-Based Structures). `Hash Maps`, `Hash Sets`, `Unordered Maps`, and `Unordered Sets` all specialize this bucket-and-hash engine, while `Bloom Filters`, `LRU Caches`, and `LFU Caches` rely on it for constant-time indexing.",
  "tags": [
    "Hashing",
    "Separate Chaining",
    "Load Factor",
    "Rehashing",
    "Average O(1)",
    "Buckets"
  ],
  "intro": {
    "what": "A Hash Table stores `(key, value)` pairs inside an array of slots called **buckets**. A deterministic **hash function** converts each key into an integer index `h(key) % bucketCount`, allowing direct lookup without scanning the whole dataset. When two distinct keys map to the same bucket (a **collision**), a collision-resolution strategy such as **separate chaining** or **open addressing** keeps both entries safely accessible.",
    "purpose": "To provide near-constant-time (`O(1)` average) insertion, search, update, and deletion for arbitrary key types instead of the `O(n)` linear scan of arrays/lists or `O(log n)` comparisons of balanced BSTs.",
    "whyDeveloped": "Direct-address tables achieve `O(1)` access when keys are small dense integers `0..U-1`, but fail when keys are strings, large 64-bit IDs, or sparse integers (`U >> n`). Hash tables compress a huge key universe into a compact array of size `m = O(n)` using a hash function plus collision handling.",
    "problemSolved": "Eliminates slow linear searching and expensive tree rebalancing when ordering is not required, enabling fast symbol tables, caches, database indexes, and frequency counters at massive scale.",
    "whereUsed": [
      "Compiler and interpreter symbol tables mapping variable names to metadata",
      "Database hash indexes and hash-join execution engines",
      "Web caches, DNS lookup caches, and session stores",
      "Operating system inode caches, page tables, and routing tables",
      "Language runtime dictionaries (`dict`, `HashMap`, `std::unordered_map`, JS `Object`/`Map`)"
    ],
    "whenToUse": [
      "You need average `O(1)` insert, lookup, update, and delete by key",
      "Element order does not matter (no sorted iteration or range queries needed)",
      "You can supply a good hash function and equality comparison for the key type",
      "Memory overhead for extra empty buckets and pointers is acceptable"
    ],
    "whenToAvoid": [
      "You need sorted traversal, `lower_bound`, predecessor/successor, or range queries `[L, R]`",
      "Strict worst-case `O(log n)` latency is required (e.g., hard real-time systems or adversarial inputs without randomized hashing)",
      "Keys are very small dense integers where a plain array or `vector` is faster and zero-overhead",
      "Memory is severely constrained and bucket/node pointer overhead cannot be tolerated"
    ]
  },
  "internalWorking": {
    "overview": "A hash table pairs a contiguous **bucket array** of capacity `B` with a **hash function** `hash(k)` and a **compression step** `idx = hash(k) % B`. It tracks the element count `n` and computes the **load factor** `alpha = n / B`. Whenever `alpha` exceeds a threshold (commonly `0.75` for chaining or `0.5–0.7` for open addressing), the table **rehashes**: it allocates a larger bucket array (often the next prime or `~2*B + 1`) and reinserts every existing entry under the new modulus so chains stay short.",
    "memoryLayout": "With **separate chaining**, the outer bucket array is contiguous on the heap (`std::vector<Node*>` or `std::vector<std::list<Entry>>`), while colliding entries inside a bucket live as linked-list nodes (non-contiguous heap allocations). With **open addressing** (linear probing, quadratic probing, double hashing), all entries sit directly inside a single contiguous flat array, giving superior CPU cache locality at the cost of clustering and tombstone handling.",
    "organization": "Each bucket holds zero, one, or more entries whose hashed indices collide modulo `B`. Entries are unordered across buckets; within a bucket chain they are usually stored in insertion order (or front-inserted in `O(1)`).",
    "accessMechanism": "To locate key `k`: compute `h = mixHash(k)`, derive `idx = h % B`, jump directly to `buckets[idx]` in `O(1)`, and compare keys sequentially along the chain (or probe sequence in open addressing) until a match or empty slot is found. Good hash functions keep expected chain length bounded by `O(1 + alpha)`.",
    "properties": [
      "**Deterministic hashing**: Equal keys must always produce identical hash values (`k1 == k2 => h(k1) == h(k2)`).",
      "**Load factor (`alpha = n / B`)**: Primary health metric; lower `alpha` reduces collisions but uses more memory.",
      "**Collision strategies**: Separate chaining links colliding keys per bucket; open addressing probes alternate slots (`(idx + i)`, `(idx + i^2)`, or `(idx + i * h2(k))`).",
      "**Amortized rehashing**: Expanding by a constant factor (e.g., `~2x`) ensures occasional `O(n)` rehashes amortize to `O(1)` per insert.",
      "**No inherent ordering**: Keys are scattered pseudo-randomly; iteration order changes after a rehash.",
      "**Security note**: Predictable hashes allow hash-flooding DoS attacks that force all keys into one bucket (`O(n)` per op)."
    ],
    "allocation": "The bucket array is heap-allocated and reallocated during rehashing. In separate chaining, each inserted entry allocates a small node (`key`, `value`, `next*`); in open addressing, entries occupy preallocated array slots with an empty/occupied/tombstone state flag.",
    "pointersRefs": "In pointer-based separate chaining, existing node addresses remain stable even during a rehash (only `next` links and bucket heads change), matching C++ `std::unordered_map` reference stability. In open addressing or `std::vector`-based buckets, references/iterators are invalidated on rehash.",
    "diagram": "Bucket Array (B = 5, n = 5, alpha = 1.0)\n  index = mixHash(key) % 5\n\n  [0] -> [10:\"ten\"] -> [20:\"twenty\"] -> nullptr   (collision chain!)\n  [1] -> [31:\"thirty-one\"] -> nullptr\n  [2] -> nullptr\n  [3] -> [43:\"forty-three\"] -> nullptr\n  [4] -> [19:\"nineteen\"] -> nullptr\n\n  Open Addressing Alternative (Linear Probing):\n  [0: 10] [1: 20*] [2: 31*] [3: 43] [4: 19]   (* = probed past ideal slot)"
  },
  "crud": {
    "create": {
      "summary": "Compute the bucket index and append/prepend a new `(key, value)` entry if the key does not exist; trigger rehashing when load factor exceeds the threshold.",
      "details": [
        "Check `static_cast<double>(count + 1) / bucketCount > maxLoadFactor`; if true, `rehash(nextPrime(bucketCount * 2))`.",
        "Compute `idx = hashIndex(key)` and scan the bucket chain for an existing matching key.",
        "If key exists, reject or update (upsert) depending on table policy (`insert` vs `upsert`).",
        "If absent, insert new node at the bucket head in `O(1)` and increment `count`."
      ]
    },
    "read": {
      "summary": "Hash the key to jump directly to one bucket and linearly check only that bucket's short chain.",
      "details": [
        "Compute `idx = hashIndex(key)` and inspect `buckets[idx]`.",
        "Compare each node's `key` with the target key using equality (`==`).",
        "Return pointer/value if found, or `nullptr` / `false` if the chain ends without a match.",
        "Average time is `O(1)` because expected chain length is `<= maxLoadFactor`."
      ]
    },
    "update": {
      "summary": "Locate the entry by key in its bucket and overwrite its associated value in place.",
      "details": [
        "Compute `idx = hashIndex(key)` and search `buckets[idx]` for the target key.",
        "If found, overwrite `node->value = newValue` without moving the node or rehashing.",
        "Key itself must not be mutated in place — changing a key requires deleting the old key and inserting the new key so it moves to the correct bucket."
      ]
    },
    "deleteOp": {
      "summary": "Find the node in its bucket chain, unlink it safely, free its memory, and decrement `count`.",
      "details": [
        "Compute `idx = hashIndex(key)` and track both `curr` and `prev` pointers while walking the chain.",
        "If `curr` is the bucket head, update `buckets[idx] = curr->next`; otherwise set `prev->next = curr->next`.",
        "Call `delete curr` and decrement `count` (no rehashing needed unless explicitly shrinking).",
        "In open addressing, mark the slot as a **tombstone (DELETED)** instead of EMPTY so future probe chains remain intact."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create HashTable(B=5, maxLoad=0.75)",
        "state": "B=5, n=0, alpha=0.00 | [0]:_ [1]:_ [2]:_ [3]:_ [4]:_"
      },
      {
        "step": "2a",
        "operation": "insert(10, 100)",
        "state": "10%5=0 | B=5, n=1 (alpha=0.20) | [0]:(10,100)"
      },
      {
        "step": "2b",
        "operation": "insert(20, 200) [collision!]",
        "state": "20%5=0 | B=5, n=2 (alpha=0.40) | [0]:(20,200)->(10,100)"
      },
      {
        "step": "2c",
        "operation": "insert(30, 300) [collision!]",
        "state": "30%5=0 | B=5, n=3 (alpha=0.60) | [0]:(30,300)->(20,200)->(10,100)"
      },
      {
        "step": "2d",
        "operation": "insert(40, 400) [triggers rehash!]",
        "state": "(3+1)/5=0.80 > 0.75 -> rehash B=11 | 10->10, 20->9, 30->8, 40->7 | n=4, alpha=0.36"
      },
      {
        "step": "2e",
        "operation": "insert(50, 500)",
        "state": "50%11=6 | B=11, n=5 (alpha=0.45) | [6]:(50,500) [7]:(40,400) [8]:(30,300) [9]:(20,200) [10]:(10,100)"
      },
      {
        "step": "3",
        "operation": "read(30)",
        "state": "30%11=8 -> bucket[8] matches (30,300) -> returns 300 (O(1))"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "bucket[8] updated in place: (30,300) -> (30,35) | n=5"
      },
      {
        "step": "5",
        "operation": "delete(20)",
        "state": "20%11=9 -> unlink (20,200) | bucket[9]:_ | n=4, alpha=0.36"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "B=11, n=4 | {10:100, 30:35, 40:400, 50:500}"
      }
    ],
    "specialCases": {
      "summary": "Hash tables achieve `O(1)` average performance only when the hash function distributes keys well and the load factor stays bounded.",
      "limitations": [
        {
          "title": "Worst-Case Collision Storm (O(n))",
          "explanation": "If all `n` keys hash to the same bucket (poor hash function or adversarial input), separate chaining collapses into a single linked list.",
          "workaround": "Use strong mixing hashes (splitmix64 / SipHash / randomized seed per process) and prime or well-mixed bucket counts.",
          "complexity": "O(n) worst"
        },
        {
          "title": "Rehashing Latency Spike",
          "explanation": "Crossing `maxLoadFactor` forces allocating a new bucket array and rehashing all `n` entries in one `O(n)` pause.",
          "workaround": "Pre-size with `reserve(expectedCount)` when approximate size is known, or use incremental rehashing (like Redis) for real-time systems.",
          "complexity": "O(n) spike / O(1) amortized"
        },
        {
          "title": "Open Addressing Tombstone Buildup",
          "explanation": "Heavy insert/delete cycles in linear probing fill the table with tombstones, slowing unsuccessful searches even when `n` is small.",
          "workaround": "Track tombstone count and rehash when `(n + tombstones) / B` exceeds threshold, or use backward-shift deletion (Robin Hood hashing).",
          "complexity": "O(B) scan"
        },
        {
          "title": "Mutating a Key Breaks Lookup",
          "explanation": "Changing a key in place alters its hash, stranding the entry in the wrong bucket so `find()` never locates it again.",
          "workaround": "Store keys as `const`; always erase the old key and insert the new key instead.",
          "complexity": "O(1) avg fix"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cmath>\n#include <utility>\n\nclass HashTable {\nprivate:\n    struct Node {\n        int key;\n        int value;\n        Node* next;\n        Node(int k, int v, Node* n) : key(k), value(v), next(n) {}\n    };\n\n    std::vector<Node*> buckets;\n    size_t count;\n    double maxLoadFactor;\n\n    static bool isPrime(size_t n) {\n        if (n < 2) return false;\n        if (n == 2 || n == 3) return true;\n        if (n % 2 == 0 || n % 3 == 0) return false;\n        for (size_t i = 5; i * i <= n; i += 6) {\n            if (n % i == 0 || n % (i + 2) == 0) return false;\n        }\n        return true;\n    }\n\n    static size_t nextPrime(size_t n) {\n        while (!isPrime(n)) ++n;\n        return n;\n    }\n\n    // Simple modulo hash (kept transparent so 10, 20, 30 visibly collide at B=5)\n    size_t hashIndex(int key, size_t bucketCount) const {\n        long long k = static_cast<long long>(key);\n        long long m = static_cast<long long>(bucketCount);\n        return static_cast<size_t>(((k % m) + m) % m);\n    }\n\n    void rehash(size_t newBucketCount) {\n        std::vector<Node*> newBuckets(newBucketCount, nullptr);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nextNode = curr->next;\n                size_t idx = hashIndex(curr->key, newBucketCount);\n                curr->next = newBuckets[idx];\n                newBuckets[idx] = curr;\n                curr = nextNode;\n            }\n        }\n        buckets.swap(newBuckets);\n    }\n\n    void clearNodes() {\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                Node* nextNode = curr->next;\n                delete curr;\n                curr = nextNode;\n            }\n            buckets[i] = nullptr;\n        }\n        count = 0;\n    }\n\npublic:\n    explicit HashTable(size_t initialBuckets = 5, double maxLoad = 0.75)\n        : buckets(initialBuckets > 0 ? initialBuckets : 5, nullptr),\n          count(0),\n          maxLoadFactor(maxLoad) {}\n\n    ~HashTable() {\n        clearNodes();\n    }\n\n    HashTable(const HashTable&) = delete;\n    HashTable& operator=(const HashTable&) = delete;\n\n    // CREATE: insert new key-value pair (reject duplicate keys)\n    bool insert(int key, int value) {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) return false; // duplicate key\n            curr = curr->next;\n        }\n\n        if (static_cast<double>(count + 1) / buckets.size() > maxLoadFactor) {\n            size_t newCap = nextPrime(buckets.size() * 2);\n            std::cout << \"  [Rehash] load \" << (count + 1) << \"/\" << buckets.size()\n                      << \" > \" << maxLoadFactor << \" -> resizing to \" << newCap << \" buckets\\n\";\n            rehash(newCap);\n            idx = hashIndex(key, buckets.size());\n        }\n\n        buckets[idx] = new Node(key, value, buckets[idx]);\n        ++count;\n        return true;\n    }\n\n    // READ: lookup value by key\n    bool read(int key, int& outValue) const {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                outValue = curr->value;\n                return true;\n            }\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    // UPDATE: modify value for existing key\n    bool update(int key, int newValue) {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                curr->value = newValue;\n                return true;\n            }\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    // DELETE: remove key-value pair by key\n    bool deleteElement(int key) {\n        size_t idx = hashIndex(key, buckets.size());\n        Node* curr = buckets[idx];\n        Node* prev = nullptr;\n        while (curr != nullptr) {\n            if (curr->key == key) {\n                if (prev == nullptr) {\n                    buckets[idx] = curr->next;\n                } else {\n                    prev->next = curr->next;\n                }\n                delete curr;\n                --count;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    size_t size() const { return count; }\n    size_t bucketCount() const { return buckets.size(); }\n    double loadFactor() const {\n        return static_cast<double>(count) / buckets.size();\n    }\n\n    void displayBuckets() const {\n        std::cout << \"Buckets (count=\" << count << \", B=\" << buckets.size()\n                  << \", load=\" << loadFactor() << \"):\\n\";\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            if (buckets[i] == nullptr) continue;\n            std::cout << \"  [\" << i << \"] -> \";\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                std::cout << \"(\" << curr->key << \":\" << curr->value << \")\";\n                if (curr->next != nullptr) std::cout << \" -> \";\n                curr = curr->next;\n            }\n            std::cout << \"\\n\";\n        }\n    }\n\n    void displaySorted() const {\n        std::vector<std::pair<int, int>> items;\n        items.reserve(count);\n        for (size_t i = 0; i < buckets.size(); ++i) {\n            Node* curr = buckets[i];\n            while (curr != nullptr) {\n                items.push_back(std::make_pair(curr->key, curr->value));\n                curr = curr->next;\n            }\n        }\n        std::sort(items.begin(), items.end());\n        std::cout << \"Sorted entries: { \";\n        for (size_t i = 0; i < items.size(); ++i) {\n            std::cout << items[i].first << \":\" << items[i].second;\n            if (i + 1 < items.size()) std::cout << \", \";\n        }\n        std::cout << \" }\\n\";\n    }\n};\n\nint main() {\n    HashTable ht(5, 0.75);\n\n    std::cout << \"=== CREATE (10, 20, 30 collide in bucket 0) ===\\n\";\n    ht.insert(10, 100);\n    ht.insert(20, 200);\n    ht.insert(30, 300);\n    ht.displayBuckets();\n\n    std::cout << \"\\n=== TRIGGER REHASH (insert 40, 50) ===\\n\";\n    ht.insert(40, 400);\n    ht.insert(50, 500);\n    std::cout << \"Duplicate insert(20, 999): \" << (ht.insert(20, 999) ? \"OK\" : \"REJECTED\") << \"\\n\";\n    ht.displayBuckets();\n\n    std::cout << \"\\n=== READ ===\\n\";\n    int val = 0;\n    if (ht.read(30, val)) std::cout << \"read(30) = \" << val << \"\\n\";\n    std::cout << \"read(99) found? \" << (ht.read(99, val) ? \"YES\" : \"NO\") << \"\\n\";\n\n    std::cout << \"\\n=== UPDATE (30 -> 35) ===\\n\";\n    ht.update(30, 35);\n    ht.displaySorted();\n\n    std::cout << \"\\n=== DELETE (20) ===\\n\";\n    std::cout << \"delete(20): \" << (ht.deleteElement(20) ? \"DELETED\" : \"NOT FOUND\") << \"\\n\";\n    std::cout << \"delete(99): \" << (ht.deleteElement(99) ? \"DELETED\" : \"NOT FOUND\") << \"\\n\";\n    ht.displayBuckets();\n    ht.displaySorted();\n    return 0;\n}",
    "scratchOutput": "=== CREATE (10, 20, 30 collide in bucket 0) ===\nBuckets (count=3, B=5, load=0.6):\n  [0] -> (30:300) -> (20:200) -> (10:100)\n\n=== TRIGGER REHASH (insert 40, 50) ===\n  [Rehash] load 4/5 > 0.75 -> resizing to 11 buckets\nDuplicate insert(20, 999): REJECTED\nBuckets (count=5, B=11, load=0.454545):\n  [6] -> (50:500)\n  [7] -> (40:400)\n  [8] -> (30:300)\n  [9] -> (20:200)\n  [10] -> (10:100)\n\n=== READ ===\nread(30) = 300\nread(99) found? NO\n\n=== UPDATE (30 -> 35) ===\nSorted entries: { 10:100, 20:200, 30:35, 40:400, 50:500 }\n\n=== DELETE (20) ===\ndelete(20): DELETED\ndelete(99): NOT FOUND\nBuckets (count=4, B=11, load=0.363636):\n  [6] -> (50:500)\n  [7] -> (40:400)\n  [8] -> (30:35)\n  [10] -> (10:100)\nSorted entries: { 10:100, 30:35, 40:400, 50:500 }",
    "codeSections": [
      {
        "title": "Node & Bucket Storage",
        "explanation": "Each `Node` stores `(key, value, next)`. `buckets` is a `std::vector<Node*>` whose length is always tracked explicitly alongside `count` and `maxLoadFactor`."
      },
      {
        "title": "Hash Function & Collision Visibility",
        "explanation": "Negative keys are normalized with `((k % m) + m) % m`. Choosing initial `B = 5` makes `10`, `20`, and `30` visibly collide in bucket `0` so you can see separate chaining in action."
      },
      {
        "title": "Prime Rehashing (`rehash`)",
        "explanation": "When `(count + 1) / B > maxLoadFactor`, `nextPrime(2 * B)` computes the new capacity (`5 -> 11`). Existing `Node*` objects are relinked without reallocation, keeping memory addresses stable."
      },
      {
        "title": "CRUD Methods",
        "explanation": "`insert` rejects duplicates, `read` uses an out-parameter `int& outValue` to avoid sentinel ambiguity, `update` mutates `value` in place, and `deleteElement` handles both head and interior unlinking cleanly."
      },
      {
        "title": "Lifetime Safety",
        "explanation": "The destructor frees every linked node in every bucket. Copy construction/assignment are deleted to prevent accidental double-free of raw `Node*` pointers."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "The C++17 STL implements a hash table with separate chaining as `std::unordered_map<Key, Value>` (and `std::unordered_set<Key>` for keys only). It automatically manages prime bucket counts, load factor, and rehashing.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\n#include <utility>\n\nvoid printSorted(const std::unordered_map<int, int>& table) {\n    std::vector<std::pair<int, int>> items(table.begin(), table.end());\n    std::sort(items.begin(), items.end());\n    std::cout << \"{ \";\n    for (size_t i = 0; i < items.size(); ++i) {\n        std::cout << items[i].first << \":\" << items[i].second;\n        if (i + 1 < items.size()) std::cout << \", \";\n    }\n    std::cout << \" }\\n\";\n}\n\nint main() {\n    std::unordered_map<int, int> ht;\n    ht.max_load_factor(0.75f);\n    ht.reserve(5);\n\n    // CREATE\n    ht.insert(std::make_pair(10, 100));\n    ht.insert(std::make_pair(20, 200));\n    ht.insert(std::make_pair(30, 300));\n    ht.insert(std::make_pair(40, 400));\n    ht.emplace(50, 500);\n\n    std::cout << \"After CREATE: \";\n    printSorted(ht);\n    std::cout << \"size=\" << ht.size() << \", buckets=\" << ht.bucket_count()\n              << \", load=\" << ht.load_factor() << \"\\n\";\n\n    // READ (find avoids accidental default-insertion unlike operator[])\n    auto it = ht.find(30);\n    if (it != ht.end()) {\n        std::cout << \"read(30) = \" << it->second << \"\\n\";\n    }\n    std::cout << \"count(99) = \" << ht.count(99) << \"\\n\";\n\n    // UPDATE (C++17 insert_or_assign updates if present, inserts if absent)\n    ht.insert_or_assign(30, 35);\n    std::cout << \"After UPDATE (30->35): \";\n    printSorted(ht);\n\n    // DELETE\n    size_t erased = ht.erase(20);\n    std::cout << \"erase(20) removed: \" << erased << \"\\n\";\n    std::cout << \"Final: \";\n    printSorted(ht);\n    std::cout << \"Note: direct iteration order of unordered_map is implementation-defined.\\n\";\n    return 0;\n}",
    "stlOutput": "After CREATE: { 10:100, 20:200, 30:300, 40:400, 50:500 }\nsize=5, buckets=7, load=0.714286\nread(30) = 300\ncount(99) = 0\nAfter UPDATE (30->35): { 10:100, 20:200, 30:35, 40:400, 50:500 }\nerase(20) removed: 1\nFinal: { 10:100, 30:35, 40:400, 50:500 }\nNote: direct iteration order of unordered_map is implementation-defined.",
    "stlHighlights": [
      {
        "aspect": "Header",
        "detail": "`#include <unordered_map>` for key-value hash tables; `<unordered_set>` for key-only."
      },
      {
        "aspect": "Safe Lookup",
        "detail": "Prefer `find(key)` or `at(key)` over `ht[key]` for reads — `operator[]` silently inserts a default value if `key` is missing."
      },
      {
        "aspect": "C++17 `insert_or_assign`",
        "detail": "Cleanly performs upsert without requiring `Value` to be default-constructible."
      },
      {
        "aspect": "Bucket Controls",
        "detail": "`bucket_count()`, `load_factor()`, `max_load_factor(f)`, `rehash(n)`, and `reserve(n)` expose internal hash table health."
      },
      {
        "aspect": "Hash Policy",
        "detail": "Uses `std::hash<Key>` and `std::equal_to<Key>` by default; custom types require supplying a custom hash functor."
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
        "why": "Allocates `B` empty bucket slots initialized to `nullptr` / empty state."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amort",
        "worst": "O(n)",
        "space": "O(1) amort",
        "why": "Direct bucket access + O(1) prepend; occasional rehash costs `O(n)` but amortizes to `O(1)`. Worst case hits one long chain or triggers rehash."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Average chain length is `O(alpha) = O(1)`; all keys colliding in one bucket forces linear scan."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Key-based access computes hash index once and scans only the target bucket."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Search target bucket for key and overwrite value in place."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Locate entry in target bucket and unlink node (or place tombstone)."
      },
      {
        "op": "Traversal",
        "best": "O(n + B)",
        "avg": "O(n + B)",
        "worst": "O(n + B)",
        "space": "O(1)",
        "why": "Must visit every bucket slot (including empty ones) and every stored entry."
      }
    ],
    "note": "With proper rehashing, bucket count stays `B = Theta(n)`, so traversal is effectively `O(n)`. If you insert `10^6` elements and then erase `999,999` without shrinking, traversal still scans `O(B)` empty buckets."
  },
  "practicalUses": {
    "realWorld": [
      "Database hash indexes and in-memory key-value stores (Redis, Memcached)",
      "Compiler symbol tables, linkers, and Python/JavaScript object attribute dictionaries",
      "Deduplication engines in search crawlers and backup systems",
      "Network packet NAT tables, ARP tables, and firewall flow trackers"
    ],
    "programming": [
      "Caching / memoization tables for expensive function calls",
      "Counting frequencies of characters, words, IDs, or events",
      "Implementing graph adjacency maps for sparse/non-integer vertex labels",
      "Fast membership checks and cross-referencing two datasets (hash join)"
    ],
    "competitive": [
      "Two-Sum, subarray sum equals `k`, and prefix-sum lookup patterns",
      "Coordinate compression and custom hashing (`splitmix64`) to defeat Codeforces anti-hash tests",
      "Anagrams grouping and rolling-hash string matching (Rabin-Karp)"
    ],
    "interviews": [
      "Designing a HashMap / HashSet from scratch (chaining vs open addressing + rehashing)",
      "Explaining load factor, collision resolution, and why `unordered_map` can hit `O(n)`",
      "Implementing LRU Cache (`HashMap` + doubly linked list) and RandomizedSet (`HashMap` + `vector`)"
    ],
    "algorithms": [
      "Rabin-Karp substring search",
      "Hash Join in relational databases",
      "Counting / frequency-map sliding windows",
      "Cycle detection & memoized DFS/DP"
    ],
    "problems": [
      "Design HashMap (LeetCode 706)",
      "Two Sum (LeetCode 1)",
      "Subarray Sum Equals K (LeetCode 560)",
      "Group Anagrams (LeetCode 49)",
      "LRU Cache (LeetCode 146)"
    ]
  }
});
