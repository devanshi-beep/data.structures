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
  "code": "#include <iostream>\n#include <array>\n#include <algorithm>\n\nvoid printArray(const std::array<int, 5>& arr, const char* label) {\n    std::cout << label << \": [\";\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << arr[i];\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    // Declaration and initialization patterns\n    std::array<int, 5> arr = {10, 20, 30, 40, 50};\n    std::array<int, 5> partial = {1, 2}; // remaining elements are 0\n    std::array<int, 5> filled{};\n    filled.fill(7);\n\n    printArray(arr, \"Init arr\");\n    printArray(partial, \"Partial init\");\n    printArray(filled, \"Filled with 7\");\n\n    // CREATE / overwrite from another array of same type & size\n    std::array<int, 5> copyArr = arr;\n    std::cout << \"copyArr == arr: \" << (copyArr == arr ? \"true\" : \"false\") << \"\\n\";\n\n    // READ\n    std::cout << \"front=\" << arr.front() << \", back=\" << arr.back()\n              << \", at(2)=\" << arr.at(2) << \", size=\" << arr.size()\n              << \", empty=\" << (arr.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    // Raw pointer access (C API interop)\n    const int* raw = arr.data();\n    std::cout << \"data()[3]=\" << raw[3] << \"\\n\";\n\n    // SEARCH (linear)\n    auto it = std::find(arr.begin(), arr.end(), 30);\n    if (it != arr.end()) {\n        std::cout << \"Found 30 at index \" << (it - arr.begin()) << \"\\n\";\n    }\n\n    // UPDATE\n    arr[1] = 25;\n    arr.at(3) = 45;\n    printArray(arr, \"After update\");\n\n    // Sort & binary search\n    std::array<int, 5> unsorted = {50, 10, 40, 20, 30};\n    std::sort(unsorted.begin(), unsorted.end());\n    printArray(unsorted, \"Sorted unsorted\");\n    std::cout << \"binary_search(40): \"\n              << (std::binary_search(unsorted.begin(), unsorted.end(), 40) ? \"found\" : \"no\") << \"\\n\";\n\n    // DELETE (logical deletion via sentinel & shift)\n    int logicalSize = static_cast<int>(arr.size());\n    int delIdx = 2; // remove 30\n    for (int i = delIdx; i < logicalSize - 1; ++i) {\n        arr[i] = arr[i + 1];\n    }\n    arr[logicalSize - 1] = 0;\n    --logicalSize;\n    std::cout << \"After logical delete at idx 2 (logicalSize=\" << logicalSize << \"): [\";\n    for (int i = 0; i < logicalSize; ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << arr[i];\n    }\n    std::cout << \"]\\n\";\n\n    // Swap two std::array instances\n    std::array<int, 5> other = {9, 8, 7, 6, 5};\n    copyArr.swap(other);\n    printArray(copyArr, \"After swap (copyArr)\");\n\n    // TRAVERSAL: range-based for, reverse iterator\n    std::cout << \"Reverse traversal: \";\n    for (auto rit = copyArr.rbegin(); rit != copyArr.rend(); ++rit) {\n        std::cout << *rit << \" \";\n    }\n    std::cout << \"\\n\";\n\n    // Bounds-checked exception handling\n    try {\n        std::cout << arr.at(10) << \"\\n\";\n    } catch (const std::out_of_range& e) {\n        std::cout << \"Caught out_of_range as expected\\n\";\n    }\n\n    return 0;\n}\n",
  "output": "Init arr: [10, 20, 30, 40, 50]\nPartial init: [1, 2, 0, 0, 0]\nFilled with 7: [7, 7, 7, 7, 7]\ncopyArr == arr: true\nfront=10, back=50, at(2)=30, size=5, empty=false\ndata()[3]=40\nFound 30 at index 2\nAfter update: [10, 25, 30, 45, 50]\nSorted unsorted: [10, 20, 30, 40, 50]\nbinary_search(40): found\nAfter logical delete at idx 2 (logicalSize=4): [10, 25, 45, 50]\nAfter swap (copyArr): [9, 8, 7, 6, 5]\nReverse traversal: 5 6 7 8 9 \nCaught out_of_range as expected",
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
