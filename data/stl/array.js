window.DSA_REGISTER_STL({
  "id": "stl-array",
  "title": "std::array",
  "header": "<array>",
  "underlying": "Fixed-Size Contiguous Stack Array",
  "shortDesc": "A zero-overhead, compile-time fixed-size wrapper around a C-style contiguous array with STL container semantics.",
  "overview": "Declared as `std::array<T, N> arr;` where `T` is the element type and `N` is a compile-time `std::size_t` constant. Unlike raw C arrays, `std::array` knows its own size via `size()`, never silently decays to a pointer when passed to functions, supports value-assignment (`a = b`), and works seamlessly with `<algorithm>` functions. Internally it is an aggregate struct wrapping a single raw array `T data[N]` stored directly on the stack (or inline in an enclosing object), giving zero heap allocation and perfect cache locality. Initialization patterns include aggregate braces (`std::array<int, 5> a = {1, 2, 3, 4, 5};`), partial zero-fill (`std::array<int, 5> b = {10, 20};` sets remaining slots to `0`), value-initialization (`std::array<int, 5> c{};`), and bulk fill (`c.fill(7);`).",
  "scratchVsStl": "A raw C array `int a[N]` decays to `int*` when passed to functions, loses length info, lacks `at()` bounds checking, and cannot be copied with `=`. `std::array<T, N>` provides the exact same memory layout and O(1) speed with zero extra bytes of overhead, while adding iterators, `size()`, `at()`, `swap()`, lexicographical comparison (`==`, `<`), and compatibility with all STL algorithms.",
  "crud": {
    "create": "Size is fixed at compile time (`N`). Populate during initialization (`std::array<int, 5> a = {10, 20, 30, 40, 50};`), overwrite all slots with `fill(val)`, or copy-assign from another `std::array<T, N>` of identical type and size.",
    "read": "O(1) random access via `a[i]` (unchecked), `a.at(i)` (throws `std::out_of_range`), `a.front()`, `a.back()`, and raw pointer access via `a.data()`. Linear search uses `std::find(a.begin(), a.end(), x)`; sorted search uses `std::binary_search` or `std::lower_bound`.",
    "update": "O(1) in-place modification with `a[i] = val`, `a.at(i) = val`, `a.front() = val`, `a.back() = val`. Replace every element in O(N) using `a.fill(val)`, or swap two same-sized arrays in O(N) with `a.swap(b)`.",
    "deleteOp": "True physical deletion is not supported because `N` is a compile-time constant. Simulate removal by overwriting with a sentinel value (e.g., `0` or `-1`), tracking a separate `logicalSize`, or using `std::swap` / shifting elements left."
  },
  "iterators": "Provides **random-access iterators** (`begin()`, `end()`, `cbegin()`, `cend()`, `rbegin()`, `rend()`, `crbegin()`, `crend()`). Since storage never reallocates, iterators, pointers, and references remain valid for the entire lifetime of the `std::array` (until the object itself is destroyed or overwritten during `swap`—after `swap`, iterators still point to the same array slots whose contents changed).",
  "traversal": "Supports index-based `for (std::size_t i = 0; i < a.size(); ++i)`, range-based `for (int x : a)` / `for (const auto& x : a)`, forward iterators `for (auto it = a.begin(); it != a.end(); ++it)`, reverse iterators `for (auto rit = a.rbegin(); rit != a.rend(); ++rit)`, and raw pointer loops using `a.data()`.",
  "code": "#include <iostream>\n#include <array>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    // 1. Declare a fixed-size array of 5 ints\n    array<int, 5> a = {30, 10, 50, 20, 40};\n\n    // 2. Read basic properties\n    cout << \"Front: \" << a.front() << \", Back: \" << a.back() << \"\\n\";\n    cout << \"At index 2: \" << a.at(2) << \", Size: \" << a.size() << \"\\n\";\n\n    // 3. Search for value 20\n    auto it = find(a.begin(), a.end(), 20);\n    if (it != a.end()) {\n        cout << \"Found 20 at index: \" << (it - a.begin()) << \"\\n\";\n    }\n\n    // 4. Update element at index 1\n    a[1] = 25;\n\n    // 5. \"Delete\" (size is fixed, so reset slot to 0)\n    a[0] = 0;\n\n    // 6. Sort and traverse with range-for\n    sort(a.begin(), a.end());\n    cout << \"Sorted: \";\n    for (int x : a) {\n        cout << x << \" \";\n    }\n    cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Front: 30, Back: 40\nAt index 2: 50, Size: 5\nFound 20 at index: 3\nSorted: 0 20 25 40 50 ",
  "codeGuide": {
    "problem": "Demonstrate declaring, reading, searching, updating, resetting, sorting, and traversing a fixed-size `std::array`.",
    "approach": [
      "Create a 5-element `array<int, 5>` with unsorted integers.",
      "Read boundary elements and search for `20` using `find`.",
      "Update index `1`, simulate deletion by setting index `0` to `0`, then sort and print all values."
    ],
    "explanation": [
      {
        "line": "array<int, 5> a = {30, 10, 50, 20, 40};",
        "note": "Declares a fixed-size array of 5 integers stored on the stack."
      },
      {
        "line": "a.front(), a.back(), a.at(2), a.size()",
        "note": "Reads the first element, last element, bounds-checked element at index 2, and total size."
      },
      {
        "line": "auto it = find(a.begin(), a.end(), 20);",
        "note": "Searches linearly for `20`; `it - a.begin()` converts the iterator to its index."
      },
      {
        "line": "a[1] = 25; a[0] = 0;",
        "note": "Updates index `1` and resets index `0` to `0` because `std::array` cannot shrink."
      },
      {
        "line": "sort(a.begin(), a.end());",
        "note": "Sorts the array in ascending order before printing with range-for."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`a = [30, 10, 50, 20, 40]`, size is `5`."
      },
      {
        "step": "2. Read & Search",
        "detail": "`front=30`, `back=40`, `at(2)=50`, `20` is found at index `3`."
      },
      {
        "step": "3. Update & Reset",
        "detail": "`a` becomes `[0, 25, 50, 20, 40]`."
      },
      {
        "step": "4. Sort & Print",
        "detail": "Sorted output is `0 20 25 40 50`."
      }
    ],
    "timeComplexity": "Access, update, and `size()` are **O(1)**. Linear search with `find` is **O(N)**, and `sort` takes **O(N log N)**."
  },
  "methods": [
    {
      "name": "operator[](i)",
      "purpose": "Unchecked random access to element at index `i`.",
      "complexity": "O(1)"
    },
    {
      "name": "at(i)",
      "purpose": "Bounds-checked access; throws `std::out_of_range` if `i >= N`.",
      "complexity": "O(1)"
    },
    {
      "name": "front() / back()",
      "purpose": "References to the first and last elements.",
      "complexity": "O(1)"
    },
    {
      "name": "data()",
      "purpose": "Returns raw pointer `T*` to the underlying contiguous buffer.",
      "complexity": "O(1)"
    },
    {
      "name": "size() / max_size()",
      "purpose": "Returns the compile-time fixed element count `N`.",
      "complexity": "O(1)"
    },
    {
      "name": "empty()",
      "purpose": "Returns `true` if `N == 0`, otherwise `false`.",
      "complexity": "O(1)"
    },
    {
      "name": "fill(val)",
      "purpose": "Assigns `val` to every element in the array.",
      "complexity": "O(N)"
    },
    {
      "name": "swap(other)",
      "purpose": "Exchanges contents element-by-element with another `std::array<T, N>`.",
      "complexity": "O(N)"
    },
    {
      "name": "begin() / end()",
      "purpose": "Random-access iterators to start and past-the-end.",
      "complexity": "O(1)"
    },
    {
      "name": "rbegin() / rend()",
      "purpose": "Reverse random-access iterators.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "Random access (`[]`, `at`)",
      "time": "O(1)",
      "note": "Direct pointer offset calculation; zero indirection."
    },
    {
      "op": "Update element",
      "time": "O(1)",
      "note": "In-place overwrite in contiguous stack memory."
    },
    {
      "op": "Linear search (`std::find`)",
      "time": "O(N)",
      "note": "Fast in practice due to CPU cache prefetching."
    },
    {
      "op": "Binary search (sorted)",
      "time": "O(log N)",
      "note": "Via `std::binary_search` or `std::lower_bound`."
    },
    {
      "op": "Fill / Copy / Swap",
      "time": "O(N)",
      "note": "No pointer swap possible since elements live inline."
    },
    {
      "op": "Insert / Delete",
      "time": "Not supported",
      "note": "Size `N` is fixed at compile time; requires logical sizing."
    }
  ],
  "interviewUses": [
    "Fixed-alphabet frequency tables (`std::array<int, 26>`) in sliding window and anagram problems.",
    "DP state transitions with small fixed dimensions or rolling rows stored cleanly on the stack.",
    "Returning multiple fixed-size values or grid coordinates (e.g., `std::array<int, 2>` / direction offsets `dr`, `dc`).",
    "Hash-map keys or memoization keys with fixed length (e.g., 26-letter signature counts).",
    "High-performance embedded/low-latency tasks where heap allocation (`std::vector`) must be avoided."
  ]
});
