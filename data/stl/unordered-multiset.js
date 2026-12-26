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
  "code": "#include <iostream>\n#include <unordered_set>\n#include <vector>\n#include <algorithm>\n\nvoid printSorted(const std::unordered_multiset<int>& ums, const char* label) {\n    std::vector<int> tmp(ums.begin(), ums.end());\n    std::sort(tmp.begin(), tmp.end());\n    std::cout << label << \" (size=\" << tmp.size() << \"): {\";\n    for (std::size_t i = 0; i < tmp.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << tmp[i];\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (allows duplicates, unordered)\n    std::unordered_multiset<int> ums = {20, 10, 20, 30, 20, 10};\n    printSorted(ums, \"Init (sorted display)\");\n\n    // CREATE (always succeeds, returns iterator)\n    ums.insert(20);\n    ums.emplace(40);\n    printSorted(ums, \"After create\");\n\n    // READ & SEARCH\n    std::cout << \"count(20)=\" << ums.count(20) << \", count(99)=\" << ums.count(99) << \"\\n\";\n    auto range = ums.equal_range(20);\n    std::cout << \"equal_range(20): \";\n    for (auto it = range.first; it != range.second; ++it) {\n        std::cout << *it << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // DELETE ONE copy (find + erase iterator)\n    auto one = ums.find(20);\n    if (one != ums.end()) {\n        ums.erase(one);\n    }\n    std::cout << \"After single erase, count(20)=\" << ums.count(20) << \"\\n\";\n\n    // UPDATE one copy: 10 -> 15\n    auto ten = ums.find(10);\n    if (ten != ums.end()) {\n        ums.erase(ten);\n        ums.insert(15);\n    }\n    printSorted(ums, \"After update (one 10->15)\");\n\n    // DELETE ALL copies of 20\n    std::size_t removed = ums.erase(20);\n    std::cout << \"erase(20) removed ALL \" << removed << \" copies\\n\";\n    printSorted(ums, \"After erase(20)\");\n\n    return 0;\n}\n",
  "output": "Init (sorted display) (size=6): {10, 10, 20, 20, 20, 30}\nAfter create (size=8): {10, 10, 20, 20, 20, 20, 30, 40}\ncount(20)=4, count(99)=0\nequal_range(20): 20 20 20 20 \nAfter single erase, count(20)=3\nAfter update (one 10->15) (size=7): {10, 15, 20, 20, 20, 30, 40}\nerase(20) removed ALL 3 copies\nAfter erase(20) (size=4): {10, 15, 30, 40}",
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
