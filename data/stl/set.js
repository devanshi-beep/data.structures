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
  "code": "#include <iostream>\n#include <set>\nusing namespace std;\n\nint main() {\n    // 1. Declare a sorted set of unique values\n    set<int> s = {30, 10, 20, 20}; // duplicate 20 is ignored\n\n    // 2. Create (insert values)\n    s.insert(40);\n    s.insert(10); // already exists, ignored\n\n    // 3. Read and search\n    cout << \"Size: \" << s.size() << \", count(20): \" << s.count(20) << \"\\n\";\n    if (s.find(30) != s.end()) {\n        cout << \"Found 30 in set\\n\";\n    }\n\n    // 4. Update (erase old key, insert new key)\n    s.erase(20);\n    s.insert(25);\n\n    // 5. Delete a value\n    s.erase(10);\n\n    // 6. Traverse (always sorted ascending)\n    cout << \"Set: \";\n    for (int x : s) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Size: 4, count(20): 1\nFound 30 in set\nSet: 25 30 40 ",
  "codeGuide": {
    "problem": "Demonstrate unique, automatically sorted insert, search, erase-and-insert update, delete, and traversal using `std::set`.",
    "approach": [
      "Initialize `s` with `{30, 10, 20, 20}` (duplicates drop automatically) and insert `40` and `10`.",
      "Check `size()`, `count(20)`, and `find(30)`.",
      "Replace `20` with `25`, erase `10`, and print the sorted set."
    ],
    "explanation": [
      {
        "line": "set<int> s = {30, 10, 20, 20};",
        "note": "Stores unique values in sorted order; duplicate `20` is ignored."
      },
      {
        "line": "s.count(20) / s.find(30)",
        "note": "`count` returns `1` or `0`; `find` returns an iterator or `end()`."
      },
      {
        "line": "s.erase(20); s.insert(25);",
        "note": "Set elements are `const` so updating means erasing the old value and inserting the new one."
      },
      {
        "line": "s.erase(10);",
        "note": "Deletes `10` if present."
      },
      {
        "line": "for (int x : s)",
        "note": "Always visits elements in ascending sorted order."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`{10, 20, 30}` -> insert `40`, ignore `10` -> `{10, 20, 30, 40}`."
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
        "detail": "Prints `25 30 40`."
      }
    ],
    "timeComplexity": "`insert`, `find`, `count`, and `erase` are all **O(log N)** because `std::set` uses a balanced binary search tree."
  },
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
