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
  "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a hash set of unique values\n    unordered_set<int> us = {30, 10, 20, 20}; // duplicate ignored\n\n    // 2. Create (insert value)\n    us.insert(40);\n\n    // 3. Read and search\n    cout << \"Size: \" << us.size() << \", count(20): \" << us.count(20) << \"\\n\";\n    if (us.find(30) != us.end()) {\n        cout << \"Found 30\\n\";\n    }\n\n    // 4. Update (erase old value, insert new value)\n    us.erase(20);\n    us.insert(25);\n\n    // 5. Delete a value\n    us.erase(10);\n\n    // 6. Traverse (sort first for deterministic output)\n    vector<int> sorted(us.begin(), us.end());\n    sort(sorted.begin(), sorted.end());\n    cout << \"Unordered set (sorted): \";\n    for (int x : sorted) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Size: 4, count(20): 1\nFound 30\nUnordered set (sorted): 25 30 40 ",
  "codeGuide": {
    "problem": "Demonstrate fast unique membership insert, search, erase-and-insert update, delete, and deterministic printing with `std::unordered_set`.",
    "approach": [
      "Initialize `us` with `{30, 10, 20, 20}` (duplicate dropped) and insert `40`.",
      "Check `size()`, `count(20)`, and `find(30)`.",
      "Replace `20` with `25`, erase `10`, then copy to a `vector` and sort before printing."
    ],
    "explanation": [
      {
        "line": "unordered_set<int> us = {30, 10, 20, 20};",
        "note": "Stores unique values in a hash table with no guaranteed order."
      },
      {
        "line": "us.count(20) / us.find(30)",
        "note": "Checks membership in average O(1) time."
      },
      {
        "line": "us.erase(20); us.insert(25);",
        "note": "Elements are `const` because changing one would change its hash bucket."
      },
      {
        "line": "vector<int> sorted(us.begin(), us.end()); sort(...);",
        "note": "Unordered iteration order varies; sorting before print makes output repeatable."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`{10, 20, 30}` -> insert `40` -> `{10, 20, 30, 40}`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`size=4`, `count(20)=1`, `30` is found."
      },
      {
        "step": "3. Update & Delete",
        "detail": "Erase `20`, insert `25`, erase `10` -> `{25, 30, 40}`."
      },
      {
        "step": "4. Traverse",
        "detail": "After sorting for display, prints `25 30 40`."
      }
    ],
    "timeComplexity": "`insert`, `find`, `count`, and `erase` are **average O(1)** (worst-case **O(N)** on hash collisions)."
  },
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
