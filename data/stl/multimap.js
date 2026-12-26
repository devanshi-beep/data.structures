window.DSA_REGISTER_STL({
  "id": "stl-multimap",
  "title": "std::multimap",
  "header": "<map>",
  "underlying": "Self-Balancing Binary Search Tree (Red-Black Tree)",
  "shortDesc": "An ordered associative container mapping duplicate keys to multiple values, sorted by key.",
  "overview": "`std::multimap<Key, T, Compare = std::less<Key>>` stores `std::pair<const Key, T>` entries inside a Red-Black Tree while permitting **multiple entries with the same key**. Because a key does not uniquely identify a single value, `std::multimap` intentionally has **no `operator[]` and no `at()`**. Equivalent keys stay grouped together in insertion order (guaranteed since C++11). Initialization uses empty, initializer list, or iterator range.",
  "scratchVsStl": "Manually maintaining a balanced BST that supports duplicate keys cleanly is cumbersome. `std::multimap` handles it out of the box with guaranteed O(log N) inserts, key-grouped range retrieval (`equal_range`), and iterator stability. In practice, many developers also compare `std::multimap<K, V>` vs `std::map<K, std::vector<V>>`—use `multimap` when you frequently insert/erase single `(k, v)` pairs without managing inner vectors.",
  "crud": {
    "create": "O(log N) via `insert({key, val})` or `emplace(key, val)`. Always succeeds and returns an **`iterator`** to the new node. No `operator[]`.",
    "read": "O(log N) lookup via `find(key)` (returns one matching pair). Retrieve **all** values for a key with `equal_range(key)` (returns `{first, second}` iterator pair). `count(key)` takes O(log N + K).",
    "update": "Keys (`it->first`) are `const`. Values (`it->second`) can be modified in O(1) once you hold an iterator (`it->second = newVal`).",
    "deleteOp": "**Single entry:** `erase(it)` removes just that one pair (find it first via `find` or `equal_range` matching value). **All entries for a key:** `erase(key)` deletes every pair with that key and returns the count erased (O(log N + K))."
  },
  "iterators": "Provides **bidirectional iterators** (`begin`/`end`, `rbegin`/`rend`). Insertion never invalidates iterators; erasure invalidates only iterators to erased nodes.",
  "traversal": "Supports range-based `for (const auto& kv : mm)`, forward/reverse iterators, and duplicate-key bucket traversal via `equal_range(key)`.",
  "code": "#include <iostream>\n#include <map>\n#include <string>\nusing namespace std;\n\nint main() {\n    // 1. Declare a sorted multimap (duplicate keys allowed)\n    multimap<string, int> mm;\n\n    // 2. Create (insert duplicate keys)\n    mm.insert(make_pair(\"a\", 1));\n    mm.insert(make_pair(\"b\", 2));\n    mm.insert(make_pair(\"a\", 3));\n\n    // 3. Read and search all values for key \"a\"\n    cout << \"count(a): \" << mm.count(\"a\") << \"\\n\";\n    auto range = mm.equal_range(\"a\");\n    cout << \"Values for a: \";\n    for (auto it = range.first; it != range.second; ++it)\n        cout << it->second << \" \";\n    cout << \"\\n\";\n\n    // 4. Update value via iterator (no [] operator)\n    auto it = mm.find(\"b\");\n    if (it != mm.end()) it->second = 20;\n\n    // 5. Delete ONE entry for \"a\" (erase(\"a\") removes all)\n    auto firstA = mm.find(\"a\");\n    if (firstA != mm.end()) mm.erase(firstA);\n\n    // 6. Traverse (sorted by key)\n    cout << \"Multimap: \";\n    for (auto p : mm) cout << p.first << \":\" << p.second << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "count(a): 2\nValues for a: 1 3 \nMultimap: a:3 b:20 ",
  "codeGuide": {
    "problem": "Demonstrate duplicate-key storage, `equal_range` lookup, iterator update, single-entry erase, and sorted traversal with `std::multimap`.",
    "approach": [
      "Insert two entries for key `\"a\"` and one for `\"b\"` using `insert(make_pair(...))`.",
      "Count `\"a\"` and print all its values with `equal_range(\"a\")`.",
      "Update `\"b\"` via `find`, erase only the first `\"a\"` entry, and print remaining pairs."
    ],
    "explanation": [
      {
        "line": "mm.insert(make_pair(\"a\", 1));",
        "note": "`multimap` has no `[]` operator, so always insert pairs with `insert`."
      },
      {
        "line": "auto range = mm.equal_range(\"a\");",
        "note": "Returns `[first, second)` iterators covering every entry with key `\"a\"`."
      },
      {
        "line": "it->second = 20;",
        "note": "Updates the value through an iterator (`it->first` is `const`)."
      },
      {
        "line": "mm.erase(firstA);",
        "note": "Removes just one `\"a\"` entry; passing `\"a\"` would remove all `\"a\"` entries."
      },
      {
        "line": "for (auto p : mm)",
        "note": "Prints remaining pairs sorted by key."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`{a:1, a:3, b:2}` (sorted by key, insertion order kept for ties)."
      },
      {
        "step": "2. Read & Search",
        "detail": "`count(a)=2`, values for `a` are `1 3`."
      },
      {
        "step": "3. Update & Delete",
        "detail": "`b:2` becomes `b:20`, first `a:1` is erased."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints `a:3 b:20`."
      }
    ],
    "timeComplexity": "`insert`, `find`, and iterator `erase` are **O(log N)**. `count`, `equal_range`, and key `erase` take **O(log N + k)** where `k` is matching entries."
  },
  "methods": [
    {
      "name": "insert({k, v}) / emplace(k, v)",
      "purpose": "Inserts duplicate-friendly key-value pair; returns iterator.",
      "complexity": "O(log N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns `{lower_bound(k), upper_bound(k)}` covering all entries for `k`.",
      "complexity": "O(log N)"
    },
    {
      "name": "find(k)",
      "purpose": "Returns iterator to an entry with key `k` (or `end()`).",
      "complexity": "O(log N)"
    },
    {
      "name": "count(k)",
      "purpose": "Returns number of entries matching key `k`.",
      "complexity": "O(log N + K)"
    },
    {
      "name": "erase(it)",
      "purpose": "Deletes single entry at iterator `it`.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "erase(k)",
      "purpose": "Deletes ALL entries with key `k`; returns count removed.",
      "complexity": "O(log N + K)"
    },
    {
      "name": "lower_bound(k) / upper_bound(k)",
      "purpose": "Bounds for key `k` in sorted order.",
      "complexity": "O(log N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert",
      "time": "O(log N)",
      "note": "Preserves relative insertion order of duplicate keys."
    },
    {
      "op": "Find / `equal_range`",
      "time": "O(log N)",
      "note": "Finds boundary iterators in logarithmic time."
    },
    {
      "op": "Erase single entry (by it)",
      "time": "Amortized O(1)",
      "note": "Prevents deleting siblings with same key."
    },
    {
      "op": "Erase all by key / `count`",
      "time": "O(log N + K)",
      "note": "Linear in K duplicates."
    }
  ],
  "interviewUses": [
    "Sorted event logs or timestamps where multiple events occur at the exact same timestamp.",
    "One-to-many sorted indexes (e.g., grouping anagrams or items by sorted score with frequent individual deletions).",
    "Reconstructing itineraries or adjacency maps where edges must stay sorted and duplicates exist."
  ]
});
