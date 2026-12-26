window.DSA_REGISTER_STL({
  "id": "stl-multiset",
  "title": "std::multiset",
  "header": "<set>",
  "underlying": "Self-Balancing Binary Search Tree (Red-Black Tree)",
  "shortDesc": "An ordered associative container that stores sorted elements while ALLOWING duplicate keys.",
  "overview": "`std::multiset<Key, Compare = std::less<Key>>` shares the exact same Red-Black Tree backbone as `std::set`, except duplicate keys are permitted. Equivalent keys are stored contiguously in sorted traversal order, and since C++11 new duplicates are inserted at the upper bound of their equivalence group (preserving insertion order among equals). **Critical pitfall:** `ms.erase(val)` deletes **ALL** occurrences of `val`; to delete just **one** copy, call `auto it = ms.find(val); if (it != ms.end()) ms.erase(it);`.",
  "scratchVsStl": "A balanced BST with duplicate support is painful to code correctly, especially when deleting one occurrence while keeping the rest. `std::multiset` handles duplicates seamlessly and even acts as a **deletable heap**—giving O(log N) min, max, insert, and arbitrary single-element erase (which `std::priority_queue` cannot do!).",
  "crud": {
    "create": "O(log N) via `insert(key)` or `emplace(args...)`. Always succeeds and returns an **`iterator`** (not a pair, since duplicates are allowed).",
    "read": "O(log N) lookup via `find(key)` (iterator to one occurrence). `count(key)` takes **O(log N + K)** where K is the duplicate count. Use `equal_range(key)` to iterate over every copy of `key`.",
    "update": "Keys are `const`. To update one instance of `oldKey` to `newKey`, erase via iterator (`ms.erase(ms.find(oldKey))`) and `ms.insert(newKey)` in O(log N).",
    "deleteOp": "**Single copy:** `auto it = ms.find(x); if (it != ms.end()) ms.erase(it);` (amortized O(1) erase after O(log N) find). **All copies:** `ms.erase(x)` returns total number erased (O(log N + K))."
  },
  "iterators": "Provides **bidirectional iterators** (`begin`/`end`, `rbegin`/`rend`). Insertion never invalidates iterators; erasure invalidates only iterators to the erased element(s).",
  "traversal": "Supports range-based `for (int x : ms)`, forward/reverse iterators, and duplicate-group iteration via `auto range = ms.equal_range(k); for (auto it = range.first; it != range.second; ++it)`.",
  "code": "#include <iostream>\n#include <set>\nusing namespace std;\n\nint main() {\n    // 1. Declare a sorted multiset (allows duplicates)\n    multiset<int> ms = {20, 10, 20, 30};\n\n    // 2. Create (insert duplicate)\n    ms.insert(20);\n\n    // 3. Read and search\n    cout << \"Size: \" << ms.size() << \", count(20): \" << ms.count(20) << \"\\n\";\n\n    // 4. Update one value (erase by iterator, insert new)\n    auto it = ms.find(10);\n    if (it != ms.end()) {\n        ms.erase(it);\n        ms.insert(15);\n    }\n\n    // 5. Delete ONE copy of 20 (erase(20) would remove ALL 20s)\n    auto one20 = ms.find(20);\n    if (one20 != ms.end()) {\n        ms.erase(one20);\n    }\n\n    // 6. Traverse (sorted ascending)\n    cout << \"Multiset: \";\n    for (int x : ms) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Size: 5, count(20): 3\nMultiset: 15 20 20 30 ",
  "codeGuide": {
    "problem": "Demonstrate duplicate-friendly insert, count, single-copy erase, update, and sorted traversal with `std::multiset`.",
    "approach": [
      "Create `ms` with `{20, 10, 20, 30}` and insert another `20`.",
      "Inspect `size()` and `count(20)` to confirm duplicates are kept.",
      "Replace `10` with `15`, delete just one copy of `20` using `find` + `erase(it)`, and print."
    ],
    "explanation": [
      {
        "line": "multiset<int> ms = {20, 10, 20, 30};",
        "note": "Keeps values sorted like `set`, but allows duplicates."
      },
      {
        "line": "ms.count(20)",
        "note": "Returns how many copies of `20` exist (`3`)."
      },
      {
        "line": "ms.erase(it); ms.insert(15);",
        "note": "Updates `10` to `15` by erasing its iterator and inserting the new value."
      },
      {
        "line": "ms.erase(one20);",
        "note": "Passing an iterator deletes **one** copy of `20`; `ms.erase(20)` would delete **all** copies."
      },
      {
        "line": "for (int x : ms)",
        "note": "Prints all remaining elements in ascending sorted order."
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
        "detail": "Erase one `20` via iterator -> `{15, 20, 20, 30}`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints `15 20 20 30`."
      }
    ],
    "timeComplexity": "`insert`, `find`, and iterator `erase` are **O(log N)**. `count(x)` and value `erase(x)` are **O(log N + k)** where `k` is the number of matches."
  },
  "methods": [
    {
      "name": "insert(k) / emplace(args...)",
      "purpose": "Inserts key (allowing duplicates); returns iterator.",
      "complexity": "O(log N)"
    },
    {
      "name": "erase(it)",
      "purpose": "Deletes ONLY the single element pointed to by `it`.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "erase(k)",
      "purpose": "Deletes ALL elements equal to `k`; returns count deleted.",
      "complexity": "O(log N + K)"
    },
    {
      "name": "find(k)",
      "purpose": "Returns iterator to an occurrence of `k` (or `end()`).",
      "complexity": "O(log N)"
    },
    {
      "name": "count(k)",
      "purpose": "Counts occurrences of `k`.",
      "complexity": "O(log N + K)"
    },
    {
      "name": "lower_bound(k) / upper_bound(k)",
      "purpose": "First `>= k` / first `> k`.",
      "complexity": "O(log N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns iterator range covering all duplicates of `k`.",
      "complexity": "O(log N)"
    },
    {
      "name": "begin() / rbegin()",
      "purpose": "Accesses smallest and largest element (double-ended heap).",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "Insert",
      "time": "O(log N)",
      "note": "Worst-case guaranteed."
    },
    {
      "op": "Erase single (by iterator)",
      "time": "Amortized O(1)",
      "note": "Total O(log N) with preceding `find(k)`."
    },
    {
      "op": "Erase all (by key)",
      "time": "O(log N + K)",
      "note": "K = number of duplicates removed."
    },
    {
      "op": "`count(k)`",
      "time": "O(log N + K)",
      "note": "Linear in duplicate count K; watch out on heavy duplicates!"
    },
    {
      "op": "Min / Max access",
      "time": "O(1)",
      "note": "Acts as a deletable min-AND-max priority queue."
    }
  ],
  "interviewUses": [
    "Sliding Window Median / Maximum when duplicate elements exist.",
    "Double-ended / deletable priority queue (insert, pop min, pop max, erase arbitrary value all in O(log N)).",
    "Skyline Problem sweep line tracking active building heights.",
    "Counting/matching dynamic multiset values with `lower_bound` (e.g., greedily assign tickets to customers)."
  ]
});
