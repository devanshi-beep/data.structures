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
  "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare and initialize\n    vector<int> v = {10, 20, 30};\n\n    // 2. Create (insert elements)\n    v.push_back(40);\n    v.insert(v.begin() + 1, 15); // insert 15 at index 1\n\n    // 3. Read and search\n    cout << \"Front: \" << v.front() << \", Back: \" << v.back() << \"\\n\";\n    cout << \"At index 2: \" << v.at(2) << \", Size: \" << v.size() << \"\\n\";\n    auto it = find(v.begin(), v.end(), 30);\n    if (it != v.end()) {\n        cout << \"Found 30 at index: \" << (it - v.begin()) << \"\\n\";\n    }\n\n    // 4. Update element at index 0\n    v[0] = 5;\n\n    // 5. Delete elements\n    v.pop_back();                // remove 40\n    v.erase(v.begin() + 1);      // remove 15\n\n    // 6. Traverse with range-for\n    cout << \"Vector: \";\n    for (int x : v) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Front: 10, Back: 40\nAt index 2: 20, Size: 5\nFound 30 at index: 3\nVector: 5 20 30 ",
  "codeGuide": {
    "problem": "Demonstrate basic dynamic array operations—create, read, search, update, delete, and traverse—with `std::vector`.",
    "approach": [
      "Initialize a `vector<int>` and add elements at the end and at index `1`.",
      "Read elements with `front()`, `back()`, `at()`, and locate `30` using `find`.",
      "Update index `0`, remove elements with `pop_back()` and `erase()`, and print with range-for."
    ],
    "explanation": [
      {
        "line": "vector<int> v = {10, 20, 30};",
        "note": "Creates a resizable dynamic array with three integers."
      },
      {
        "line": "v.push_back(40); v.insert(v.begin() + 1, 15);",
        "note": "Appends `40` at the end and inserts `15` at index `1`."
      },
      {
        "line": "auto it = find(v.begin(), v.end(), 30);",
        "note": "Finds `30` linearly and computes its index with `it - v.begin()`."
      },
      {
        "line": "v[0] = 5;",
        "note": "Directly overwrites the first element in O(1) time."
      },
      {
        "line": "v.pop_back(); v.erase(v.begin() + 1);",
        "note": "Deletes the last element (`40`) and the element at index `1` (`15`)."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`[10, 20, 30]` -> `[10, 15, 20, 30, 40]`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`front=10`, `back=40`, `at(2)=20`, `30` found at index `3`."
      },
      {
        "step": "3. Update",
        "detail": "`v[0] = 5` -> `[5, 15, 20, 30, 40]`."
      },
      {
        "step": "4. Delete & Print",
        "detail": "After `pop_back()` and `erase`, output is `5 20 30`."
      }
    ],
    "timeComplexity": "Access, update, and `push_back`/`pop_back` are **(amortized) O(1)**. Middle `insert`, `erase`, and `find` take **O(N)**."
  },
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
