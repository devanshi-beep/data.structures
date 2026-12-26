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
  "code": "#include <iostream>\n#include <set>\n#include <vector>\n\nvoid printMS(const std::multiset<int>& ms, const char* label) {\n    std::cout << label << \" (size=\" << ms.size() << \"): {\";\n    bool first = true;\n    for (int x : ms) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << x;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (keeps duplicates, sorted)\n    std::multiset<int> ms = {30, 10, 20, 20, 40, 20};\n    printMS(ms, \"Init\");\n\n    // CREATE (returns iterator directly)\n    auto inserted = ms.insert(20);\n    ms.emplace(10);\n    std::cout << \"Inserted \" << *inserted << \", count(20)=\" << ms.count(20) << \"\\n\";\n    printMS(ms, \"After create\");\n\n    // READ: min, max, equal_range\n    std::cout << \"min=\" << *ms.begin() << \", max=\" << *ms.rbegin() << \"\\n\";\n    auto range = ms.equal_range(20);\n    std::cout << \"All 20s: \";\n    for (auto it = range.first; it != range.second; ++it) {\n        std::cout << *it << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // DELETE ONE occurrence (CRITICAL idiom)\n    auto one = ms.find(20);\n    if (one != ms.end()) {\n        ms.erase(one);\n    }\n    std::cout << \"After erasing ONE 20, count(20)=\" << ms.count(20) << \"\\n\";\n    printMS(ms, \"After single erase\");\n\n    // UPDATE one copy: 10 -> 15\n    auto ten = ms.find(10);\n    if (ten != ms.end()) {\n        ms.erase(ten);\n        ms.insert(15);\n    }\n    printMS(ms, \"After update (one 10->15)\");\n\n    // DELETE ALL occurrences of a value\n    std::size_t removed = ms.erase(20);\n    std::cout << \"erase(20) removed ALL \" << removed << \" copies\\n\";\n    printMS(ms, \"After erase(20)\");\n\n    // Classic interview demo: Sliding Window Maximum using multiset (k = 3)\n    std::vector<int> arr = {1, 3, -1, -3, 5, 3, 6, 7};\n    int k = 3;\n    std::multiset<int> win;\n    std::cout << \"Sliding window max (k=3): \";\n    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {\n        win.insert(arr[i]);\n        if (i >= k) {\n            win.erase(win.find(arr[i - k])); // remove leaving element\n        }\n        if (i >= k - 1) {\n            std::cout << *win.rbegin() << \" \";\n        }\n    }\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (size=6): {10, 20, 20, 20, 30, 40}\nInserted 20, count(20)=4\nAfter create (size=8): {10, 10, 20, 20, 20, 20, 30, 40}\nmin=10, max=40\nAll 20s: 20 20 20 20 \nAfter erasing ONE 20, count(20)=3\nAfter single erase (size=7): {10, 10, 20, 20, 20, 30, 40}\nAfter update (one 10->15) (size=7): {10, 15, 20, 20, 20, 30, 40}\nerase(20) removed ALL 3 copies\nAfter erase(20) (size=4): {10, 15, 30, 40}\nSliding window max (k=3): 3 3 5 5 6 7",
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
