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
  "code": "#include <iostream>\n#include <deque>\n#include <algorithm>\n\nvoid printDeque(const std::deque<int>& d, const char* label) {\n    std::cout << label << \" (size=\" << d.size() << \"): [\";\n    for (std::size_t i = 0; i < d.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << d[i];\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // Declaration and initialization\n    std::deque<int> d = {20, 30, 40};\n\n    // CREATE at both ends (O(1)) and middle (O(N))\n    d.push_front(10);\n    d.emplace_front(5);\n    d.push_back(50);\n    d.insert(d.begin() + 3, 25);\n    printDeque(d, \"After create\");\n\n    // READ & SEARCH\n    std::cout << \"front=\" << d.front() << \", back=\" << d.back()\n              << \", at(3)=\" << d.at(3) << \", d[1]=\" << d[1] << \"\\n\";\n    auto it = std::find(d.begin(), d.end(), 30);\n    if (it != d.end()) {\n        std::cout << \"Found 30 at index \" << (it - d.begin()) << \"\\n\";\n    }\n\n    // UPDATE\n    d[0] = 0;\n    d.at(4) = 35;\n    printDeque(d, \"After update\");\n\n    // DELETE from both ends and middle\n    d.pop_front();\n    d.pop_back();\n    d.erase(d.begin() + 2);\n    printDeque(d, \"After delete\");\n\n    // Sort & reverse traversal\n    std::deque<int> s = {30, 10, 40, 20};\n    std::sort(s.begin(), s.end());\n    printDeque(s, \"Sorted\");\n    std::cout << \"Reverse: \";\n    for (auto rit = s.rbegin(); rit != s.rend(); ++rit) {\n        std::cout << *rit << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Classic interview demo: Sliding Window Maximum (k = 3)\n    int arr[] = {1, 3, -1, -3, 5, 3, 6, 7};\n    int n = 8, k = 3;\n    std::deque<int> dq; // stores indices in decreasing value order\n    std::cout << \"Sliding window max (k=3): \";\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) std::cout << arr[dq.front()] << \" \";\n    }\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "After create (size=7): [5, 10, 20, 25, 30, 40, 50]\nfront=5, back=50, at(3)=25, d[1]=10\nFound 30 at index 4\nAfter update (size=7): [0, 10, 20, 25, 35, 40, 50]\nAfter delete (size=4): [10, 20, 35, 40]\nSorted (size=4): [10, 20, 30, 40]\nReverse: 40 30 20 10 \nSliding window max (k=3): 3 3 5 5 6 7",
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
