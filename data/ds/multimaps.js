window.DSA_REGISTER_DS({
  "id": "multimaps",
  "num": 20,
  "category": "B",
  "title": "Multimaps",
  "shortDesc": "Associative key-value container that permits multiple entries with identical keys, supporting range lookups (equal_range), count(key), and per-entry or bulk deletion.",
  "parentRelationship": "Multi-key extension of map structures. Note the C++ distinction: `std::multimap` (`<map>`) is a **sorted Red-Black Tree** (`O(log n)`), whereas `std::unordered_multimap` (`<unordered_map>`) is its **hash-based sibling** (`O(1)` average) belonging to Category B.",
  "tags": [
    "Duplicate Keys",
    "equal_range",
    "Key-Value",
    "One-to-Many",
    "C++17"
  ],
  "intro": {
    "what": "A Multimap is a key-value associative container that allows **multiple values to share the same key** (a one-to-many mapping). Instead of rejecting or overwriting duplicate keys like a standard map, every `insert(key, value)` succeeds and appends another entry under `key`. Queries use `count(key)` and `equal_range(key)` to retrieve all values associated with a key.",
    "purpose": "To naturally model one-to-many relationships (e.g., author → books, student → grades, timestamp → events, bucket → items) without manually nesting `vector` values.",
    "whyDeveloped": "Unique-key maps force callers to write `map[k].push_back(v)` and manually clean up empty vectors on delete. Multimaps make duplicate-key storage, range retrieval, and single-entry erasure first-class operations.",
    "problemSolved": "Cleanly stores colliding or repeated keys in sorted order (`std::multimap`) or hashed buckets (`std::unordered_multimap`), preserving insertion order among equivalent keys since C++11.",
    "whereUsed": [
      "HTTP query parameters & headers where a key repeats (e.g., `Set-Cookie`, `?tag=a&tag=b`)",
      "Event schedulers mapping timestamps to multiple simultaneous callbacks",
      "Inverted indexes mapping a keyword to multiple document IDs",
      "Graph adjacency representations mapping vertex `u` to outgoing edges"
    ],
    "whenToUse": [
      "Duplicate keys are natural and you want every `(key, value)` stored as its own entry",
      "You need `equal_range(key)` or ordered range queries across duplicate keys (`std::multimap`)",
      "You want `O(1)` average multi-key grouping (`std::unordered_multimap`)"
    ],
    "whenToAvoid": [
      "Keys are strictly unique (use `map` or `unordered_map`)",
      "You need `operator[]` syntax (`map[k]`) — multimaps intentionally omit `operator[]` because a key can map to multiple values!",
      "You frequently append/index values per key by position — `map<K, vector<V>>` is often more cache-friendly and ergonomic"
    ]
  },
  "internalWorking": {
    "overview": "This page illustrates a **sorted BST-backed multimap** storing each unique key once with a `std::vector<V>` chain of values in insertion order (and compares it with C++17 `std::multimap`, which stores every `(key, value)` as its own node inside a **Red-Black Tree**). Hash-based `std::unordered_multimap` instead groups equivalent keys contiguously inside their hash bucket list.",
    "memoryLayout": "In our custom BST multimap, each tree `Node` holds `{key, vector<value>, left*, right*}`, keeping lookup `O(h)` (`O(log n)` balanced) while avoiding duplicate key storage. In `std::multimap`, every single `(key, value)` pair is its own Red-Black Tree node.",
    "organization": "Keys are ordered ascending (`left < node < right`); values under the same key remain in insertion order. Traversing in-order emits all `(key, value)` pairs grouped by key in sorted order.",
    "accessMechanism": "Walk the BST comparing `key` to jump to the matching key node (or call `equal_range(key)` in STL, returning `[first, last)` iterators spanning all duplicates of `key`).",
    "properties": [
      "**No `operator[]` or `at()`**: Ambiguous which value would be returned when a key maps to multiple entries.",
      "**Relative order guarantee (C++11+)**: Equivalent keys remain in insertion order.",
      "**Two deletion modes**: `erase(key)` deletes ALL entries for `key`; `erase(iterator)` deletes ONLY ONE specific entry.",
      "**Two variants in C++ STL**: `std::multimap` (`O(log n)`, sorted) vs `std::unordered_multimap` (`O(1)` avg, hashed)."
    ],
    "allocation": "Tree nodes are heap-allocated on new distinct keys; value chains grow dynamically inside the node (or per-pair node in STL).",
    "pointersRefs": "In STL `std::multimap`, iterators and references stay valid across all insertions and deletions of OTHER elements.",
    "diagram": "Sorted MultiMap (BST of key -> values[])\n\n             [30: \"c1\", \"c2\"]\n             /              \\\n     [10: \"a\"]            [40: \"d\"]\n          \\                     \\\n       [20: \"b1\", \"b2\"]      [50: \"e\"]\n\n  equal_range(20) -> [(20,\"b1\"), (20,\"b2\")]  (count = 2)\n  eraseOne(20, \"b1\") -> [20: \"b2\"] stays intact!"
  },
  "crud": {
    "create": {
      "summary": "Always succeeds: insert `(key, value)` even if `key` already exists in the multimap.",
      "details": [
        "Locate `key` in the BST; if present, append `value` to its value list.",
        "If absent, allocate a new key node initialized with `[value]`.",
        "In `std::multimap`, `insert()` returns an `iterator` directly (NOT a `pair<iterator, bool>` because insertion never fails!)."
      ]
    },
    "read": {
      "summary": "Retrieve ALL values matching `key` via `findAll(key)` / `equal_range(key)`, or get multiplicity via `count(key)`.",
      "details": [
        "`equal_range(k)` returns `pair<iter, iter>` covering every entry with key `k`.",
        "`find(k)` returns an iterator to one entry with key `k` (usually the first).",
        "`count(k)` returns the exact number of entries sharing key `k`."
      ]
    },
    "update": {
      "summary": "Update a specific `(key, oldVal)` entry to `newVal` (or update all values under `key`).",
      "details": [
        "Never assign via `mm[k] = v` — `operator[]` does not exist for multimaps!",
        "Use `equal_range(k)` (or our `updateOne(k, oldVal, newVal)`) to locate the exact entry and overwrite `it->second`.",
        "To change a key itself, erase the entry and reinsert under the new key."
      ]
    },
    "deleteOp": {
      "summary": "Support both single-entry deletion (`eraseOne`) and deleting all entries for a key (`eraseAll`).",
      "details": [
        "`eraseOne(k, val)` removes only the matching value; deletes the BST node only when its value vector becomes empty.",
        "`eraseAll(k)` removes the entire key node and all its values in one step.",
        "In STL `std::multimap`, `mm.erase(key)` removes ALL entries for `key` — pass an iterator `mm.erase(it)` to remove just ONE!"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create CustomMultiMap",
        "state": "empty BST, totalEntries=0"
      },
      {
        "step": "2",
        "operation": "insert(10,100),(20,200),(20,205),(30,300),(40,400),(50,500)",
        "state": "total=6 | {10:[100], 20:[200,205], 30:[300], 40:[400], 50:[500]}"
      },
      {
        "step": "3",
        "operation": "findAll(20) & count(20)",
        "state": "findAll(20)=[200, 205], count(20)=2"
      },
      {
        "step": "4",
        "operation": "updateOne(30, 300, 35)",
        "state": "30 updated: {10:[100], 20:[200,205], 30:[35], 40:[400], 50:[500]}"
      },
      {
        "step": "5",
        "operation": "eraseOne(20, 200)",
        "state": "only 200 removed; (20,205) stays! total=5"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "total=5 | {10:[100], 20:[205], 30:[35], 40:[400], 50:[500]}"
      }
    ],
    "specialCases": {
      "summary": "Multimaps have two classic traps: assuming `operator[]` exists, and accidentally deleting all duplicate keys with `erase(key)`.",
      "limitations": [
        {
          "title": "`erase(key)` Deletes ALL Entries for That Key",
          "explanation": "Calling `mm.erase(20)` wipes out every single `(20, value)` pair, not just one.",
          "workaround": "Call `auto it = mm.find(20); if (it != mm.end()) mm.erase(it);` (or filter with `equal_range`) to remove a single entry.",
          "complexity": "O(log n) tree / O(1) avg hash"
        },
        {
          "title": "Unbalanced BST Worst Case (`O(n)`)",
          "explanation": "A plain BST multimap degrades to a skewed chain when keys are inserted in sorted order `10, 20, 30, 40, 50`.",
          "workaround": "Use a self-balancing tree (AVL / Red-Black Tree, like `std::multimap`) for guaranteed `O(log n)` or hashing (`std::unordered_multimap`) for `O(1)` avg.",
          "complexity": "O(n) skewed BST"
        },
        {
          "title": "No `operator[]`",
          "explanation": "Writing `mm[k]` fails to compile because one key can have many values.",
          "workaround": "Always use `insert`/`emplace` to add and `equal_range`/`find` to read.",
          "complexity": "Compile-time guard"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int SIZE = 10;\n\nstruct Node {\n    int key, val;\n    Node* next;\n};\n\nNode* table[SIZE];\n\nint hashFunc(int key) {\n    return ((key % SIZE) + SIZE) % SIZE;\n}\n\nvoid insert(int key, int val) {\n    int idx = hashFunc(key);\n    Node* newNode = new Node{key, val, nullptr};\n    if (table[idx] == nullptr) {\n        table[idx] = newNode;\n        return;\n    }\n    Node* temp = table[idx];\n    while (temp->next != nullptr) temp = temp->next;\n    temp->next = newNode;\n}\n\nvoid search(int key) {\n    int idx = hashFunc(key);\n    bool found = false;\n    cout << \"search(\" << key << \"): \";\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {\n        if (temp->key == key) {\n            cout << temp->val << \" \";\n            found = true;\n        }\n    }\n    if (!found) cout << \"not found\";\n    cout << \"\\n\";\n}\n\nvoid updateOne(int key, int oldVal, int newVal) {\n    int idx = hashFunc(key);\n    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {\n        if (temp->key == key && temp->val == oldVal) {\n            temp->val = newVal;\n            cout << \"Updated (\" << key << \":\" << oldVal << \") -> \" << newVal << \"\\n\";\n            return;\n        }\n    }\n    cout << \"Pair (\" << key << \":\" << oldVal << \") not found\\n\";\n}\n\nvoid deleteOne(int key, int val) {\n    int idx = hashFunc(key);\n    Node* temp = table[idx];\n    Node* prev = nullptr;\n    while (temp != nullptr) {\n        if (temp->key == key && temp->val == val) {\n            if (prev == nullptr) table[idx] = temp->next;\n            else prev->next = temp->next;\n            delete temp;\n            cout << \"Deleted (\" << key << \":\" << val << \")\\n\";\n            return;\n        }\n        prev = temp;\n        temp = temp->next;\n    }\n    cout << \"Pair (\" << key << \":\" << val << \") not found\\n\";\n}\n\nvoid display() {\n    bool empty = true;\n    for (int i = 0; i < SIZE; i++) {\n        if (table[i] == nullptr) continue;\n        empty = false;\n        cout << \"[\" << i << \"] -> \";\n        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)\n            cout << \"(\" << temp->key << \":\" << temp->val << \") \";\n        cout << \"\\n\";\n    }\n    if (empty) cout << \"(empty multimap)\\n\";\n}\n\nint main() {\n    insert(10, 100);\n    insert(20, 200);\n    insert(20, 205);\n    insert(32, 300);\n    display();\n    search(20);\n    search(99);\n    updateOne(20, 205, 250);\n    deleteOne(20, 200);\n    deleteOne(99, 1);\n    display();\n    return 0;\n}",
    "scratchOutput": "[0] -> (10:100) (20:200) (20:205) \n[2] -> (32:300) \nsearch(20): 200 205 \nsearch(99): not found\nUpdated (20:205) -> 250\nDeleted (20:200)\nPair (99:1) not found\n[0] -> (10:100) (20:250) \n[2] -> (32:300) ",
    "codeSections": [
      {
        "title": "Duplicate-Friendly Chaining",
        "explanation": "Uses `Node* table[SIZE]` (`SIZE = 10`) where `insert` always appends to the bucket chain without rejecting duplicate keys."
      },
      {
        "title": "Multi-Value `search()`",
        "explanation": "Scans the entire bucket chain for `key` and prints every matching value (or `not found` if absent)."
      },
      {
        "title": "Targeted `updateOne()` & `deleteOne()`",
        "explanation": "Matches both `key` and `val` so only the intended duplicate entry is modified or removed."
      },
      {
        "title": "Display",
        "explanation": "Prints all non-empty buckets preserving the insertion order of duplicate entries."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::multimap",
    "stlNote": "`std::multimap<K, V>` (`<map>`) keeps duplicate keys **sorted** using a Red-Black Tree (`O(log n)`). For hash-based `O(1)` average duplicate-key mapping, use `std::unordered_multimap<K, V>` (`<unordered_map>`).",
    "stlCode": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nvoid printAll(const multimap<int, string>& mm) {\n    cout << \"{ \";\n    for (auto& p : mm) cout << p.first << \":\" << p.second << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    multimap<int, string> mm;\n    mm.insert({10, \"ten\"});\n    mm.insert({20, \"twenty-a\"});\n    mm.insert({20, \"twenty-b\"});\n    mm.insert({32, \"thirty-two\"});\n    printAll(mm);\n\n    cout << \"count(20) = \" << mm.count(20) << \"\\n\";\n    auto range = mm.equal_range(20);\n    cout << \"values for 20: \";\n    for (auto it = range.first; it != range.second; ++it) cout << it->second << \" \";\n    cout << \"\\n\";\n\n    auto it = mm.find(20);\n    if (it != mm.end()) mm.erase(it);\n    printAll(mm);\n    cout << \"erase(20) removed: \" << mm.erase(20) << \"\\n\";\n    printAll(mm);\n    return 0;\n}",
    "stlOutput": "{ 10:ten 20:twenty-a 20:twenty-b 32:thirty-two }\ncount(20) = 2\nvalues for 20: twenty-a twenty-b \n{ 10:ten 20:twenty-b 32:thirty-two }\nerase(20) removed: 1\n{ 10:ten 32:thirty-two }",
    "stlHighlights": [
      {
        "aspect": "Sorted vs Hashed",
        "detail": "`std::multimap` (`<map>`) is a Red-Black Tree (`O(log n)`). `std::unordered_multimap` (`<unordered_map>`) is a hash table (`O(1)` avg)."
      },
      {
        "aspect": "`equal_range(k)`",
        "detail": "Returns `pair<iter, iter>` spanning every entry with key `k` in insertion order."
      },
      {
        "aspect": "No `operator[]`",
        "detail": "Multimaps forbid `mm[k]` because keys are not unique."
      },
      {
        "aspect": "Single vs Bulk Erase",
        "detail": "`mm.erase(it)` deletes ONE entry; `mm.erase(key)` deletes ALL entries matching `key`."
      }
    ],
    "codeGuide": {
      "problem": "Build a simple Multimap from scratch that stores multiple values under the same key with insert, search, update, delete, and display.",
      "approach": [
        "Use a fixed bucket array `Node* table[SIZE]` with separate chaining.",
        "Append every `(key, val)` node in `insert` so duplicate keys are allowed in insertion order.",
        "Match `(key, val)` in `updateOne` and `deleteOne` so sibling entries under the same key stay intact."
      ],
      "explanation": [
        {
          "line": "while (temp->next != nullptr) temp = temp->next; temp->next = newNode;",
          "note": "Appends at the tail so duplicate entries remain in insertion order."
        },
        {
          "line": "if (temp->key == key) { cout << temp->val << \" \"; found = true; }",
          "note": "Does not return early so all values for `key` are printed."
        },
        {
          "line": "if (temp->key == key && temp->val == val)",
          "note": "Targets a single `(key, val)` pair instead of erasing all entries for `key`."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert (10,100), (20,200), (20,205), (32,300)",
          "detail": "Bucket 0 holds (10:100) (20:200) (20:205); bucket 2 holds (32:300)."
        },
        {
          "step": "2. search(20) & search(99)",
          "detail": "Prints 200 205 for key 20, and not found for key 99."
        },
        {
          "step": "3. updateOne(20, 205, 250)",
          "detail": "Changes only (20:205) to (20:250)."
        },
        {
          "step": "4. deleteOne(20, 200) & (99, 1)",
          "detail": "Removes (20:200), keeping (20:250); (99:1) prints not found."
        }
      ],
      "timeComplexity": "Average O(1 + k) for search/update/delete where `k` is duplicates sharing the bucket; worst case O(n). Space: O(n + SIZE)."
    },
    "stlGuide": {
      "problem": "Demonstrate duplicate-key storage, `equal_range`, and single vs bulk erase using `std::multimap`.",
      "approach": [
        "Insert multiple entries sharing key 20 with `mm.insert({k, v})`.",
        "Use `count(20)` and `equal_range(20)` to read all values for a key.",
        "Contrast `mm.erase(it)` (removes one pair) with `mm.erase(20)` (removes all pairs with key 20)."
      ],
      "explanation": [
        {
          "line": "auto range = mm.equal_range(20);",
          "note": "Returns `[first, second)` iterators spanning every entry with key 20."
        },
        {
          "line": "auto it = mm.find(20); if (it != mm.end()) mm.erase(it);",
          "note": "Deletes only the first matching entry."
        },
        {
          "line": "mm.erase(20);",
          "note": "Deletes all remaining entries whose key equals 20."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 4 pairs (two for key 20)",
          "detail": "Sorted order: { 10:ten 20:twenty-a 20:twenty-b 32:thirty-two }."
        },
        {
          "step": "2. count(20) & equal_range(20)",
          "detail": "count = 2; values: twenty-a twenty-b."
        },
        {
          "step": "3. erase(it) then erase(20)",
          "detail": "First removes twenty-a; second removes the remaining 1 entry (twenty-b)."
        }
      ],
      "timeComplexity": "O(log n) for insert and single-iterator erase; O(log n + k) for `count`, `equal_range`, and bulk `erase(key)`."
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
        "why": "Initializes empty tree/bucket root."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n) tree / O(1) hash",
        "worst": "O(log n) RB / O(n) hash",
        "space": "O(1)",
        "why": "Always inserts without rejecting duplicates."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n + k) / O(1 + k)",
        "worst": "O(log n + k) / O(n)",
        "space": "O(1)",
        "why": "Locates key plus visits all `k` values sharing that key."
      },
      {
        "op": "Access",
        "best": "O(log n)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n) / O(n)",
        "space": "O(1)",
        "why": "Via `find(key)` or `equal_range(key)` (no `operator[]`)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n) / O(n)",
        "space": "O(1)",
        "why": "Update `it->second` directly after locating the entry."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n) / O(1)",
        "worst": "O(log n + k) / O(n)",
        "space": "O(1)",
        "why": "Single iterator erase is `O(1)` amortized / `O(log n)`; bulk `erase(key)` removes all `k` matches."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Visits all stored `(key, value)` pairs in sorted (tree) or bucket (hash) order."
      }
    ],
    "note": "In the table above, tree bounds apply to balanced `std::multimap` (and balanced BSTs) while hash bounds apply to `std::unordered_multimap`. Our custom scratch BST is unbalanced, so sorted inputs take `O(n)`."
  },
  "practicalUses": {
    "realWorld": [
      "HTTP headers and URL query parameter parsers",
      "Event schedulers and calendar systems (multiple events at the same timestamp)",
      "Database non-unique secondary indexes"
    ],
    "programming": [
      "Grouping records by shared attribute without managing `vector` cleanup",
      "Inverted indexes (`word -> docId`)",
      "Storing duplicate-priority jobs or ties"
    ],
    "competitive": [
      "Sweep-line events happening at the same coordinate",
      "Grouping elements by value or remainder in sorted key order",
      "Reconstruct Itinerary / multi-edge graphs"
    ],
    "interviews": [
      "Why does `std::multimap` NOT have `operator[]`?",
      "Difference between `mm.erase(key)` and `mm.erase(it)`",
      "`std::multimap` vs `std::map<K, std::vector<V>>` trade-offs"
    ],
    "algorithms": [
      "Sweep-line interval processing",
      "Multi-key bucket grouping & range queries",
      "Topological/edge indexing"
    ],
    "problems": [
      "Vertical Order Traversal of a Binary Tree (LeetCode 987)",
      "Time Based Key-Value Store (LeetCode 981)",
      "Group Shifted Strings (LeetCode 249)",
      "My Calendar variants (LeetCode 729 / 731)"
    ]
  }
});
