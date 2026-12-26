window.DSA_REGISTER_STL({
  "id": "stl-unordered-multiset",
  "title": "std::unordered_multiset",
  "header": "<unordered_set>",
  "underlying": "Hash Table (Separate Chaining / Buckets)",
  "shortDesc": "An unordered hash-based container allowing duplicate keys with average O(1) insert and erase.",
  "overview": "`std::unordered_multiset<Key, Hash = std::hash<Key>, KeyEqual = std::equal_to<Key>>` stores potentially duplicate keys in hash buckets. Equivalent keys are guaranteed to reside in the **same bucket** and be **adjacent** during iteration, so `equal_range(k)` cleanly enumerates all copies of `k`. Like `std::multiset`, calling `erase(k)` removes **ALL** occurrences of `k`—to delete only one copy, erase via iterator from `find(k)`.",
  "scratchVsStl": "In most interviews, `std::unordered_map<Key, int>` (storing key → frequency count) is simpler, uses far less memory per duplicate, and handles bulk deletions in O(1). However, `std::unordered_multiset` shines when you want a multiset container interface directly with `equal_range` and node stability.",
  "crud": {
    "create": "Average O(1) via `insert(key)` or `emplace(args...)`. Always succeeds and returns an `iterator`.",
    "read": "Average O(1) via `find(key)`. `count(key)` takes average O(K) where K is duplicate count. Use `equal_range(key)` to iterate over all identical elements.",
    "update": "Keys are `const`. To replace one occurrence, erase via `find(oldKey)` iterator and `insert(newKey)`.",
    "deleteOp": "**Single copy:** `auto it = ums.find(x); if (it != ums.end()) ums.erase(it);` (avg O(1)). **All copies:** `ums.erase(x)` deletes every occurrence and returns the count erased (avg O(K))."
  },
  "iterators": "Provides **forward iterators** only (`begin`/`end`). Rehash invalidates iterators (but not pointers/references to elements); erasing invalidates only the iterator to the erased node.",
  "traversal": "Supports range-based `for (int x : ums)`, forward iterators, and duplicate-group iteration via `equal_range(k)`. Sort a temporary vector before printing if deterministic order is needed.",
  "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a hash multiset (allows duplicates)\n    unordered_multiset<int> ums = {20, 10, 20, 30};\n\n    // 2. Create (insert duplicate)\n    ums.insert(20);\n\n    // 3. Read and search\n    cout << \"Size: \" << ums.size() << \", count(20): \" << ums.count(20) << \"\\n\";\n\n    // 4. Update value (erase iterator, insert new)\n    auto it = ums.find(10);\n    if (it != ums.end()) { ums.erase(it); ums.insert(15); }\n\n    // 5. Delete ONE copy of 20 (erase(20) deletes ALL 20s)\n    auto one20 = ums.find(20);\n    if (one20 != ums.end()) ums.erase(one20);\n\n    // 6. Traverse (sort first for deterministic output)\n    vector<int> sorted(ums.begin(), ums.end());\n    sort(sorted.begin(), sorted.end());\n    cout << \"Unordered multiset (sorted): \";\n    for (int x : sorted) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "Size: 5, count(20): 3\nUnordered multiset (sorted): 15 20 20 30 ",
  "codeGuide": {
    "problem": "Demonstrate duplicate-allowing hash storage, `count`, single-copy delete, update, and deterministic output with `std::unordered_multiset`.",
    "approach": [
      "Create `ums` with `{20, 10, 20, 30}` and insert another `20`.",
      "Verify duplicates with `size()` and `count(20)`.",
      "Replace `10` with `15`, delete one copy of `20`, then sort a copy to print deterministically."
    ],
    "explanation": [
      {
        "line": "unordered_multiset<int> ums = {20, 10, 20, 30};",
        "note": "Hash-based multiset that keeps duplicate values."
      },
      {
        "line": "ums.count(20)",
        "note": "Counts all copies of `20` (`3`)."
      },
      {
        "line": "ums.erase(it); ums.insert(15);",
        "note": "Updates `10` to `15` by erasing its iterator and inserting `15`."
      },
      {
        "line": "ums.erase(one20);",
        "note": "Erases **one** `20`; `ums.erase(20)` would remove **every** `20`."
      },
      {
        "line": "vector<int> sorted(ums.begin(), ums.end()); sort(...);",
        "note": "Sorts a copy so the printed order never depends on hash buckets."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`{10, 20, 20, 20, 30}` (`size=5`, `count(20)=3`)."
      },
      {
        "step": "2. Update",
        "detail": "Replace `10` with `15` -> `{15, 20, 20, 20, 30}`."
      },
      {
        "step": "3. Delete",
        "detail": "Erase one `20` -> `{15, 20, 20, 30}`."
      },
      {
        "step": "4. Traverse",
        "detail": "Sorted output is `15 20 20 30`."
      }
    ],
    "timeComplexity": "`insert`, `find`, and iterator `erase` are **average O(1)**. `count(x)` and value `erase(x)` are **average O(k)** for `k` matching elements."
  },
  "methods": [
    {
      "name": "insert(k) / emplace(args...)",
      "purpose": "Inserts duplicate-friendly key; returns iterator.",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "erase(it)",
      "purpose": "Deletes ONLY the single element at iterator `it`.",
      "complexity": "Avg O(1)"
    },
    {
      "name": "erase(k)",
      "purpose": "Deletes ALL copies of `k`; returns count deleted.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "find(k)",
      "purpose": "Returns iterator to one copy of `k` (or `end()`).",
      "complexity": "Avg O(1), Worst O(N)"
    },
    {
      "name": "count(k)",
      "purpose": "Counts copies of `k`.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns iterator pair covering all copies of `k`.",
      "complexity": "Avg O(K), Worst O(N)"
    },
    {
      "name": "reserve(n) / rehash(b)",
      "purpose": "Pre-allocates or resizes bucket table.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert",
      "time": "Avg O(1) · Worst O(N)",
      "note": "Appends node to target hash bucket."
    },
    {
      "op": "Erase single (by iterator)",
      "time": "Avg O(1)",
      "note": "Use `find(k)` first to delete one occurrence."
    },
    {
      "op": "Erase all / `count(k)`",
      "time": "Avg O(K) · Worst O(N)",
      "note": "K = duplicates of `k`."
    },
    {
      "op": "Memory vs `unordered_map<K,int>`",
      "time": "Higher for dupes",
      "note": "Stores one heap node per duplicate copy."
    }
  ],
  "interviewUses": [
    "Unordered bag/multiset tracking when you want `equal_range` grouping on equal keys.",
    "Comparing unordered multiset vs frequency map trade-offs during system design interviews.",
    "Unordered anagram/token equality checks where individual duplicate tokens are added and removed."
  ]
});
