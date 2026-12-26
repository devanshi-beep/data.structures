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
  "code": "#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a hash multimap (duplicate keys allowed)\n    unordered_multimap<string, int> umm;\n\n    // 2. Create (insert duplicate keys)\n    umm.insert(make_pair(\"a\", 1));\n    umm.insert(make_pair(\"b\", 2));\n    umm.insert(make_pair(\"a\", 3));\n\n    // 3. Read and search\n    cout << \"count(a): \" << umm.count(\"a\") << \", Size: \" << umm.size() << \"\\n\";\n    auto it = umm.find(\"b\");\n    if (it != umm.end()) cout << \"Found b -> \" << it->second << \"\\n\";\n\n    // 4. Update value via iterator (no [] operator)\n    if (it != umm.end()) it->second = 20;\n\n    // 5. Delete ALL entries for \"a\" (erase(it) removes one)\n    umm.erase(\"a\");\n\n    // 6. Traverse (sort pairs for deterministic output)\n    vector<pair<string, int>> items(umm.begin(), umm.end());\n    sort(items.begin(), items.end());\n    cout << \"Unordered multimap (sorted): \";\n    for (auto p : items) cout << p.first << \":\" << p.second << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "count(a): 2, Size: 3\nFound b -> 2\nUnordered multimap (sorted): b:20 ",
  "codeGuide": {
    "problem": "Demonstrate duplicate-key hash mapping, search, iterator update, key deletion, and deterministic printing with `std::unordered_multimap`.",
    "approach": [
      "Insert two `\"a\"` pairs and one `\"b\"` pair into `umm`.",
      "Check `count(\"a\")`, `size()`, and find `\"b\"` to update its value to `20`.",
      "Erase all `\"a\"` entries with `umm.erase(\"a\")`, then sort and print remaining pairs."
    ],
    "explanation": [
      {
        "line": "umm.insert(make_pair(\"a\", 1));",
        "note": "Inserts a key-value pair; `unordered_multimap` has no `[]` operator."
      },
      {
        "line": "umm.count(\"a\")",
        "note": "Counts how many entries share key `\"a\"` (`2`)."
      },
      {
        "line": "it->second = 20;",
        "note": "Updates the mapped value in place using the iterator returned by `find`."
      },
      {
        "line": "umm.erase(\"a\");",
        "note": "Deletes **all** entries for key `\"a\"` (pass an iterator to delete only one)."
      },
      {
        "line": "vector<pair<string, int>> items(umm.begin(), umm.end());",
        "note": "Sorts a copy for consistent output order."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "Stores `(\"a\", 1)`, `(\"b\", 2)`, `(\"a\", 3)` (`size=3`)."
      },
      {
        "step": "2. Read & Search",
        "detail": "`count(a)=2`, `b` found with value `2`."
      },
      {
        "step": "3. Update & Delete",
        "detail": "`b` becomes `20`; both `\"a\"` entries are deleted."
      },
      {
        "step": "4. Traverse",
        "detail": "Sorted output is `b:20`."
      }
    ],
    "timeComplexity": "`insert`, `find`, and iterator `erase` are **average O(1)**. `count(k)` and `erase(k)` take **average O(m)** for `m` matching entries."
  },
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
