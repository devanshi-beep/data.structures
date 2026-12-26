window.DSA_REGISTER_STL({
  "id": "stl-vector",
  "title": "std::vector",
  "header": "<vector>",
  "underlying": "Contiguous Dynamic Array",
  "shortDesc": "The default general-purpose sequence container offering contiguous heap storage, O(1) random access, and amortized O(1) tail growth.",
  "overview": "Declared as `std::vector<T> v;`, it manages a single contiguous heap-allocated buffer tracked internally by three pointers: `begin` (start of elements), `end` (one past last live element), and `end_of_storage` (end of allocated capacity). When `size() == capacity()` and a new element is appended, `std::vector` allocates a larger buffer (typically 1.5x or 2x growth factor), moves/copies existing elements, and frees the old buffer. Initialization patterns include empty (`std::vector<int> v;`), sized default (`std::vector<int> v(n);`), sized with fill (`std::vector<int> v(n, -1);`), initializer list (`std::vector<int> v = {1, 2, 3};`), range copy (`std::vector<int> v(a.begin(), a.end());`), and 2D grids (`std::vector<std::vector<int>> g(r, std::vector<int>(c, 0));`).",
  "scratchVsStl": "Building a dynamic array from scratch requires manually managing `new[]`/`delete[]`, tracking `size` and `capacity`, writing the Rule of Five (copy/move constructors, assignment, destructor), handling exception safety during reallocation, and correctly constructing/destroying objects. `std::vector` gives you all of that with optimal move semantics, allocator support, and full STL algorithm compatibility. Only avoid it if you need stable pointers across growth or frequent O(1) front/middle insertions.",
  "crud": {
    "create": "Append in amortized O(1) with `push_back(val)` or `emplace_back(args...)` (constructs in place). Call `reserve(n)` upfront when final size is known to prevent reallocations. Insert at position `it` in O(N) via `insert(it, val)` or `insert(it, count, val)`.",
    "read": "O(1) random access via `v[i]` (unchecked), `v.at(i)` (bounds-checked), `v.front()`, `v.back()`, and `v.data()`. Check `size()`, `capacity()`, and `empty()`. Search unsorted data in O(N) with `std::find`; search sorted data in O(log N) with `std::lower_bound` / `std::binary_search`.",
    "update": "O(1) in-place overwrite with `v[i] = val` or `v.at(i) = val`. Replace entire contents via `v.assign(count, val)` or `v.assign({1, 2, 3})`. Resize length with `v.resize(n, fillVal)`.",
    "deleteOp": "Remove last element in O(1) with `pop_back()`. Remove at iterator/range in O(N) via `erase(it)` or `erase(first, last)`. Remove by value using the erase-remove idiom: `v.erase(std::remove(v.begin(), v.end(), x), v.end())`. Clear all elements with `clear()` (keeps capacity); release excess memory with `shrink_to_fit()`."
  },
  "iterators": "Provides **random-access iterators** (`begin`/`end`, `cbegin`/`cend`, `rbegin`/`rend`). **Invalidation rules:** if `push_back`/`emplace_back`/`insert` causes reallocation (`size > capacity`), **all** iterators, pointers, and references are invalidated. Without reallocation, insertion/erasure invalidates iterators at and after the modified point (while `pop_back` only invalidates `end()` and the popped element's iterator).",
  "traversal": "Supports index loop `for (std::size_t i = 0; i < v.size(); ++i)`, range-based `for (int x : v)` / `for (auto& x : v)`, forward iterators `for (auto it = v.begin(); it != v.end(); ++it)`, and reverse iterators `for (auto rit = v.rbegin(); rit != v.rend(); ++rit)`.",
  "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <numeric>\n\nvoid printVec(const std::vector<int>& v, const char* label) {\n    std::cout << label << \" (size=\" << v.size() << \"): [\";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << v[i];\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // Declaration and initialization\n    std::vector<int> v = {10, 20, 30};\n    std::vector<int> filled(4, 7);\n    printVec(filled, \"Filled\");\n\n    // Reserve avoids repeated reallocations\n    v.reserve(10);\n\n    // CREATE\n    v.push_back(40);\n    v.emplace_back(50);\n    v.insert(v.begin() + 2, 25); // insert 25 at index 2\n    printVec(v, \"After create\");\n\n    // READ\n    std::cout << \"front=\" << v.front() << \", back=\" << v.back()\n              << \", at(2)=\" << v.at(2) << \", empty=\" << (v.empty() ? \"true\" : \"false\")\n              << \", cap>=10: \" << (v.capacity() >= 10 ? \"yes\" : \"no\") << \"\\n\";\n\n    // SEARCH (linear)\n    auto it = std::find(v.begin(), v.end(), 30);\n    if (it != v.end()) {\n        std::cout << \"Found 30 at index \" << (it - v.begin()) << \"\\n\";\n    }\n\n    // UPDATE\n    v[0] = 15;\n    v.at(1) = 22;\n    printVec(v, \"After update\");\n\n    // DELETE: pop_back, erase, erase-remove idiom\n    v.pop_back(); // removes 50\n    v.erase(v.begin() + 2); // removes 25\n    v.push_back(22);\n    v.erase(std::remove(v.begin(), v.end(), 22), v.end()); // removes all 22s\n    printVec(v, \"After delete\");\n\n    // Sort, binary search, accumulate\n    std::vector<int> nums = {40, 10, 30, 20, 30};\n    std::sort(nums.begin(), nums.end());\n    auto lb = std::lower_bound(nums.begin(), nums.end(), 30);\n    std::cout << \"lower_bound(30) index=\" << (lb - nums.begin())\n              << \", sum=\" << std::accumulate(nums.begin(), nums.end(), 0) << \"\\n\";\n\n    // Remove duplicates from sorted vector\n    nums.erase(std::unique(nums.begin(), nums.end()), nums.end());\n    printVec(nums, \"Unique sorted\");\n\n    // TRAVERSAL: reverse iterator\n    std::cout << \"Reverse: \";\n    for (auto rit = nums.rbegin(); rit != nums.rend(); ++rit) {\n        std::cout << *rit << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Resize and clear\n    nums.resize(6, 99);\n    printVec(nums, \"Resized to 6\");\n    nums.clear();\n    std::cout << \"After clear, size=\" << nums.size() << \"\\n\";\n\n    // 2D vector initialization\n    std::vector<std::vector<int>> grid(2, std::vector<int>(3, 1));\n    std::cout << \"2D grid dims: \" << grid.size() << \"x\" << grid[0].size()\n              << \", grid[1][2]=\" << grid[1][2] << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Filled (size=4): [7, 7, 7, 7]\nAfter create (size=6): [10, 20, 25, 30, 40, 50]\nfront=10, back=50, at(2)=25, empty=false, cap>=10: yes\nFound 30 at index 3\nAfter update (size=6): [15, 22, 25, 30, 40, 50]\nAfter delete (size=3): [15, 30, 40]\nlower_bound(30) index=2, sum=130\nUnique sorted (size=4): [10, 20, 30, 40]\nReverse: 40 30 20 10 \nResized to 6 (size=6): [10, 20, 30, 40, 99, 99]\nAfter clear, size=0\n2D grid dims: 2x3, grid[1][2]=1",
  "methods": [
    {
      "name": "push_back(x) / emplace_back(args...)",
      "purpose": "Appends an element (or constructs it in place) at the end.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "pop_back()",
      "purpose": "Destroys and removes the last element.",
      "complexity": "O(1)"
    },
    {
      "name": "insert(pos, x)",
      "purpose": "Inserts element(s) before iterator `pos`, shifting trailing elements.",
      "complexity": "O(N)"
    },
    {
      "name": "erase(pos) / erase(first, last)",
      "purpose": "Removes element or range and shifts trailing elements left.",
      "complexity": "O(N)"
    },
    {
      "name": "operator[](i) / at(i)",
      "purpose": "Random access; `at` performs bounds checking.",
      "complexity": "O(1)"
    },
    {
      "name": "front() / back() / data()",
      "purpose": "Access first element, last element, or underlying raw buffer.",
      "complexity": "O(1)"
    },
    {
      "name": "reserve(n)",
      "purpose": "Pre-allocates capacity for at least `n` elements without changing `size()`.",
      "complexity": "O(N) if growing"
    },
    {
      "name": "resize(n, val)",
      "purpose": "Changes `size()` to `n`, truncating or default/value-filling.",
      "complexity": "O(N)"
    },
    {
      "name": "clear()",
      "purpose": "Destroys all elements; sets `size()` to 0 but retains capacity.",
      "complexity": "O(N)"
    },
    {
      "name": "shrink_to_fit()",
      "purpose": "Non-binding request to reduce `capacity()` to match `size()`.",
      "complexity": "O(N)"
    },
    {
      "name": "swap(other)",
      "purpose": "Swaps internal buffer pointers with another vector.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "Random access (`[]`, `at`)",
      "time": "O(1)",
      "note": "Contiguous memory enables direct indexing and great cache speed."
    },
    {
      "op": "Insert/Delete at end",
      "time": "Amortized O(1)",
      "note": "Worst case O(N) on geometric reallocation."
    },
    {
      "op": "Insert/Delete at front/middle",
      "time": "O(N)",
      "note": "Must shift all subsequent elements."
    },
    {
      "op": "Linear search",
      "time": "O(N)",
      "note": "Use `std::find` on unsorted vectors."
    },
    {
      "op": "Binary search (sorted)",
      "time": "O(log N)",
      "note": "Use `std::lower_bound`, `upper_bound`, `binary_search`."
    },
    {
      "op": "Sort (`std::sort`)",
      "time": "O(N log N)",
      "note": "Introsort requires random-access iterators."
    }
  ],
  "interviewUses": [
    "Default dynamic array for inputs, outputs, prefix sums, and DP tables (`1D`/`2D`).",
    "Adjacency lists in graphs (`std::vector<std::vector<int>>`).",
    "Two-pointer, sliding window, and sorting-based greedy solutions.",
    "Implementing stacks cleanly when iteration or indexing is also needed.",
    "Coordinate compression via `sort` + `unique` + `lower_bound`."
  ]
});
