window.DSA_REGISTER_STL({
  "id": "stl-unordered-multimap",
  "title": "std::unordered_multimap",
  "header": "<unordered_map>",
  "underlying": "Hash Table (Separate Chaining / Buckets)",
  "shortDesc": "An unordered hash dictionary permitting duplicate keys with average O(1) insert and grouped `equal_range` lookup.",
  "overview": "`std::unordered_multimap<Key, T, Hash = std::hash<Key>, KeyEqual = std::equal_to<Key>>` stores `std::pair<const Key, T>` entries inside a separate-chaining hash table while allowing **multiple values per key**. Entries with the same key are guaranteed to be stored consecutively inside the same bucket, so `equal_range(key)` iterates over all values associated with `key`. Like `std::multimap`, it exposes **no `operator[]` and no `at()`**.",
  "scratchVsStl": "While `std::unordered_map<K, std::vector<V>>` is often faster and more cache-friendly for read-heavy grouped lookups, `std::unordered_multimap` avoids nested vector allocations and allows O(1) deletion of an individual `(key, value)` pair via iterator.",
  "crud": {
    "create": "Average O(1) via `insert({key, val})` or `emplace(key, val)`. Always succeeds and returns an `iterator`. No `operator[]`.",
    "read": "Average O(1) via `find(key)` (one matching entry). Retrieve all values for `key` with `equal_range(key)` (avg O(K)). `count(key)` returns duplicate count in avg O(K).",
    "update": "Keys (`it->first`) are `const`. Modify value in O(1) through an iterator (`it->second = newVal`).",
    "deleteOp": "**Single entry:** `erase(it)` removes only the targeted pair (avg O(1)). **All entries for a key:** `erase(key)` deletes every pair sharing `key` and returns the count erased (avg O(K))."
  },
  "iterators": "Provides **forward iterators** only (`begin`/`end`). Rehash invalidates iterators (not references/pointers to nodes); erasing invalidates only the erased element's iterator.",
  "traversal": "Supports range-based `for (const auto& kv : umm)`, forward iterators, and key-group iteration via `equal_range(k)`. Sort a temporary vector of pairs if deterministic output is required.",
  "code": "#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <vector>\n#include <algorithm>\n\nvoid printSorted(const std::unordered_multimap<std::string, int>& umm, const char* label) {\n    std::vector<std::pair<std::string, int>> items(umm.begin(), umm.end());\n    std::sort(items.begin(), items.end());\n    std::cout << label << \" (size=\" << items.size() << \"): {\";\n    for (std::size_t i = 0; i < items.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << items[i].first << \"->\" << items[i].second;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (duplicate keys allowed, unordered)\n    std::unordered_multimap<std::string, int> events = {\n        {\"login\", 10},\n        {\"click\", 12},\n        {\"login\", 25}\n    };\n    printSorted(events, \"Init (sorted display)\");\n\n    // CREATE (no [] or at(); insert returns iterator)\n    events.emplace(\"click\", 30);\n    auto itLogout = events.insert(std::make_pair(\"logout\", 40));\n    events.insert(std::make_pair(\"login\", 50));\n    printSorted(events, \"After create\");\n\n    // READ all values for 'login' using equal_range (sort for deterministic display)\n    auto range = events.equal_range(\"login\");\n    std::vector<int> loginTimes;\n    for (auto it = range.first; it != range.second; ++it) {\n        loginTimes.push_back(it->second);\n    }\n    std::sort(loginTimes.begin(), loginTimes.end());\n    std::cout << \"count(login)=\" << events.count(\"login\") << \", times: \";\n    for (int t : loginTimes) std::cout << t << \" \";\n    std::cout << \"\\n\";\n\n    // UPDATE value through iterator\n    itLogout->second = 42;\n    std::cout << \"Updated logout -> \" << itLogout->second << \"\\n\";\n\n    // DELETE ONE specific (key, value) pair: click->12\n    auto cRange = events.equal_range(\"click\");\n    for (auto it = cRange.first; it != cRange.second; ++it) {\n        if (it->second == 12) {\n            events.erase(it);\n            break;\n        }\n    }\n    printSorted(events, \"After deleting click->12\");\n\n    // DELETE ALL entries for 'login'\n    std::size_t removed = events.erase(\"login\");\n    std::cout << \"erase('login') removed \" << removed << \" entries\\n\";\n    printSorted(events, \"After erase('login')\");\n\n    return 0;\n}\n",
  "output": "Init (sorted display) (size=3): {click->12, login->10, login->25}\nAfter create (size=6): {click->12, click->30, login->10, login->25, login->50, logout->40}\ncount(login)=3, times: 10 25 50 \nUpdated logout -> 42\nAfter deleting click->12 (size=5): {click->30, login->10, login->25, login->50, logout->42}\nerase('login') removed 3 entries\nAfter erase('login') (size=2): {click->30, logout->42}",
  "methods": [
    {
      "name": "insert({k, v}) / emplace(k, v)",
      "purpose": "Inserts duplicate-friendly pair; returns iterator.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns iterator pair covering all entries for key `k`.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "find(k)",
      "purpose": "Returns iterator to one entry with key `k` (or `end()`).",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "count(k)",
      "purpose": "Returns total number of entries with key `k`.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "erase(it)",
      "purpose": "Removes only the single entry at `it`.",
      "complexity": "Avg O(1)"
    },
    {
      "name": "erase(k)",
      "purpose": "Removes ALL entries for key `k`; returns count erased.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "reserve(n) / rehash(b)",
      "purpose": "Pre-allocates or resizes bucket array.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert",
      "time": "Avg O(1) · Worst O(N)",
      "note": "Appends directly to bucket."
    },
    {
      "op": "Find / Single erase (it)",
      "time": "Avg O(1)",
      "note": "Individual entries can be unlinked directly."
    },
    {
      "op": "Erase all / `count` / `equal_range`",
      "time": "Avg O(K) · Worst O(N)",
      "note": "K = number of values sharing key."
    },
    {
      "op": "Alternative",
      "time": "Compare `unordered_map<K,vector<V>>`",
      "note": "Better cache locality when rarely deleting single items."
    }
  ],
  "interviewUses": [
    "Unordered inverted indexes or event registries mapping a tag/key to multiple values.",
    "Hash-bucketed adjacency structures when individual edges are frequently added and removed.",
    "Grouping records by hash key without needing sorted key order."
  ]
});
