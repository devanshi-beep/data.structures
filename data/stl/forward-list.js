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
  "code": "#include <iostream>\n#include <forward_list>\nusing namespace std;\n\nint main() {\n    // 1. Declare a singly linked list\n    forward_list<int> fl = {20, 30, 40};\n\n    // 2. Create (only front and after-iterator inserts)\n    fl.push_front(10);\n    fl.insert_after(fl.begin(), 15); // after 10\n\n    // 3. Read front and search\n    cout << \"Front: \" << fl.front() << \"\\n\";\n    bool found = false;\n    for (int x : fl) {\n        if (x == 30) found = true;\n    }\n    cout << \"Found 30: \" << (found ? \"yes\" : \"no\") << \"\\n\";\n\n    // 4. Update front element\n    fl.front() = 5;\n\n    // 5. Delete front, after-iterator, and by value\n    fl.pop_front();                  // removes 5\n    fl.erase_after(fl.begin());      // removes 20 (after 15)\n    fl.remove(30);                   // removes 30\n\n    // 6. Traverse with range-for\n    cout << \"Forward list: \";\n    for (int x : fl) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Front: 10\nFound 30: yes\nForward list: 15 40 ",
  "codeGuide": {
    "problem": "Demonstrate basic operations on a singly linked `std::forward_list`, including `insert_after` and `erase_after`.",
    "approach": [
      "Create `fl` with `{20, 30, 40}`, push `10` to the front, and insert `15` after `10`.",
      "Check `front()` and scan with range-for to see if `30` exists.",
      "Update the front node, delete nodes using `pop_front`, `erase_after`, and `remove`, then print."
    ],
    "explanation": [
      {
        "line": "fl.push_front(10); fl.insert_after(fl.begin(), 15);",
        "note": "Singly linked lists only insert at the front or right after a given node."
      },
      {
        "line": "for (int x : fl) if (x == 30) found = true;",
        "note": "Searches linearly since `forward_list` has no random access or `.size()`."
      },
      {
        "line": "fl.front() = 5;",
        "note": "Modifies the value of the first node in place."
      },
      {
        "line": "fl.pop_front(); fl.erase_after(fl.begin());",
        "note": "Removes the first node (`5`), then the node right after the new head (`15`)."
      },
      {
        "line": "fl.remove(30);",
        "note": "Removes all nodes whose value equals `30`."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`[20, 30, 40]` -> `[10, 15, 20, 30, 40]`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`front=10`, `30` is found."
      },
      {
        "step": "3. Update",
        "detail": "`fl.front() = 5` -> `[5, 15, 20, 30, 40]`."
      },
      {
        "step": "4. Delete & Print",
        "detail": "Remove `5`, then `20`, then `30` -> output is `15 40`."
      }
    ],
    "timeComplexity": "`push_front`, `pop_front`, `insert_after`, and `erase_after` are **O(1)**. Linear search and `remove(val)` take **O(N)**."
  },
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
