window.DSA_REGISTER_STL({
  "id": "stl-list",
  "title": "std::list",
  "header": "<list>",
  "underlying": "Doubly Linked List",
  "shortDesc": "A doubly linked list offering O(1) insertion, erasure, and splicing anywhere once you hold an iterator, with full pointer stability.",
  "overview": "Declared as `std::list<T> lst;`, it stores every element in a separate heap-allocated node holding `prev`, `next`, and `value` (two extra pointers per node). Because nodes are non-contiguous, `std::list` has **no** `operator[]` or `at()`, and poor cache locality compared to `std::vector`. However, inserting, erasing, or moving nodes (`splice`) never copies values and never invalidates iterators to other nodes. Initialization patterns include empty, initializer list (`{1, 2, 3}`), filled (`std::list<int> lst(5, 9)`), and iterator range.",
  "scratchVsStl": "Implementing a doubly linked list from scratch involves tricky edge cases for empty lists, single-node lists, head/tail updates, and sentinel nodes. `std::list` provides a battle-tested circular doubly linked list with sentinel header, O(1) `size()` (guaranteed since C++11), and unique O(1) node-moving primitives like `splice()`, `merge()`, `reverse()`, and `unique()`.",
  "crud": {
    "create": "O(1) at both ends via `push_front`, `emplace_front`, `push_back`, `emplace_back`. O(1) at any known iterator `it` via `insert(it, val)` or `emplace(it, args...)`. Transfer nodes from another list in O(1) with `splice(pos, other, it)`.",
    "read": "O(1) access to ends via `front()` and `back()`. No random access (`[]`/`at`); accessing the k-th element requires O(N) stepping (`std::advance(it, k)` or `std::next(it, k)`). Search in O(N) with `std::find`.",
    "update": "O(1) in-place update through an existing iterator (`*it = newVal`), `front() = val`, `back() = val`. Reorder in place via member functions `sort()`, `reverse()`, `merge(other)` (member `sort()` is mandatory because `std::sort` requires random-access iterators).",
    "deleteOp": "O(1) at ends via `pop_front()`, `pop_back()`. O(1) at known iterator via `it = lst.erase(it)` (returns next valid iterator). O(N) value-based removal via member `lst.remove(val)` and `lst.remove_if(pred)`, plus `unique()` for consecutive duplicates."
  },
  "iterators": "Provides **bidirectional iterators** (`begin`/`end`, `rbegin`/`rend`). Supports `++it` and `--it`, but **not** `it + k` or `it1 < it2`. **Invalidation rule:** one of the strongest guarantees in STL—inserting or splicing never invalidates any iterator, and erasing invalidates **only** the iterator pointing to the erased element.",
  "traversal": "Supports range-based `for (int x : lst)`, forward bidirectional iterator loops `for (auto it = lst.begin(); it != lst.end(); ++it)`, and reverse loops `for (auto rit = lst.rbegin(); rit != lst.rend(); ++rit)`. No index-based `lst[i]` traversal.",
  "code": "#include <iostream>\n#include <list>\n#include <algorithm>\n\nvoid printList(const std::list<int>& lst, const char* label) {\n    std::cout << label << \" (size=\" << lst.size() << \"): [\";\n    bool first = true;\n    for (int x : lst) {\n        if (!first) std::cout << \", \";\n        first = false;\n        std::cout << x;\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // Declaration and initialization\n    std::list<int> lst = {20, 30, 40};\n\n    // CREATE\n    lst.push_front(10);\n    lst.push_back(50);\n    auto it = std::next(lst.begin(), 2); // points to 30\n    lst.insert(it, 25); // inserts 25 BEFORE 30; `it` still points to 30!\n    printList(lst, \"After create\");\n\n    // READ & SEARCH\n    std::cout << \"front=\" << lst.front() << \", back=\" << lst.back()\n              << \", stable *it=\" << *it << \"\\n\";\n    auto found = std::find(lst.begin(), lst.end(), 40);\n    if (found != lst.end()) {\n        std::cout << \"Found \" << *found << \"\\n\";\n    }\n\n    // UPDATE via iterator\n    *it = 35;\n    printList(lst, \"After update\");\n\n    // DELETE: pop_front, pop_back, erase, remove, remove_if\n    lst.pop_front();\n    lst.pop_back();\n    lst.erase(it); // removes 35 in O(1)\n    lst.push_back(25);\n    lst.remove(25); // removes all 25s\n    printList(lst, \"After delete\");\n\n    // Unique list operations: splice (O(1) node transfer), sort, unique, reverse\n    std::list<int> a = {40, 10, 30, 30, 20};\n    std::list<int> b = {15, 25};\n    a.sort(); // must use member sort(), NOT std::sort\n    a.unique();\n    a.merge(b); // merges sorted b into sorted a; b becomes empty\n    printList(a, \"Merged & unique\");\n    std::cout << \"b.empty() after merge: \" << (b.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    std::list<int> c = {100, 200};\n    auto cIt = c.begin();\n    a.splice(std::next(a.begin(), 1), c, cIt); // move 100 from c into a in O(1)\n    printList(a, \"After splice\");\n    printList(c, \"c after splice\");\n\n    // Safe erase while iterating\n    for (auto cur = a.begin(); cur != a.end(); ) {\n        if (*cur >= 100) {\n            cur = a.erase(cur);\n        } else {\n            ++cur;\n        }\n    }\n    a.reverse();\n    printList(a, \"Filtered & reversed\");\n\n    return 0;\n}\n",
  "output": "After create (size=6): [10, 20, 25, 30, 40, 50]\nfront=10, back=50, stable *it=30\nFound 40\nAfter update (size=6): [10, 20, 25, 35, 40, 50]\nAfter delete (size=2): [20, 40]\nMerged & unique (size=6): [10, 15, 20, 25, 30, 40]\nb.empty() after merge: true\nAfter splice (size=7): [10, 100, 15, 20, 25, 30, 40]\nc after splice (size=1): [200]\nFiltered & reversed (size=6): [40, 30, 25, 20, 15, 10]",
  "methods": [
    {
      "name": "push_front(x) / push_back(x)",
      "purpose": "Inserts element at the front or back.",
      "complexity": "O(1)"
    },
    {
      "name": "pop_front() / pop_back()",
      "purpose": "Removes the first or last element.",
      "complexity": "O(1)"
    },
    {
      "name": "insert(it, x)",
      "purpose": "Inserts element before iterator `it` without invalidating iterators.",
      "complexity": "O(1)"
    },
    {
      "name": "erase(it)",
      "purpose": "Removes node at `it` and returns iterator to next node.",
      "complexity": "O(1)"
    },
    {
      "name": "splice(pos, other, it)",
      "purpose": "Moves node(s) from `other` into `*this` by relinking pointers only.",
      "complexity": "O(1) single/all"
    },
    {
      "name": "remove(val) / remove_if(pred)",
      "purpose": "Removes all matching elements in a single pass.",
      "complexity": "O(N)"
    },
    {
      "name": "unique()",
      "purpose": "Removes consecutive duplicate elements.",
      "complexity": "O(N)"
    },
    {
      "name": "sort()",
      "purpose": "Stable merge sort via pointer relinking (member required).",
      "complexity": "O(N log N)"
    },
    {
      "name": "merge(other)",
      "purpose": "Merges two sorted lists into one sorted list, emptying `other`.",
      "complexity": "O(N + M)"
    },
    {
      "name": "reverse()",
      "purpose": "Reverses node order by swapping `prev`/`next` pointers.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Insert/Delete at ends",
      "time": "O(1)",
      "note": "Relinks head/tail pointers."
    },
    {
      "op": "Insert/Delete at iterator",
      "time": "O(1)",
      "note": "Assuming iterator is already positioned."
    },
    {
      "op": "Random access (k-th element)",
      "time": "O(N)",
      "note": "No `[]` or `at()`; must walk pointers."
    },
    {
      "op": "Search by value",
      "time": "O(N)",
      "note": "Slower than `std::vector` in practice due to cache misses."
    },
    {
      "op": "`splice` (single node / whole list)",
      "time": "O(1)",
      "note": "Zero copies or allocations."
    },
    {
      "op": "Member `sort()`",
      "time": "O(N log N)",
      "note": "Preserves iterator validity and stability."
    }
  ],
  "interviewUses": [
    "LRU Cache implementation paired with `std::unordered_map<Key, std::list<Node>::iterator>` using O(1) `splice`.",
    "Browser history / text editor cursor designs with frequent O(1) mid-sequence inserts and deletes.",
    "All O(1) Data Structure (`AllOne`) maintaining frequency buckets as a doubly linked list.",
    "Any problem requiring iterator/pointer stability across frequent insertions and removals."
  ]
});
