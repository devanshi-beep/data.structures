window.DSA_REGISTER_STL({
  "id": "stl-deque",
  "title": "std::deque",
  "header": "<deque>",
  "underlying": "Segmented Dynamic Array (Map of Fixed Blocks)",
  "shortDesc": "A double-ended queue supporting O(1) push/pop at BOTH ends plus O(1) random access via a map of fixed-size chunks.",
  "overview": "`std::deque<T>` (double-ended queue) stores elements across multiple fixed-size contiguous memory chunks indexed by a central pointer array (the **map**). Unlike `std::vector`, growing at the front or back simply allocates a new chunk and appends its pointer to the map—existing elements are **never moved** when growing at either end. This gives amortized O(1) `push_front`/`push_back`, O(1) `pop_front`/`pop_back`, and O(1) random access (two pointer dereferences instead of one). Initialization matches `std::vector`: empty, sized, filled, initializer list, or iterator range.",
  "scratchVsStl": "Writing a dynamically resizing circular buffer or chunked block array from scratch with random-access iterators is complex and bug-prone. `std::deque` gives you a ready-made double-ended random-access container and serves as the default underlying container for both `std::stack` and `std::queue`.",
  "crud": {
    "create": "Amortized O(1) at both ends with `push_front`, `emplace_front`, `push_back`, `emplace_back`. O(N) in the middle via `insert(it, val)` (shifts whichever side is shorter).",
    "read": "O(1) access via `d[i]`, `d.at(i)`, `d.front()`, `d.back()`. Note: **no `data()`** method because storage is not one single contiguous buffer. Search with `std::find` (O(N)) or `std::lower_bound` (O(log N) if sorted).",
    "update": "O(1) overwrite via `d[i] = val`, `d.at(i) = val`, `d.front() = val`, `d.back() = val`. Resize via `resize(n, val)` or replace all with `assign(...)`.",
    "deleteOp": "O(1) at both ends with `pop_front()` and `pop_back()`. O(N) in the middle via `erase(it)` or erase-remove idiom. Remove all elements with `clear()`."
  },
  "iterators": "Provides **random-access iterators** (`begin`/`end`, `rbegin`/`rend`), compatible with `std::sort`. **Invalidation rules:** `push_front`/`push_back` invalidates **all iterators**, but **keeps references and pointers to existing elements valid**! Middle `insert`/`erase` invalidates all iterators, pointers, and references.",
  "traversal": "Supports index loop `for (std::size_t i = 0; i < d.size(); ++i)`, range-based `for (int x : d)`, forward random-access iterators, and reverse iterators (`rbegin`/`rend`).",
  "code": "#include <iostream>\n#include <deque>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a double-ended queue\n    deque<int> dq = {20, 30};\n\n    // 2. Create (insert at both ends)\n    dq.push_front(10);\n    dq.push_back(40);\n\n    // 3. Read and search\n    cout << \"Front: \" << dq.front() << \", Back: \" << dq.back()\n         << \", dq[1]: \" << dq[1] << \"\\n\";\n    auto it = find(dq.begin(), dq.end(), 30);\n    if (it != dq.end()) {\n        cout << \"Found 30 at index: \" << (it - dq.begin()) << \"\\n\";\n    }\n\n    // 4. Update element by index\n    dq[1] = 25;\n\n    // 5. Delete from both ends\n    dq.pop_front(); // removes 10\n    dq.pop_back();  // removes 40\n\n    // 6. Traverse with range-for\n    cout << \"Deque: \";\n    for (int x : dq) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Front: 10, Back: 40, dq[1]: 20\nFound 30 at index: 2\nDeque: 25 30 ",
  "codeGuide": {
    "problem": "Demonstrate inserting and removing from both ends, indexing, searching, updating, and traversing a `std::deque`.",
    "approach": [
      "Initialize `dq` with `{20, 30}`, then add `10` at the front and `40` at the back.",
      "Read `front()`, `back()`, and `dq[1]`, and search for `30` with `find`.",
      "Update `dq[1]` to `25`, pop from both ends, and print using range-for."
    ],
    "explanation": [
      {
        "line": "dq.push_front(10); dq.push_back(40);",
        "note": "Adds elements at either end in O(1) time."
      },
      {
        "line": "dq[1]",
        "note": "Unlike `list`, `deque` supports fast random-access indexing."
      },
      {
        "line": "auto it = find(dq.begin(), dq.end(), 30);",
        "note": "Searches linearly and gives the index via `it - dq.begin()`."
      },
      {
        "line": "dq[1] = 25;",
        "note": "Updates the element at index `1` directly."
      },
      {
        "line": "dq.pop_front(); dq.pop_back();",
        "note": "Removes elements from both the front and the back in O(1) time."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`[20, 30]` -> `[10, 20, 30, 40]`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`front=10`, `back=40`, `dq[1]=20`, `30` found at index `2`."
      },
      {
        "step": "3. Update",
        "detail": "`dq[1] = 25` -> `[10, 25, 30, 40]`."
      },
      {
        "step": "4. Delete & Print",
        "detail": "After popping both ends, output is `25 30`."
      }
    ],
    "timeComplexity": "Access, update, and push/pop at both ends are **O(1)**. Linear search and middle insert/erase take **O(N)**."
  },
  "methods": [
    {
      "name": "push_front(x) / push_back(x)",
      "purpose": "Adds element at front or back without shifting existing chunks.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "pop_front() / pop_back()",
      "purpose": "Removes element from front or back.",
      "complexity": "O(1)"
    },
    {
      "name": "operator[](i) / at(i)",
      "purpose": "Random access across chunk map.",
      "complexity": "O(1)"
    },
    {
      "name": "front() / back()",
      "purpose": "Accesses first or last element.",
      "complexity": "O(1)"
    },
    {
      "name": "insert(pos, x)",
      "purpose": "Inserts at arbitrary position, shifting nearer end.",
      "complexity": "O(N)"
    },
    {
      "name": "erase(pos)",
      "purpose": "Deletes element at position, shifting nearer end.",
      "complexity": "O(N)"
    },
    {
      "name": "resize(n, val) / clear()",
      "purpose": "Resizes deque or removes all elements.",
      "complexity": "O(N)"
    },
    {
      "name": "shrink_to_fit()",
      "purpose": "Requests freeing unused chunk/map memory.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Random access (`[]`, `at`)",
      "time": "O(1)",
      "note": "Slightly slower than `std::vector` (chunk pointer lookup)."
    },
    {
      "op": "Insert/Delete at front OR back",
      "time": "Amortized O(1)",
      "note": "Key advantage over `std::vector`'s O(N) front ops."
    },
    {
      "op": "Insert/Delete in middle",
      "time": "O(N)",
      "note": "Shifts elements to the closer end."
    },
    {
      "op": "Search (unsorted / sorted)",
      "time": "O(N) / O(log N)",
      "note": "Supports full STL search & sort algorithms."
    }
  ],
  "interviewUses": [
    "Sliding Window Maximum / Minimum using a monotonic deque in O(N).",
    "0-1 BFS shortest path (push weight-0 edges to front, weight-1 edges to back).",
    "Palindrome checking and two-ended simulation problems.",
    "Underlying container for `std::stack` and `std::queue`."
  ]
});
