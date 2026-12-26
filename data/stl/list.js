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
  "code": "#include <iostream>\n#include <list>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a doubly linked list\n    list<int> lst = {20, 30};\n\n    // 2. Create (insert front, back, middle)\n    lst.push_front(10);\n    lst.push_back(40);\n    auto it = find(lst.begin(), lst.end(), 30);\n    if (it != lst.end()) lst.insert(it, 25); // before 30\n\n    // 3. Read front/back and search\n    cout << \"Front: \" << lst.front() << \", Back: \" << lst.back() << \"\\n\";\n    cout << \"Found 30: \" << (it != lst.end() ? \"yes\" : \"no\") << \"\\n\";\n\n    // 4. Update value via iterator\n    if (it != lst.end()) *it = 35;\n\n    // 5. Delete from front and by value\n    lst.pop_front();\n    lst.remove(25);\n\n    // 6. Traverse with range-for\n    cout << \"List: \";\n    for (int x : lst) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
  "output": "Front: 10, Back: 40\nFound 30: yes\nList: 20 35 40 ",
  "codeGuide": {
    "problem": "Demonstrate front, back, and middle insert, search, update, delete, and traversal on a doubly linked `std::list`.",
    "approach": [
      "Initialize `lst` with `{20, 30}` and push `10` to the front and `40` to the back.",
      "Find `30` with an iterator, insert `25` right before it, then update `30` to `35`.",
      "Remove the front element and all occurrences of `25`, then print the list."
    ],
    "explanation": [
      {
        "line": "lst.push_front(10); lst.push_back(40);",
        "note": "Adds nodes to both ends of the doubly linked list in O(1)."
      },
      {
        "line": "auto it = find(lst.begin(), lst.end(), 30);",
        "note": "Searches sequentially because linked lists have no `[]` indexing."
      },
      {
        "line": "lst.insert(it, 25);",
        "note": "Inserts `25` right before iterator `it` without shifting elements."
      },
      {
        "line": "*it = 35;",
        "note": "Updates the node value pointed to by `it` (`it` remains valid after `insert`)."
      },
      {
        "line": "lst.pop_front(); lst.remove(25);",
        "note": "Deletes the head node (`10`) and removes every node equal to `25`."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`[20, 30]` -> `[10, 20, 25, 30, 40]`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`front=10`, `back=40`, `30` found."
      },
      {
        "step": "3. Update",
        "detail": "`*it = 35` -> `[10, 20, 25, 35, 40]`."
      },
      {
        "step": "4. Delete & Print",
        "detail": "After `pop_front()` and `remove(25)`, output is `20 35 40`."
      }
    ],
    "timeComplexity": "Insert/delete at front, back, or known iterator is **O(1)**. Searching (`find`) and `remove(val)` take **O(N)**."
  },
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
