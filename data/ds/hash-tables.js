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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key, val;\n    Node* next;\n};\n\nNode* table[SIZE];\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nvoid insert(int key, int val) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            cout << \"Duplicate key \" << key << \" rejected\\n\";\n            return;\n        }\n        temp = temp->next;\n    }\n    Node* newNode = new Node{key, val, table[idx]};\n    table[idx] = newNode;\n}\n\nvoid search(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            cout << \"Found \" << key << \" -> \" << temp->val << \"\\n\";\n            return;\n        }\n        temp = temp->next;\n    }\n    cout << \"Key \" << key << \" not found\\n\";\n}\n\nvoid update(int key, int newVal) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            temp->val = newVal;\n            cout << \"Updated \" << key << \" -> \" << newVal << \"\\n\";\n            return;\n        }\n        temp = temp->next;\n    }\n    cout << \"Key \" << key << \" not found\\n\";\n}\n\nvoid removeKey(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            cout << \"Deleted key \" << key << \"\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << \"Key \" << key << \" not found\\n\";\n}\n\nvoid display() {\n    bool empty = true;\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        empty = false;\n        cout << \"[\" << i << \"] -> \";\n        Node* temp = table[i];\n        while (temp != nullptr) {\n            cout << \"(\" << temp->key << \":\" << temp->val << \") \";\n            temp = temp->next;\n        }\n        cout << \"\\n\";\n    }\n    if (empty) cout << \"(empty table)\\n\";\n}\n\nint main() {\n    insert(12, 100);\n    insert(22, 200);\n    insert(32, 300);\n    insert(15, 150);\n    insert(22, 999);\n    display();\n    search(22);\n    search(99);\n    update(32, 350);\n    removeKey(22);\n    removeKey(99);\n    display();\n    return 0;\n}",
    "scratchOutput": "Duplicate key 22 rejected\n[2] -> (32:300) (22:200) (12:100) \n[5] -> (15:150) \nFound 22 -> 200\nKey 99 not found\nUpdated 32 -> 350\nDeleted key 22\nKey 99 not found\n[2] -> (32:350) (12:100) \n[5] -> (15:150) ",
    "codeSections": [
      {
        "title": "Fixed Bucket Array & Node",
        "explanation": "Uses a fixed array `Node* table[SIZE]` (`SIZE = 10`) where each `Node` stores `key`, `val`, and `next` for separate chaining."
      },
      {
        "title": "Hash Function",
        "explanation": "`hashFunc(key)` computes `((key % SIZE) + SIZE) % SIZE` so both positive and negative keys map safely to `0..SIZE-1`."
      },
      {
        "title": "Insert & Duplicate Rejection",
        "explanation": "`insert` scans the bucket first to reject duplicate keys, then inserts the new node at the bucket head in `O(1)`."
      },
      {
        "title": "Search, Update & Delete",
        "explanation": "Each operation hashes the key once to pick a single chain; `removeKey` tracks `prev` to unlink both head and middle nodes safely."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "The C++17 STL implements a hash table with separate chaining as `std::unordered_map<Key, Value>` (and `std::unordered_set<Key>` for keys only). It automatically manages prime bucket counts, load factor, and rehashing.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid printSorted(const unordered_map<int, int>& table) {\n    vector<pair<int, int>> items(table.begin(), table.end());\n    sort(items.begin(), items.end());\n    cout << \"{ \";\n    for (auto& p : items) cout << p.first << \":\" << p.second << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    unordered_map<int, int> table;\n    table[12] = 100;\n    table[22] = 200;\n    table[32] = 300;\n    table.insert({15, 150});\n    printSorted(table);\n\n    auto it = table.find(22);\n    if (it != table.end()) cout << \"Found 22 -> \" << it->second << \"\\n\";\n    cout << \"Key 99 found? \" << (table.count(99) ? \"Yes\" : \"No\") << \"\\n\";\n\n    table[32] = 350;\n    table.erase(22);\n    printSorted(table);\n    cout << \"size=\" << table.size() << \", buckets=\" << table.bucket_count() << \"\\n\";\n    return 0;\n}",
    "stlOutput": "{ 12:100 15:150 22:200 32:300 }\nFound 22 -> 200\nKey 99 found? No\n{ 12:100 15:150 32:350 }\nsize=3, buckets=5",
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
    ],
    "codeGuide": {
      "problem": "Build a simple hash table from scratch that stores unique integer `(key, value)` pairs with collision handling via separate chaining.",
      "approach": [
        "Create a fixed-size bucket array `table[SIZE]` initialized to `nullptr`.",
        "Map each key to a bucket index with `((key % SIZE) + SIZE) % SIZE`.",
        "Chain colliding entries in a singly linked list at each bucket.",
        "Scan only the target bucket chain for `insert`, `search`, `update`, and `removeKey`."
      ],
      "explanation": [
        {
          "line": "const int SIZE = 10; Node* table[SIZE];",
          "note": "Declares 10 empty bucket pointers for separate chaining."
        },
        {
          "line": "return ((key % SIZE) + SIZE) % SIZE;",
          "note": "Prevents negative array indices when `key` is negative."
        },
        {
          "line": "Node* newNode = new Node{key, val, table[idx]}; table[idx] = newNode;",
          "note": "Inserts the new node at the head of bucket `idx` in O(1)."
        },
        {
          "line": "if (prev == nullptr) table[idx] = temp->next;",
          "note": "Handles deleting the first node in a bucket chain."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 12, 22, 32, 15",
          "detail": "12, 22, 32 all hash to bucket 2: [2] -> (32:300) (22:200) (12:100); 15 hashes to bucket 5."
        },
        {
          "step": "2. Duplicate insert(22, 999)",
          "detail": "Bucket 2 already contains key 22, so insertion is rejected."
        },
        {
          "step": "3. Search 22 & 99",
          "detail": "22 is found in bucket 2 (value 200); 99 is missing in bucket 9."
        },
        {
          "step": "4. Update 32 -> 350",
          "detail": "Node 32 in bucket 2 is updated in place."
        },
        {
          "step": "5. Delete 22 & 99",
          "detail": "22 is unlinked from bucket 2; 99 prints not found."
        }
      ],
      "timeComplexity": "Average O(1) for insert, search, update, and delete; worst case O(n) if all keys collide in one bucket. Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Use C++ STL `unordered_map` to perform hash-table CRUD with deterministic sorted output.",
      "approach": [
        "Include `<unordered_map>`, `<vector>`, and `<algorithm>`.",
        "Insert pairs using `operator[]` or `insert`, and look up safely with `find` / `count`.",
        "Copy entries to a `vector<pair<int, int>>` and sort before printing so output is deterministic."
      ],
      "explanation": [
        {
          "line": "unordered_map<int, int> table;",
          "note": "Creates an STL hash table with automatic resizing."
        },
        {
          "line": "auto it = table.find(22);",
          "note": "Searches without accidentally inserting a default value."
        },
        {
          "line": "table.erase(22);",
          "note": "Removes key 22 in O(1) average time."
        },
        {
          "line": "sort(items.begin(), items.end());",
          "note": "Ensures printed order is identical across compilers and runs."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 12, 22, 32, 15",
          "detail": "Sorted view: { 12:100 15:150 22:200 32:300 }."
        },
        {
          "step": "2. Lookup 22 & 99",
          "detail": "22 returns 200; count(99) returns 0 (No)."
        },
        {
          "step": "3. Update 32 & Erase 22",
          "detail": "Final sorted view: { 12:100 15:150 32:350 } with size=3."
        }
      ],
      "timeComplexity": "Average O(1) for insert, find, update, and erase; O(n log n) only for the optional sorted display."
    }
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
