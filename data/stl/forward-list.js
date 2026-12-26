window.DSA_REGISTER_STL({
  "id": "stl-forward-list",
  "title": "std::forward_list",
  "header": "<forward_list>",
  "underlying": "Singly Linked List",
  "shortDesc": "A minimal-memory singly linked list with zero size-counter overhead and forward-only iteration.",
  "overview": "Introduced in C++11, `std::forward_list<T>` is a thin wrapper over a singly linked list designed for **zero wasted overhead** compared to hand-written C lists. Each node stores only `value` and one `next` pointer (saving 1 pointer per node vs `std::list`), and the container deliberately omits `size()`, `back()`, and `push_back()` to stay as compact as a single head pointer. Because nodes cannot step backward, mutations operate relative to a *predecessor* iterator via `insert_after()`, `erase_after()`, `splice_after()`, and the sentinel iterator `before_begin()`.",
  "scratchVsStl": "Even experienced C++ developers hit memory leaks or dangling pointer bugs when writing singly linked list reversal, deletion, or merge from scratch. `std::forward_list` gives you the exact same memory footprint (one pointer per node, one head pointer in the object) plus exception safety, `sort()`, `merge()`, `reverse()`, `remove()`, and `splice_after()`.",
  "crud": {
    "create": "O(1) prepend with `push_front(x)` or `emplace_front(args...)`. O(1) insert *after* an iterator with `insert_after(prev, x)` (use `before_begin()` to insert at the head). No `push_back()` exists.",
    "read": "O(1) front element via `front()`. No `back()`, no `size()` (compute with `std::distance(fl.begin(), fl.end())` in O(N)), and no random access. Search in O(N) using `std::find`.",
    "update": "O(1) overwrite through iterator (`*it = val`) or `front() = val`. Reorder via member `sort()`, `reverse()`, `merge(other)`.",
    "deleteOp": "O(1) remove head via `pop_front()`. O(1) remove *after* an iterator via `erase_after(prev)`. O(N) value removal via `remove(val)`, `remove_if(pred)`, and `unique()`."
  },
  "iterators": "Provides **forward iterators** only (`before_begin()`, `cbefore_begin()`, `begin()`, `end()`). Supports only `++it` (no `--it`, no `rbegin()`/`rend()`, no `it + k`). **Invalidation rule:** insertion/splicing never invalidates any iterators; erasing invalidates only the iterator pointing to the erased node (`before_begin()` is never invalidated).",
  "traversal": "Supports range-based `for (int x : fl)` and forward iterator loops `for (auto it = fl.begin(); it != fl.end(); ++it)`. Track a trailing `prev = fl.before_begin()` iterator whenever you need conditional insert/erase during traversal.",
  "code": "#include <iostream>\n#include <forward_list>\n#include <algorithm>\n#include <iterator>\n\nvoid printFL(const std::forward_list<int>& fl, const char* label) {\n    std::cout << label << \": [\";\n    bool first = true;\n    for (int x : fl) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << x;\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // Declaration and initialization\n    std::forward_list<int> fl = {20, 30, 40};\n\n    // CREATE: push_front and insert_after\n    fl.push_front(10);\n    fl.emplace_front(5);\n    auto prev = fl.before_begin();\n    std::advance(prev, 2); // points to 10\n    fl.insert_after(prev, 15); // inserts 15 right after 10\n    printFL(fl, \"After create\");\n\n    // READ & SEARCH (no size() or back())\n    std::cout << \"front=\" << fl.front()\n              << \", empty=\" << (fl.empty() ? \"true\" : \"false\")\n              << \", length=\" << std::distance(fl.begin(), fl.end()) << \"\\n\";\n\n    auto found = std::find(fl.begin(), fl.end(), 30);\n    if (found != fl.end()) {\n        std::cout << \"Found \" << *found << \"\\n\";\n        // UPDATE via iterator\n        *found = 35;\n    }\n    printFL(fl, \"After update\");\n\n    // DELETE: pop_front, erase_after, safe conditional erase\n    fl.pop_front(); // removes 5\n    fl.erase_after(prev); // removes 15 (the node after 10)\n    printFL(fl, \"After pop_front & erase_after\");\n\n    // Erase all elements >= 35 using trailing prev iterator\n    prev = fl.before_begin();\n    for (auto cur = fl.begin(); cur != fl.end(); ) {\n        if (*cur >= 35) {\n            cur = fl.erase_after(prev); // prev stays unchanged\n        } else {\n            prev = cur;\n            ++cur;\n        }\n    }\n    printFL(fl, \"After erasing >= 35\");\n\n    // remove, sort, unique, reverse, merge\n    std::forward_list<int> a = {4, 2, 4, 1};\n    std::forward_list<int> b = {3, 5};\n    a.sort();\n    a.unique();\n    a.merge(b);\n    printFL(a, \"Merged & unique\");\n    std::cout << \"b.empty(): \" << (b.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    a.remove(4);\n    a.reverse();\n    printFL(a, \"Removed 4 & reversed\");\n\n    // splice_after (O(1) node transfer)\n    std::forward_list<int> c = {99, 100};\n    a.splice_after(a.before_begin(), c, c.before_begin()); // moves 99 to front\n    printFL(a, \"After splice_after\");\n    printFL(c, \"c after splice_after\");\n\n    return 0;\n}\n",
  "output": "After create: [5, 10, 15, 20, 30, 40]\nfront=5, empty=false, length=6\nFound 30\nAfter update: [5, 10, 15, 20, 35, 40]\nAfter pop_front & erase_after: [10, 20, 35, 40]\nAfter erasing >= 35: [10, 20]\nMerged & unique: [1, 2, 3, 4, 5]\nb.empty(): true\nRemoved 4 & reversed: [5, 3, 2, 1]\nAfter splice_after: [99, 5, 3, 2, 1]\nc after splice_after: [100]",
  "methods": [
    {
      "name": "before_begin()",
      "purpose": "Returns non-dereferenceable sentinel iterator right before the first node.",
      "complexity": "O(1)"
    },
    {
      "name": "push_front(x) / emplace_front(args...)",
      "purpose": "Inserts a new element at the head.",
      "complexity": "O(1)"
    },
    {
      "name": "pop_front()",
      "purpose": "Deletes the head element.",
      "complexity": "O(1)"
    },
    {
      "name": "insert_after(prev, x)",
      "purpose": "Inserts element right after `prev`.",
      "complexity": "O(1)"
    },
    {
      "name": "erase_after(prev)",
      "purpose": "Deletes node right after `prev`, returning next valid iterator.",
      "complexity": "O(1)"
    },
    {
      "name": "splice_after(pos, other, prev)",
      "purpose": "Relinks node after `prev` from `other` to right after `pos`.",
      "complexity": "O(1)"
    },
    {
      "name": "remove(val) / remove_if(pred)",
      "purpose": "Removes all matching elements.",
      "complexity": "O(N)"
    },
    {
      "name": "sort() / unique() / merge(other)",
      "purpose": "In-place merge sort, consecutive dedup, and sorted merge.",
      "complexity": "O(N log N) / O(N)"
    },
    {
      "name": "reverse()",
      "purpose": "Reverses links in place without allocating memory.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert/Delete at front",
      "time": "O(1)",
      "note": "Directly updates head pointer."
    },
    {
      "op": "Insert/Delete after iterator",
      "time": "O(1)",
      "note": "Single pointer update; no backward link to maintain."
    },
    {
      "op": "Compute length (`std::distance`)",
      "time": "O(N)",
      "note": "Deliberately has no cached `size()` member."
    },
    {
      "op": "Random access / Search",
      "time": "O(N)",
      "note": "Forward-only traversal."
    },
    {
      "op": "Space overhead per node",
      "time": "1 pointer",
      "note": "Half the pointer overhead of `std::list`."
    }
  ],
  "interviewUses": [
    "Memory-constrained linked collections where only forward traversal is required (e.g., hash table separate chaining buckets).",
    "Demonstrating mastery of `before_begin()` sentinel pattern and single-pass predecessor-tracked deletion.",
    "Small O(1) prepend lists and lightweight adjacency structures."
  ]
});
