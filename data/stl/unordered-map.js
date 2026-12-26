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
  "code": "#include <iostream>\n#include <unordered_map>\n#include <string>\n#include <vector>\n#include <algorithm>\n\nvoid printSorted(const std::unordered_map<std::string, int>& um, const char* label) {\n    std::vector<std::pair<std::string, int>> items(um.begin(), um.end());\n    std::sort(items.begin(), items.end());\n    std::cout << label << \" (size=\" << items.size() << \"): {\";\n    for (std::size_t i = 0; i < items.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << items[i].first << \":\" << items[i].second;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization\n    std::unordered_map<std::string, int> counts = {\n        {\"banana\", 2},\n        {\"apple\", 5}\n    };\n    counts.reserve(16); // avoid rehashing during bulk inserts\n    printSorted(counts, \"Init (sorted display)\");\n\n    // CREATE\n    counts[\"cherry\"] = 4;\n    counts.emplace(\"date\", 1);\n    auto res = counts.insert(std::make_pair(\"apple\", 99)); // ignored, key exists\n    std::cout << \"Duplicate insert apple ok=\" << (res.second ? \"true\" : \"false\") << \"\\n\";\n    printSorted(counts, \"After create\");\n\n    // READ & SEARCH (safe: find / at / count)\n    auto it = counts.find(\"banana\");\n    if (it != counts.end()) {\n        std::cout << \"find(banana)=\" << it->second << \", at(apple)=\" << counts.at(\"apple\") << \"\\n\";\n    }\n    std::cout << \"count(mango)=\" << counts.count(\"mango\") << \"\\n\";\n\n    // UPDATE\n    counts[\"banana\"] += 3; // 2 -> 5\n    counts.at(\"date\") = 7;\n    printSorted(counts, \"After update\");\n\n    // DELETE\n    counts.erase(\"date\");\n    for (auto cur = counts.begin(); cur != counts.end(); ) {\n        if (cur->second < 5) {\n            cur = counts.erase(cur);\n        } else {\n            ++cur;\n        }\n    }\n    printSorted(counts, \"After delete (<5)\");\n\n    // Classic interview demo: Two Sum in O(N)\n    std::vector<int> nums = {2, 7, 11, 15};\n    int target = 9;\n    std::unordered_map<int, int> seen; // value -> index\n    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {\n        int need = target - nums[i];\n        auto f = seen.find(need);\n        if (f != seen.end()) {\n            std::cout << \"Two Sum indices: [\" << f->second << \", \" << i << \"]\\n\";\n            break;\n        }\n        seen[nums[i]] = i;\n    }\n\n    // Frequency counter & subarray sum equals k\n    std::vector<int> arr = {1, 2, 3, -2, 2, 1};\n    int k = 3, prefix = 0, ways = 0;\n    std::unordered_map<int, int> prefCount;\n    prefCount[0] = 1;\n    for (int x : arr) {\n        prefix += x;\n        auto p = prefCount.find(prefix - k);\n        if (p != prefCount.end()) ways += p->second;\n        prefCount[prefix]++;\n    }\n    std::cout << \"Subarrays summing to \" << k << \": \" << ways << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (sorted display) (size=2): {apple:5, banana:2}\nDuplicate insert apple ok=false\nAfter create (size=4): {apple:5, banana:2, cherry:4, date:1}\nfind(banana)=2, at(apple)=5\ncount(mango)=0\nAfter update (size=4): {apple:5, banana:5, cherry:4, date:7}\nAfter delete (<5) (size=2): {apple:5, banana:5}\nTwo Sum indices: [0, 1]\nSubarrays summing to 3: 5",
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
