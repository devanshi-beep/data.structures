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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key;\n    Node* next;\n};\n\nNode* table[SIZE];\nint totalCount = 0;\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nbool contains(int key) {\n    int idx = hashFunc(key);\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next)\n        if (temp->key == key) return true;\n    return false;\n}\n\nvoid insert(int key) {\n    if (contains(key)) {\n        cout << \"Duplicate \" << key << \" rejected\\n\";\n        return;\n    }\n    int idx = hashFunc(key);\n    table[idx] = new Node{key, table[idx]};\n    totalCount++;\n}\n\nvoid eraseKey(int key) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            totalCount--;\n            cout << \"Erased \" << key << \"\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << key << \" not found\\n\";\n}\n\nvoid update(int oldKey, int newKey) {\n    if (!contains(oldKey) || (oldKey != newKey && contains(newKey))) {\n        cout << \"Cannot update \" << oldKey << \" -> \" << newKey << \"\\n\";\n        return;\n    }\n    eraseKey(oldKey);\n    insert(newKey);\n}\n\nvoid displayStats() {\n    double load = static_cast<double>(totalCount) / SIZE;\n    cout << \"size=\" << totalCount << \", buckets=\" << SIZE << \", load=\" << load << \"\\n\";\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        cout << \"[\" << i << \"] -> \";\n        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)\n            cout << temp->key << \" \";\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    insert(10);\n    insert(20);\n    insert(32);\n    insert(45);\n    insert(20);\n    displayStats();\n    cout << \"contains(32): \" << (contains(32) ? \"Yes\" : \"No\") << \"\\n\";\n    cout << \"contains(99): \" << (contains(99) ? \"Yes\" : \"No\") << \"\\n\";\n    update(32, 37);\n    eraseKey(10);\n    eraseKey(99);\n    displayStats();\n    return 0;\n}",
    "scratchOutput": "Duplicate 20 rejected\nsize=4, buckets=10, load=0.4\n[0] -> 20 10 \n[2] -> 32 \n[5] -> 45 \ncontains(32): Yes\ncontains(99): No\nErased 32\nErased 10\n99 not found\nsize=3, buckets=10, load=0.3\n[0] -> 20 \n[5] -> 45 \n[7] -> 37 ",
    "codeSections": [
      {
        "title": "Buckets & Load Factor",
        "explanation": "Uses `Node* table[SIZE]` (`SIZE = 10`) and `totalCount` to track `size`, `buckets`, and `load`."
      },
      {
        "title": "Duplicate Rejection",
        "explanation": "`insert` checks `contains(key)` first so duplicate elements are rejected and `totalCount` stays accurate."
      },
      {
        "title": "Erase-and-Insert Update",
        "explanation": "`update(oldKey, newKey)` checks validity before calling `eraseKey` and `insert` so the key moves to its new hash bucket."
      },
      {
        "title": "Bucket Traversal",
        "explanation": "`displayStats` skips empty buckets and prints each non-empty chain clearly."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_set",
    "stlNote": "Standard C++17 `std::unordered_set<int>` demonstrating CRUD, C++17 node-handle `extract()` update, deduplication, and bucket statistics.",
    "stlCode": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid printSorted(const unordered_set<int>& us, const char* label) {\n    vector<int> v(us.begin(), us.end());\n    sort(v.begin(), v.end());\n    cout << label << \"{ \";\n    for (int x : v) cout << x << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    unordered_set<int> us;\n    us.reserve(10);\n    us.insert(10);\n    us.insert(20);\n    us.insert(32);\n    us.insert(45);\n    printSorted(us, \"Set: \");\n\n    cout << \"find(32): \" << (us.find(32) != us.end() ? \"Found\" : \"Missing\") << \"\\n\";\n    if (us.erase(32)) us.insert(37);\n    us.erase(10);\n    printSorted(us, \"Updated: \");\n    cout << \"size=\" << us.size() << \", buckets=\" << us.bucket_count()\n         << \", load=\" << us.load_factor() << \"\\n\";\n\n    vector<int> raw = {5, 3, 5, 1, 3, 9};\n    unordered_set<int> uniq(raw.begin(), raw.end());\n    printSorted(uniq, \"Unique: \");\n    return 0;\n}",
    "stlOutput": "Set: { 10 20 32 45 }\nfind(32): Found\nUpdated: { 20 37 45 }\nsize=3, buckets=11, load=0.272727\nUnique: { 1 3 5 9 }",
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
    ],
    "codeGuide": {
      "problem": "Model `std::unordered_set` basics from scratch: unique-key buckets, duplicate rejection, membership test, update, erase, and load factor.",
      "approach": [
        "Maintain a fixed array of 10 linked-list heads holding only `int key`.",
        "Guard `insert` with `contains` to keep keys unique.",
        "Track `totalCount` so `load = totalCount / SIZE` is printed in O(1)."
      ],
      "explanation": [
        {
          "line": "if (contains(key)) { ... return; }",
          "note": "Prevents duplicate entries and keeps `totalCount` exact."
        },
        {
          "line": "if (!contains(oldKey) || (oldKey != newKey && contains(newKey)))",
          "note": "Prevents updating a missing key or collapsing two existing keys."
        },
        {
          "line": "double load = static_cast<double>(totalCount) / SIZE;",
          "note": "Computes floating-point load factor."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 10, 20, 32, 45, 20",
          "detail": "20 is rejected as duplicate; totalCount = 4, load = 0.4."
        },
        {
          "step": "2. contains(32) & contains(99)",
          "detail": "32 returns Yes; 99 returns No."
        },
        {
          "step": "3. update(32, 37)",
          "detail": "Erases 32 from bucket 2 and inserts 37 into bucket 7."
        },
        {
          "step": "4. eraseKey(10) & eraseKey(99)",
          "detail": "Erases 10 (totalCount = 3, load = 0.3); 99 prints not found."
        }
      ],
      "timeComplexity": "Average O(1) for insert, contains, update, and erase; worst case O(n) if all keys collide. Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Demonstrate `std::unordered_set` CRUD, bucket stats, and one-line vector deduplication.",
      "approach": [
        "Use `reserve(10)` to pre-allocate buckets.",
        "Use `find(x) != end()` for C++17 membership testing and `erase` + `insert` for updating a key.",
        "Construct `unordered_set<int>(raw.begin(), raw.end())` to deduplicate a vector quickly."
      ],
      "explanation": [
        {
          "line": "us.find(32) != us.end()",
          "note": "C++17-compatible membership check."
        },
        {
          "line": "if (us.erase(32)) us.insert(37);",
          "note": "Replaces key 32 with 37 cleanly without C++17 `extract()`."
        },
        {
          "line": "unordered_set<int> uniq(raw.begin(), raw.end());",
          "note": "Removes duplicates in O(n) average time."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 10, 20, 32, 45",
          "detail": "Sorted view: { 10 20 32 45 }."
        },
        {
          "step": "2. Find 32, replace 32->37, erase 10",
          "detail": "Updated view: { 20 37 45 }, size=3."
        },
        {
          "step": "3. Deduplicate {5,3,5,1,3,9}",
          "detail": "Unique view: { 1 3 5 9 }."
        }
      ],
      "timeComplexity": "Average O(1) per operation and O(n) average to deduplicate a vector; O(n log n) only for sorted printing."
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
