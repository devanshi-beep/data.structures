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
  "code": "#include <iostream>\n#include <map>\n#include <string>\n\nvoid printMM(const std::multimap<std::string, int>& mm, const char* label) {\n    std::cout << label << \" (size=\" << mm.size() << \"): {\";\n    bool first = true;\n    for (const auto& kv : mm) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << kv.first << \"->\" << kv.second;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (duplicate keys allowed, sorted by key)\n    std::multimap<std::string, int> grades = {\n        {\"alice\", 90},\n        {\"bob\", 82},\n        {\"alice\", 95}\n    };\n    printMM(grades, \"Init\");\n\n    // CREATE (no [] or at() exists; insert returns iterator)\n    grades.emplace(\"bob\", 88);\n    auto itChar = grades.insert(std::make_pair(\"charlie\", 79));\n    grades.insert(std::make_pair(\"alice\", 85));\n    printMM(grades, \"After create\");\n\n    // READ all values for a single key using equal_range\n    std::cout << \"count(alice)=\" << grades.count(\"alice\") << \", scores: \";\n    auto range = grades.equal_range(\"alice\");\n    for (auto it = range.first; it != range.second; ++it) {\n        std::cout << it->second << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // UPDATE value via iterator\n    itChar->second = 84;\n    std::cout << \"Updated charlie -> \" << itChar->second << \"\\n\";\n\n    // DELETE ONE specific (key, value) pair: bob->82\n    auto bRange = grades.equal_range(\"bob\");\n    for (auto it = bRange.first; it != bRange.second; ++it) {\n        if (it->second == 82) {\n            grades.erase(it);\n            break;\n        }\n    }\n    printMM(grades, \"After deleting bob->82\");\n\n    // DELETE ALL entries for a key\n    std::size_t removed = grades.erase(\"alice\");\n    std::cout << \"erase('alice') removed \" << removed << \" entries\\n\";\n    printMM(grades, \"After erase('alice')\");\n\n    // Reverse traversal\n    std::cout << \"Reverse: \";\n    for (auto rit = grades.rbegin(); rit != grades.rend(); ++rit) {\n        std::cout << rit->first << \":\" << rit->second << \" \";\n    }\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (size=3): {alice->90, alice->95, bob->82}\nAfter create (size=6): {alice->90, alice->95, alice->85, bob->82, bob->88, charlie->79}\ncount(alice)=3, scores: 90 95 85 \nUpdated charlie -> 84\nAfter deleting bob->82 (size=5): {alice->90, alice->95, alice->85, bob->88, charlie->84}\nerase('alice') removed 3 entries\nAfter erase('alice') (size=2): {bob->88, charlie->84}\nReverse: charlie:84 bob:88",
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
