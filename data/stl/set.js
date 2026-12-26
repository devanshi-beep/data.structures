window.DSA_REGISTER_STL({
  "id": "stl-set",
  "title": "std::set",
  "header": "<set>",
  "underlying": "Self-Balancing Binary Search Tree (Red-Black Tree)",
  "shortDesc": "An ordered associative container storing unique keys sorted automatically with guaranteed O(log N) operations.",
  "overview": "`std::set<Key, Compare = std::less<Key>>` stores **unique** keys in strict sorted order (default ascending; pass `std::greater<Key>` for descending). Nearly every standard library implements it as a **Red-Black Tree**, guaranteeing worst-case O(log N) height regardless of input order (unlike hash tables which can degrade to O(N) on collisions). Keys are stored as `const` inside tree nodes so ordering invariants can never be accidentally broken. Initialization patterns include empty, initializer list (`std::set<int> s = {3, 1, 2, 2};` deduplicates to `{1, 2, 3}`), and iterator range.",
  "scratchVsStl": "Implementing a Red-Black Tree or AVL Tree from scratch requires hundreds of lines of delicate rotation, color-flip, and deletion fixup code. `std::set` provides a battle-tested balanced BST with worst-case O(log N) insert, erase, lookup, predecessor/successor navigation (`lower_bound`, `upper_bound`), and zero iterator invalidation on unrelated edits.",
  "crud": {
    "create": "O(log N) via `insert(key)` or `emplace(args...)`. Returns `std::pair<iterator, bool>` where `.second` is `true` if inserted and `false` if duplicate existed. Pass a hint iterator `insert(hint, key)` for amortized O(1) when inserting in sorted order.",
    "read": "O(log N) lookup via `find(key)` (returns iterator or `end()`), `count(key)` (returns `0` or `1`). Ordered range queries via **member** `lower_bound(k)` (first `>= k`), `upper_bound(k)` (first `> k`), and `equal_range(k)`. Note: always call `s.lower_bound(k)` instead of `std::lower_bound(s.begin(), s.end(), k)` (which is O(N) on non-random-access iterators!).",
    "update": "Keys are **immutable** (`const Key`). To change a key, `erase(oldKey)` and `insert(newKey)` in O(log N).",
    "deleteOp": "O(log N) by key (`erase(key)` returns count removed: `0` or `1`), amortized O(1) by iterator (`it = s.erase(it)`), or range `erase(first, last)`. Clear all in O(N) with `clear()`."
  },
  "iterators": "Provides **bidirectional iterators** (`begin`/`end`, `rbegin`/`rend`). Iterating yields keys in sorted order (in-order BST traversal). **Invalidation rule:** inserting never invalidates any iterators; erasing invalidates **only** the iterator to the erased node.",
  "traversal": "Supports range-based `for (int x : s)` (sorted ascending), forward iterator loops, and reverse loops `for (auto rit = s.rbegin(); rit != s.rend(); ++rit)` (sorted descending).",
  "code": "#include <iostream>\n#include <set>\n#include <functional>\n\nvoid printSet(const std::set<int>& s, const char* label) {\n    std::cout << label << \" (size=\" << s.size() << \"): {\";\n    bool first = true;\n    for (int x : s) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << x;\n    }\n    std::cout << \"}\\n\";\n}\n\nint main() {\n    // Declaration and initialization (auto-sorted, auto-deduplicated)\n    std::set<int> s = {40, 10, 30, 20, 30};\n    printSet(s, \"Init\");\n\n    // CREATE (returns pair<iterator, bool>)\n    std::pair<std::set<int>::iterator, bool> r1 = s.insert(25);\n    std::pair<std::set<int>::iterator, bool> r2 = s.insert(20);\n    std::cout << \"insert(25) ok=\" << (r1.second ? \"true\" : \"false\")\n              << \", insert(20) ok=\" << (r2.second ? \"true\" : \"false\") << \"\\n\";\n    s.emplace(5);\n    printSet(s, \"After create\");\n\n    // READ & SEARCH\n    auto it = s.find(25);\n    if (it != s.end()) {\n        std::cout << \"find(25)=\" << *it << \", count(25)=\" << s.count(25) << \"\\n\";\n    }\n    std::cout << \"min=\" << *s.begin() << \", max=\" << *s.rbegin() << \"\\n\";\n\n    // Ordered queries: member lower_bound & upper_bound (O(log N))\n    auto lb = s.lower_bound(25); // first >= 25\n    auto ub = s.upper_bound(25); // first > 25\n    std::cout << \"lower_bound(25)=\" << *lb << \", upper_bound(25)=\" << *ub << \"\\n\";\n\n    // UPDATE (erase old + insert new, since keys are const)\n    s.erase(25);\n    s.insert(27);\n    printSet(s, \"After update (25->27)\");\n\n    // DELETE: by key, by iterator, safe erase while iterating\n    std::size_t removed = s.erase(10);\n    std::cout << \"erase(10) removed \" << removed << \"\\n\";\n    for (auto cur = s.begin(); cur != s.end(); ) {\n        if (*cur >= 30) {\n            cur = s.erase(cur);\n        } else {\n            ++cur;\n        }\n    }\n    printSet(s, \"After erase >= 30\");\n\n    // Descending set comparator\n    std::set<int, std::greater<int>> desc = {1, 5, 3, 2};\n    std::cout << \"Descending set: \";\n    for (int x : desc) std::cout << x << \" \";\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Init (size=4): {10, 20, 30, 40}\ninsert(25) ok=true, insert(20) ok=false\nAfter create (size=6): {5, 10, 20, 25, 30, 40}\nfind(25)=25, count(25)=1\nmin=5, max=40\nlower_bound(25)=25, upper_bound(25)=30\nAfter update (25->27) (size=6): {5, 10, 20, 27, 30, 40}\nerase(10) removed 1\nAfter erase >= 30 (size=3): {5, 20, 27}\nDescending set: 5 3 2 1",
  "methods": [
    {
      "name": "insert(k) / emplace(args...)",
      "purpose": "Inserts unique key; returns `{iterator, inserted}`.",
      "complexity": "O(log N)"
    },
    {
      "name": "erase(k) / erase(it)",
      "purpose": "Deletes by key or iterator.",
      "complexity": "O(log N) / Amortized O(1)"
    },
    {
      "name": "find(k)",
      "purpose": "Finds key `k` or returns `end()`.",
      "complexity": "O(log N)"
    },
    {
      "name": "count(k)",
      "purpose": "Returns `1` if present, else `0`.",
      "complexity": "O(log N)"
    },
    {
      "name": "lower_bound(k)",
      "purpose": "First element `>= k` (member version is O(log N)).",
      "complexity": "O(log N)"
    },
    {
      "name": "upper_bound(k)",
      "purpose": "First element `> k` (member version is O(log N)).",
      "complexity": "O(log N)"
    },
    {
      "name": "equal_range(k)",
      "purpose": "Returns `{lower_bound(k), upper_bound(k)}`.",
      "complexity": "O(log N)"
    },
    {
      "name": "begin() / rbegin()",
      "purpose": "Smallest (`begin`) and largest (`rbegin`) elements.",
      "complexity": "O(1)"
    },
    {
      "name": "size() / empty() / clear()",
      "purpose": "Tracks size or removes all nodes.",
      "complexity": "O(1) / O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert / Erase by key",
      "time": "O(log N)",
      "note": "Worst-case guaranteed by Red-Black balancing."
    },
    {
      "op": "Find / Count / Bounds",
      "time": "O(log N)",
      "note": "Use member `lower_bound`/`upper_bound`, not `std::` version."
    },
    {
      "op": "Min / Max access",
      "time": "O(1)",
      "note": "`*s.begin()` and `*s.rbegin()`."
    },
    {
      "op": "Sorted traversal",
      "time": "O(N)",
      "note": "In-order traversal of BST."
    },
    {
      "op": "Space per node",
      "time": "O(1) overhead",
      "note": "3 pointers + color bit per node."
    }
  ],
  "interviewUses": [
    "Maintaining dynamic sorted unique elements with predecessor/successor queries (`lower_bound`).",
    "Calendar/interval booking and sweep-line event processing.",
    "Removing duplicates while preserving sorted order without hash collision risk.",
    "Finding closest value or next available slot in O(log N) (e.g., seat/parking allocation)."
  ]
});
