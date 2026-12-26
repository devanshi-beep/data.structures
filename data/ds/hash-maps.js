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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key, val;\n    Node* next;\n};\n\nNode* table[SIZE];\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nvoid put(int key, int val) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            temp->val = val;\n            cout << \"Updated \" << key << \" -> \" << val << \"\\n\";\n            return;\n        }\n        temp = temp->next;\n    }\n    table[idx] = new Node{key, val, table[idx]};\n}\n\nvoid get(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            cout << \"get(\" << key << \") = \" << temp->val << \"\\n\";\n            return;\n        }\n        temp = temp->next;\n    }\n    cout << \"get(\" << key << \") = not found\\n\";\n}\n\nvoid removeKey(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            cout << \"Removed key \" << key << \"\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << \"Key \" << key << \" not found\\n\";\n}\n\nvoid display() {\n    bool empty = true;\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        empty = false;\n        cout << \"[\" << i << \"] -> \";\n        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)\n            cout << \"(\" << temp->key << \":\" << temp->val << \") \";\n        cout << \"\\n\";\n    }\n    if (empty) cout << \"(empty map)\\n\";\n}\n\nint main() {\n    put(10, 1);\n    put(20, 2);\n    put(30, 3);\n    put(25, 5);\n    put(20, 22);\n    display();\n    get(20);\n    get(99);\n    removeKey(30);\n    removeKey(99);\n    display();\n    return 0;\n}",
    "scratchOutput": "Updated 20 -> 22\n[0] -> (30:3) (20:22) (10:1) \n[5] -> (25:5) \nget(20) = 22\nget(99) = not found\nRemoved key 30\nKey 99 not found\n[0] -> (20:22) (10:1) \n[5] -> (25:5) ",
    "codeSections": [
      {
        "title": "Bucket Table & Node",
        "explanation": "Stores `(key, val)` nodes in a fixed array `Node* table[SIZE]` (`SIZE = 10`) using separate chaining."
      },
      {
        "title": "Upsert with `put()`",
        "explanation": "If `key` already exists in the bucket, `put` overwrites `val`; otherwise it creates a new node at the bucket head."
      },
      {
        "title": "Lookup with `get()`",
        "explanation": "Hashes `key` to jump directly to one chain and reports either the mapped value or `not found`."
      },
      {
        "title": "Safe Deletion",
        "explanation": "`removeKey` handles deleting the bucket head, a middle node, or a missing key without crashing."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map",
    "stlNote": "`std::unordered_map<K, V>` is C++17's standard hash map. Use `insert_or_assign` for upsert, `try_emplace` to avoid constructing unused values, and `find` for safe reads.",
    "stlCode": "#include <iostream>\n#include <unordered_map>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nvoid printMap(const unordered_map<int, int>& mp) {\n    vector<pair<int, int>> v(mp.begin(), mp.end());\n    sort(v.begin(), v.end());\n    cout << \"{ \";\n    for (auto& p : v) cout << p.first << \"->\" << p.second << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    unordered_map<int, int> mp;\n    mp[10] = 1;\n    mp[20] = 2;\n    mp[30] = 3;\n    mp[20] = 22;\n    printMap(mp);\n\n    auto it = mp.find(20);\n    cout << \"find(20): \" << (it != mp.end() ? it->second : -1) << \"\\n\";\n    cout << \"count(99): \" << mp.count(99) << \"\\n\";\n    mp.erase(30);\n    printMap(mp);\n\n    unordered_map<string, int> freq;\n    for (string w : {\"dsa\", \"cpp\", \"dsa\", \"map\", \"cpp\", \"dsa\"}) freq[w]++;\n    cout << \"freq[dsa]=\" << freq[\"dsa\"] << \", freq[cpp]=\" << freq[\"cpp\"] << \"\\n\";\n    return 0;\n}",
    "stlOutput": "{ 10->1 20->22 30->3 }\nfind(20): 22\ncount(99): 0\n{ 10->1 20->22 }\nfreq[dsa]=3, freq[cpp]=2",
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
    ],
    "codeGuide": {
      "problem": "Implement a Hash Map (unique-key dictionary) from scratch supporting upsert (`put`), lookup (`get`), deletion (`removeKey`), and display.",
      "approach": [
        "Use an array of 10 linked-list heads (`Node* table[SIZE]`).",
        "Normalize the modulo hash so negative keys work safely.",
        "In `put`, update in place if the key exists; otherwise prepend a new node.",
        "Scan only the key's bucket in `get` and `removeKey`."
      ],
      "explanation": [
        {
          "line": "if (temp->key == key) { temp->val = val; return; }",
          "note": "Gives `put()` upsert behavior so keys stay unique."
        },
        {
          "line": "table[idx] = new Node{key, val, table[idx]};",
          "note": "Prepends a new key-value pair when `key` is absent."
        },
        {
          "line": "if (prev == nullptr) table[idx] = temp->next;",
          "note": "Updates the bucket head when erasing the first node."
        }
      ],
      "dryRun": [
        {
          "step": "1. put(10,1), put(20,2), put(30,3), put(25,5)",
          "detail": "10, 20, 30 collide in bucket 0; 25 goes to bucket 5."
        },
        {
          "step": "2. put(20, 22)",
          "detail": "Key 20 already exists in bucket 0, so its value updates from 2 to 22."
        },
        {
          "step": "3. get(20) & get(99)",
          "detail": "Prints 22 for key 20 and not found for key 99."
        },
        {
          "step": "4. removeKey(30) & removeKey(99)",
          "detail": "Unlinks 30 from head of bucket 0; 99 reports not found."
        }
      ],
      "timeComplexity": "Average O(1) for `put`, `get`, and `removeKey`; worst case O(n) when all keys hash to one bucket. Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Demonstrate dictionary CRUD and word-frequency counting with `std::unordered_map`.",
      "approach": [
        "Use `mp[key] = val` to insert or overwrite existing keys (upsert).",
        "Use `find(key)` and `count(key)` for safe reads without inserting defaults.",
        "Sort entries before printing so stdout is deterministic."
      ],
      "explanation": [
        {
          "line": "mp[20] = 22;",
          "note": "Overwrites the existing value for key 20."
        },
        {
          "line": "auto it = mp.find(20);",
          "note": "Safely looks up key 20 without modifying the map."
        },
        {
          "line": "for (string w : {...}) freq[w]++;",
          "note": "Default-initializes unseen words to 0 and increments them."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert & overwrite 20",
          "detail": "Map becomes { 10->1 20->22 30->3 }."
        },
        {
          "step": "2. Lookup 20 & 99",
          "detail": "find(20) gives 22; count(99) gives 0."
        },
        {
          "step": "3. Erase 30 & count words",
          "detail": "Map becomes { 10->1 20->22 }; dsa appears 3 times, cpp 2 times."
        }
      ],
      "timeComplexity": "Average O(1) per map operation; O(n log n) only to sort entries for display."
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
