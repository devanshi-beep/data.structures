window.DSA_REGISTER_STL({
  "id": "stl-unordered-map",
  "title": "std::unordered_map",
  "header": "<unordered_map>",
  "underlying": "Hash Table (Separate Chaining / Buckets)",
  "shortDesc": "The go-to hash dictionary in C++17 storing unique key-value pairs with average O(1) insert, lookup, and erase.",
  "overview": "`std::unordered_map<Key, T, Hash = std::hash<Key>, KeyEqual = std::equal_to<Key>>` stores `std::pair<const Key, T>` entries inside a separate-chaining hash table. It is the **most heavily used associative container** in coding interviews for frequency counting, caching, memoization, and index lookup because of its average **O(1)** speed. Default types like `int`, `long long`, `char`, and `std::string` already have `std::hash` specializations; for `std::pair` or custom structs you must supply a custom hasher. Always consider `reserve(n)` when input size is known.",
  "scratchVsStl": "Implementing a production-grade hash map from scratch requires handling load factors, bucket linked lists, dynamic rehashing, and collision chains. `std::unordered_map` provides average O(1) operations in one line. **Key caveats:** (1) `um[key]` silently inserts a default value if `key` is missing—use `find()` for pure lookups; (2) worst-case is O(N) on hash collisions (use `std::map` or custom splitmix64 hash on adversarial tests).",
  "crud": {
    "create": "Average O(1) via `um[key] = val` (inserts or overwrites), `um.insert({key, val})` (no-op if key exists), or `um.emplace(key, val)`. Pre-size with `um.reserve(n)`.",
    "read": "Average O(1) safe lookup via `um.find(key)`, `um.count(key)` (`0`/`1`), or `um.at(key)` (throws `std::out_of_range`). **Avoid** `um[key]` when checking presence to prevent accidental insertions.",
    "update": "Average O(1) via `um[key] = newVal`, `um.at(key) = newVal`, or `it->second = newVal` (through iterator). Keys (`it->first`) are `const`.",
    "deleteOp": "Average O(1) via `um.erase(key)` (returns `0` or `1`), `um.erase(it)`, or `clear()`."
  },
  "iterators": "Provides **forward iterators** only (`begin`/`end`, `cbegin`/`cend`). Rehashing invalidates all iterators, while pointers/references to existing key-value pairs stay valid. Erasing invalidates only the erased element's iterator.",
  "traversal": "Supports range-based `for (const auto& kv : um)` (using `kv.first`, `kv.second`) and forward iterator loops. Iteration order is arbitrary—copy to a `std::vector` and sort when deterministic output is required.",
  "code": "#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a hash map\n    unordered_map<string, int> um;\n\n    // 2. Create (insert key-value pairs)\n    um[\"banana\"] = 2;\n    um[\"apple\"] = 5;\n    um.insert(make_pair(\"cherry\", 4));\n\n    // 3. Read and search safely with find/count\n    auto it = um.find(\"banana\");\n    if (it != um.end()) cout << \"banana: \" << it->second << \"\\n\";\n    cout << \"count(mango): \" << um.count(\"mango\") << \"\\n\";\n\n    // 4. Update existing value\n    um[\"banana\"] = 8;\n\n    // 5. Delete by key\n    um.erase(\"cherry\");\n\n    // 6. Traverse (sort pairs for deterministic output)\n    vector<pair<string, int>> items(um.begin(), um.end());\n    sort(items.begin(), items.end());\n    cout << \"Unordered map (sorted): \";\n    for (auto p : items) cout << p.first << \":\" << p.second << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "banana: 2\ncount(mango): 0\nUnordered map (sorted): apple:5 banana:8 ",
  "codeGuide": {
    "problem": "Demonstrate average O(1) dictionary create, safe lookup, update, delete, and deterministic printing using `std::unordered_map`.",
    "approach": [
      "Insert `banana`, `apple`, and `cherry` entries into `unordered_map<string, int>`.",
      "Use `find(\"banana\")` and `count(\"mango\")` to read without creating unwanted keys.",
      "Update `banana` to `8`, erase `cherry`, then sort a vector copy before printing."
    ],
    "explanation": [
      {
        "line": "um[\"banana\"] = 2; um.insert(make_pair(\"cherry\", 4));",
        "note": "`[]` inserts or updates; `insert` only adds if the key is absent."
      },
      {
        "line": "auto it = um.find(\"banana\");",
        "note": "Safe lookup—unlike `um[\"missing\"]`, `find` does not insert a default `0`."
      },
      {
        "line": "um[\"banana\"] = 8;",
        "note": "Overwrites the value associated with `\"banana\"`."
      },
      {
        "line": "um.erase(\"cherry\");",
        "note": "Deletes the key-value pair for `\"cherry\"`."
      },
      {
        "line": "vector<pair<string, int>> items(um.begin(), um.end());",
        "note": "Copies pairs into a vector and sorts them for predictable output."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "Map stores `{apple:5, banana:2, cherry:4}`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`find(\"banana\")` returns `2`; `count(\"mango\")` is `0`."
      },
      {
        "step": "3. Update & Delete",
        "detail": "`banana` becomes `8`, `cherry` is erased."
      },
      {
        "step": "4. Traverse",
        "detail": "Sorted output is `apple:5 banana:8`."
      }
    ],
    "timeComplexity": "`insert`, `[]`, `find`, `count`, and `erase` are **average O(1)** (worst-case **O(N)** on hash collisions)."
  },
  "methods": [
    {
      "name": "operator[](key)",
      "purpose": "Returns value reference; **inserts default** if missing.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "at(key)",
      "purpose": "Bounds-checked lookup; throws `std::out_of_range` if absent.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "insert({k, v}) / emplace(k, v)",
      "purpose": "Inserts only if key absent; returns `{it, inserted}`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "find(key)",
      "purpose": "Safe lookup returning iterator or `end()`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "count(key)",
      "purpose": "Returns `1` if key exists, else `0`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "erase(key) / erase(it)",
      "purpose": "Removes entry by key or iterator.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "reserve(n) / rehash(b)",
      "purpose": "Pre-allocates buckets to prevent rehash spikes.",
      "complexity": "O(N)"
    },
    {
      "name": "load_factor() / max_load_factor()",
      "purpose": "Inspects or tunes bucket density threshold.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "Insert / Update / Find / Erase",
      "time": "Avg O(1) · Worst O(N)",
      "note": "Watch for anti-hash tests in competitive programming."
    },
    {
      "op": "Rehash",
      "time": "O(N)",
      "note": "Triggered automatically when `load_factor > max_load_factor`."
    },
    {
      "op": "Range / Sorted queries",
      "time": "Not supported",
      "note": "Use `std::map` for sorted iteration or bounds."
    },
    {
      "op": "Space complexity",
      "time": "O(N)",
      "note": "Higher overhead per node than arrays/vectors."
    }
  ],
  "interviewUses": [
    "Two Sum, 4Sum II, and Subarray Sum Equals K (prefix sum frequency map).",
    "Group Anagrams, Isomorphic Strings, and Sliding Window frequency counters.",
    "LRU Cache index mapping `key -> std::list<Node>::iterator`.",
    "Memoization caches for DFS / DP with sparse state spaces."
  ]
});
