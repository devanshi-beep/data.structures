window.DSA_REGISTER_STL({
  "id": "stl-unordered-set",
  "title": "std::unordered_set",
  "header": "<unordered_set>",
  "underlying": "Hash Table (Separate Chaining / Buckets)",
  "shortDesc": "An unordered hash set storing unique keys with average O(1) insert, lookup, and erase.",
  "overview": "`std::unordered_set<Key, Hash = std::hash<Key>, KeyEqual = std::equal_to<Key>>` stores **unique** keys in a hash table implemented with separate chaining (array of buckets, each holding a singly linked list of nodes). Elements are **not** kept sorted; iteration order depends on the hash function and bucket count. When `load_factor() > max_load_factor()` (default `1.0`), the table **rehashes** to roughly 2x buckets in O(N) time. Initialization patterns include empty, initializer list, iterator range, and pre-sizing with `reserve(n)` to prevent rehashing.",
  "scratchVsStl": "Building a hash set from scratch requires implementing hash functions, bucket arrays, collision chaining, dynamic resizing/rehashing, and prime-sized bucket growth. `std::unordered_set` delivers average O(1) membership checks cleanly—just beware of **worst-case O(N)** hash collisions on adversarial inputs (in competitive programming, custom splitmix64 hashing is used to prevent anti-hash hacks).",
  "crud": {
    "create": "Average O(1) via `insert(key)` or `emplace(args...)`. Returns `std::pair<iterator, bool>` (`.second == true` if newly inserted). Call `reserve(n)` before bulk inserts to avoid repeated rehashing.",
    "read": "Average O(1) lookup via `find(key)` (returns iterator or `end()`) and `count(key)` (`0` or `1`). No `lower_bound` or `upper_bound` because keys are unordered.",
    "update": "Keys are `const` (changing a key would change its hash bucket). To update, `erase(oldKey)` and `insert(newKey)` in average O(1).",
    "deleteOp": "Average O(1) via `erase(key)` (returns `0` or `1`), `erase(it)`, or range erase. Clear all elements with `clear()`."
  },
  "iterators": "Provides **forward iterators** only (`begin`/`end`, `cbegin`/`cend`; no `--it` or `rbegin`/`rend`). **Invalidation rules:** if `insert` triggers a **rehash**, **all iterators** are invalidated, though **pointers and references to existing elements remain valid** (node-based storage)! Erasing invalidates only the iterator to the erased node.",
  "traversal": "Supports range-based `for (int x : us)` and forward iterator loops. Iteration order is implementation-defined/non-deterministic across runs—sort a copied `std::vector` when deterministic output is required.",
  "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\n\n// Sort keys before printing so output is deterministic across hash implementations\nvoid printSorted(const std::unordered_set<int>& us, const char* label) {\n    std::vector<int> tmp(us.begin(), us.end());\n    std::sort(tmp.begin(), tmp.end());\n    std::cout << label << \" (size=\" << tmp.size() << \"): {\";\n    for (std::size_t i = 0; i < tmp.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << tmp[i];\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (unique keys, unordered)\n    std::unordered_set<int> us = {30, 10, 20, 10, 40};\n    us.reserve(16); // pre-allocate buckets to avoid rehashing\n    printSorted(us, \"Init (sorted display)\");\n\n    // CREATE\n    auto r1 = us.insert(25);\n    auto r2 = us.insert(20); // duplicate ignored\n    us.emplace(5);\n    std::cout << \"insert(25) ok=\" << (r1.second ? \"true\" : \"false\")\n              << \", insert(20) ok=\" << (r2.second ? \"true\" : \"false\") << \"\\n\";\n    printSorted(us, \"After create\");\n\n    // READ & SEARCH\n    auto it = us.find(25);\n    if (it != us.end()) {\n        std::cout << \"find(25)=\" << *it << \", count(25)=\" << us.count(25)\n                  << \", count(99)=\" << us.count(99) << \"\\n\";\n    }\n    std::cout << \"has buckets: \" << (us.bucket_count() > 0 ? \"yes\" : \"no\")\n              << \", load_factor<=1: \" << (us.load_factor() <= us.max_load_factor() ? \"yes\" : \"no\") << \"\\n\";\n\n    // UPDATE (erase old key + insert new key)\n    us.erase(25);\n    us.insert(27);\n    printSorted(us, \"After update (25->27)\");\n\n    // DELETE\n    std::size_t removed = us.erase(10);\n    std::cout << \"erase(10) removed \" << removed << \"\\n\";\n    for (auto cur = us.begin(); cur != us.end(); ) {\n        if (*cur >= 30) {\n            cur = us.erase(cur);\n        } else {\n            ++cur;\n        }\n    }\n    printSorted(us, \"After delete (>=30)\");\n\n    // Classic interview demo: Longest Consecutive Sequence in O(N)\n    std::vector<int> nums = {100, 4, 200, 1, 3, 2};\n    std::unordered_set<int> pool(nums.begin(), nums.end());\n    int best = 0;\n    for (int x : pool) {\n        if (!pool.count(x - 1)) { // start of a sequence\n            int len = 1;\n            while (pool.count(x + len)) ++len;\n            if (len > best) best = len;\n        }\n    }\n    std::cout << \"Longest consecutive sequence length: \" << best << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (sorted display) (size=4): {10, 20, 30, 40}\ninsert(25) ok=true, insert(20) ok=false\nAfter create (size=6): {5, 10, 20, 25, 30, 40}\nfind(25)=25, count(25)=1, count(99)=0\nhas buckets: yes, load_factor<=1: yes\nAfter update (25->27) (size=6): {5, 10, 20, 27, 30, 40}\nerase(10) removed 1\nAfter delete (>=30) (size=3): {5, 20, 27}\nLongest consecutive sequence length: 4",
  "methods": [
    {
      "name": "insert(k) / emplace(args...)",
      "purpose": "Inserts unique key; returns `{iterator, inserted}`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "erase(k) / erase(it)",
      "purpose": "Deletes key or iterator.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "find(k)",
      "purpose": "Returns iterator to key or `end()`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "count(k)",
      "purpose": "Returns `1` if present, else `0`.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "reserve(n)",
      "purpose": "Allocates buckets for at least `n` elements to avoid rehashing.",
      "complexity": "O(N)"
    },
    {
      "name": "rehash(buckets)",
      "purpose": "Sets bucket count to at least `buckets` and redistributes nodes.",
      "complexity": "O(N)"
    },
    {
      "name": "load_factor() / max_load_factor()",
      "purpose": "Gets/sets average elements-per-bucket threshold.",
      "complexity": "O(1)"
    },
    {
      "name": "bucket_count()",
      "purpose": "Returns total number of hash buckets.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "Insert / Erase / Find",
      "time": "Avg O(1) · Worst O(N)",
      "note": "Worst case occurs if all keys collide into one bucket."
    },
    {
      "op": "Rehash (automatic growth)",
      "time": "O(N)",
      "note": "Amortized away across inserts; avoid with `reserve(n)`."
    },
    {
      "op": "Ordered queries (`lower_bound`)",
      "time": "Not supported",
      "note": "Use `std::set` when ordering matters."
    },
    {
      "op": "Iteration",
      "time": "O(N + bucket_count)",
      "note": "Order is arbitrary and non-sorted."
    }
  ],
  "interviewUses": [
    "Contains Duplicate, Happy Number cycle detection, and fast O(1) visited sets.",
    "Longest Consecutive Sequence in O(N) average time.",
    "Two-Sum existence checks and array intersection/union in O(N).",
    "Deduplicating large unsorted datasets where order is irrelevant."
  ]
});
