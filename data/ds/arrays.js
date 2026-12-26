window.DSA_REGISTER_DS({
  "id": "arrays",
  "num": 1,
  "category": "A",
  "title": "Arrays",
  "shortDesc": "A fixed-size contiguous block of homogeneous elements supporting O(1) index-based random access.",
  "parentRelationship": "Foundational linear structure. Dynamic Arrays (#2) and Vectors (#5) wrap arrays with automatic resizing, Strings (#3) specialize them for characters, and 2D Matrices (#4) extend them into multi-dimensional grids.",
  "tags": [
    "Linear",
    "Contiguous",
    "Fixed-Size",
    "Random Access",
    "Cache-Friendly"
  ],
  "intro": {
    "what": "An array is a linear collection of elements of the **same data type** stored in **contiguous memory locations** and accessed using zero-based integer indices. Once created, a classic static array has a fixed capacity that cannot grow or shrink at runtime.",
    "purpose": "To group related values under a single name while guaranteeing constant-time `O(1)` read and write access to any element by position and maximizing CPU cache utilization.",
    "whyDeveloped": "Early computing hardware operated on sequential word-addressed memory. Storing homogeneous records back-to-back allowed compilers to convert index lookups into a single base-plus-offset arithmetic instruction without following pointers.",
    "problemSolved": "Eliminates naming dozens of separate variables (`x0, x1, ..., x99`), prevents pointer-chasing overhead for sequential data, and enables `O(1)` indexed lookup and binary search on sorted data.",
    "whereUsed": [
      "OS page tables, CPU register files, and hardware I/O buffers",
      "Image pixel buffers, audio PCM sample streams, and lookup tables",
      "Fixed-size ring buffers in embedded systems and networking stacks",
      "Underlying storage inside hash tables, binary heaps, and dynamic arrays"
    ],
    "whenToUse": [
      "The maximum number of elements is known in advance",
      "Fast `O(1)` random access by index is the dominant operation",
      "Memory predictability, zero heap fragmentation, and cache locality matter",
      "Data is read-heavy or updated in place without frequent middle insertions/deletions"
    ],
    "whenToAvoid": [
      "The total element count varies unpredictably or grows past a fixed bound",
      "Frequent insertions or deletions occur at the front or middle (`O(n)` shifting)",
      "Heterogeneous types must be stored directly in the same slot",
      "Extremely large arrays must live on the call stack (risk of stack overflow)"
    ]
  },
  "internalWorking": {
    "overview": "An array stores `capacity` equal-sized slots consecutively in RAM. A separate logical `size` variable tracks how many slots currently hold active elements when the array is partially filled.",
    "memoryLayout": "Elements sit side-by-side with zero padding between elements of the same type. On a system where `sizeof(int) == 4` and base address is `0x1000`, `arr[0]` occupies `0x1000..0x1003`, `arr[1]` occupies `0x1004..0x1007`, and so on.",
    "organization": "Strict linear ordering from index `0` to `size - 1` (active region), with unused slots `size` to `capacity - 1` reserved at the tail.",
    "accessMechanism": "Address calculation uses the constant-time formula: `address(arr[i]) = base_address + i * sizeof(element)`. No traversal is needed regardless of array length.",
    "properties": [
      "Homogeneous: every slot stores the same type and byte width",
      "Contiguous: adjacent indices correspond to adjacent memory addresses",
      "Fixed capacity: resizing requires allocating a brand-new array and copying",
      "Spatial locality: scanning fetches entire CPU cache lines (typically 64 bytes) per miss",
      "Zero per-element metadata overhead (unlike linked lists with pointer fields)"
    ],
    "allocation": "Can be allocated on the **stack** (`int a[10];` or `std::array<int, 10>`), in static/global memory, or on the **heap** (`new int[capacity]`). Heap allocation avoids stack overflow for large buffers and requires matching `delete[]`.",
    "pointersRefs": "In C/C++, an array name often decays to a pointer to its first element (`&arr[0]`). `arr[i]` is syntactic sugar for `*(arr + i)`. Pointer arithmetic automatically scales `i` by `sizeof(T)`.",
    "diagram": "Base Address: 0x1000   sizeof(int) = 4 bytes   capacity = 8, size = 5\n\nIndex:   [  0  ][  1  ][  2  ][  3  ][  4  ][  5  ][  6  ][  7  ]\nValue:   | 10  || 20  || 30  || 40  || 50  ||  -  ||  -  ||  -  |\nAddress: 0x1000 0x1004 0x1008 0x100C 0x1010 0x1014 0x1018 0x101C\n         ^--- base     ^--- 0x1000 + 2*4           ^--- unused capacity\n\nActive region: [0 .. size-1]   Free slots: [size .. capacity-1]"
  },
  "crud": {
    "create": {
      "summary": "Allocate a contiguous buffer of fixed `capacity` and initialize `size = 0` (or copy initial elements up to `capacity`).",
      "details": [
        "Heap allocation `new int[capacity]()` value-initializes every slot to `0`.",
        "Reject zero or negative capacity (or enforce a sensible invariant).",
        "Time complexity is `O(n)` if zero-initializing or copying `n` elements; `O(1)` if uninitialized raw stack storage."
      ]
    },
    "read": {
      "summary": "Retrieve an element in `O(1)` by validated index, or locate a value via linear/binary search.",
      "details": [
        "Direct index lookup validates `0 <= index < size` before returning `data[index]`.",
        "Linear search scans `[0 .. size-1]` in `O(n)` time when data is unsorted.",
        "Binary search locates values in `O(log n)` time when the array is kept sorted."
      ]
    },
    "update": {
      "summary": "Overwrite an existing element in place at a given index or after finding its target value.",
      "details": [
        "Update by index is strictly `O(1)` with no memory movement.",
        "Update by value first searches for the element (`O(n)` unsorted, `O(log n)` sorted), then writes in place.",
        "Note: changing a value in a sorted array may break sort order unless re-positioned."
      ]
    },
    "deleteOp": {
      "summary": "Remove an element by shifting all subsequent elements one slot left and decrementing `size`.",
      "details": [
        "Deleting the last active element (`index == size - 1`) is `O(1)` (just decrement `size`).",
        "Deleting at the front or middle shifts `size - 1 - index` elements left: `O(n)`.",
        "If relative order does not matter, swap-with-last turns deletion into `O(1)`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "StaticArray arr(8)",
        "state": "size=0, cap=8, []"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "insert(10..50)",
        "state": "size=5, cap=8, [10, 20, 30, 40, 50]"
      },
      {
        "step": "3. Read & search",
        "operation": "read(2), search(40)",
        "state": "arr[2]=30, index(40)=3"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "size=5, cap=8, [10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "shift [35,40,50] left -> [10, 35, 40, 50], size=4"
      },
      {
        "step": "6. Display final",
        "operation": "display()",
        "state": "[10, 35, 40, 50] (size=4/8)"
      }
    ],
    "specialCases": {
      "summary": "Fixed capacity and contiguous layout introduce edge cases around bounds, overflow, shifting, and raw pointer ownership.",
      "limitations": [
        {
          "title": "Buffer Overflow / Fixed Capacity",
          "explanation": "Inserting when `size == capacity` cannot grow the array in place; writing past the end causes undefined behavior.",
          "workaround": "Check `size >= capacity` before inserting and throw or return `false`, or switch to a dynamic array (`std::vector`).",
          "complexity": "O(1) check"
        },
        {
          "title": "Costly Middle Insertion & Deletion",
          "explanation": "Preserving contiguous order requires shifting up to `n` elements right (insert) or left (delete).",
          "workaround": "Use swap-with-last if ordering does not matter, or choose a linked list / deque when middle/front edits dominate.",
          "complexity": "O(n)"
        },
        {
          "title": "Out-of-Bounds Index Access",
          "explanation": "Raw C arrays perform zero bounds checking, allowing silent memory corruption or crashes.",
          "workaround": "Use explicit range checks (`index < size`) or `std::array::at()` which throws `std::out_of_range`.",
          "complexity": "O(1)"
        },
        {
          "title": "Linear Search on Unsorted Data",
          "explanation": "Without ordering or hashing, locating an arbitrary value inspects every element in the worst case.",
          "workaround": "Keep the array sorted for binary search (`O(log n)`) or maintain an auxiliary hash map for `O(1)` lookup.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cstddef>\n#include <iostream>\n#include <stdexcept>\n\n// Fixed-capacity array managing a single contiguous heap allocation.\nclass StaticArray {\nprivate:\n    int* data;\n    std::size_t cap;\n    std::size_t sz;\n\npublic:\n    explicit StaticArray(std::size_t capacity = 8)\n        : data(nullptr), cap(capacity), sz(0) {\n        if (cap == 0) {\n            throw std::invalid_argument(\"Capacity must be greater than zero\");\n        }\n        data = new int[cap]();\n    }\n\n    // Rule of Three: deep copy constructor\n    StaticArray(const StaticArray& other)\n        : data(new int[other.cap]()), cap(other.cap), sz(other.sz) {\n        for (std::size_t i = 0; i < sz; ++i) {\n            data[i] = other.data[i];\n        }\n    }\n\n    // Rule of Three: copy assignment with self-assignment guard\n    StaticArray& operator=(const StaticArray& other) {\n        if (this == &other) {\n            return *this;\n        }\n        int* newData = new int[other.cap]();\n        for (std::size_t i = 0; i < other.sz; ++i) {\n            newData[i] = other.data[i];\n        }\n        delete[] data;\n        data = newData;\n        cap = other.cap;\n        sz = other.sz;\n        return *this;\n    }\n\n    ~StaticArray() {\n        delete[] data;\n    }\n\n    // CREATE / reset from raw sequence\n    void create(const int* values, std::size_t count) {\n        if (count > cap) {\n            throw std::overflow_error(\"Initial count exceeds fixed capacity\");\n        }\n        for (std::size_t i = 0; i < count; ++i) {\n            data[i] = values[i];\n        }\n        sz = count;\n    }\n\n    // INSERT at the end (returns false if full)\n    bool insert(int value) {\n        if (sz >= cap) {\n            return false;\n        }\n        data[sz++] = value;\n        return true;\n    }\n\n    // INSERT at a specific index [0..sz] by shifting right\n    bool insertAt(std::size_t index, int value) {\n        if (sz >= cap || index > sz) {\n            return false;\n        }\n        for (std::size_t i = sz; i > index; --i) {\n            data[i] = data[i - 1];\n        }\n        data[index] = value;\n        ++sz;\n        return true;\n    }\n\n    // READ with bounds checking\n    int read(std::size_t index) const {\n        if (index >= sz) {\n            throw std::out_of_range(\"Read index out of bounds\");\n        }\n        return data[index];\n    }\n\n    // SEARCH: linear scan returning index or -1 if absent\n    int search(int target) const {\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (data[i] == target) {\n                return static_cast<int>(i);\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE by index\n    bool update(std::size_t index, int newValue) {\n        if (index >= sz) {\n            return false;\n        }\n        data[index] = newValue;\n        return true;\n    }\n\n    // UPDATE first occurrence of oldValue\n    bool updateValue(int oldValue, int newValue) {\n        int idx = search(oldValue);\n        if (idx == -1) {\n            return false;\n        }\n        data[idx] = newValue;\n        return true;\n    }\n\n    // DELETE first occurrence by shifting subsequent elements left\n    bool deleteElement(int target) {\n        int idx = search(target);\n        if (idx == -1) {\n            return false;\n        }\n        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {\n            data[i] = data[i + 1];\n        }\n        --sz;\n        return true;\n    }\n\n    std::size_t size() const { return sz; }\n    std::size_t capacity() const { return cap; }\n\n    void display(const char* label = \"Array\") const {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << data[i];\n        }\n        std::cout << \"] (size=\" << sz << \"/\" << cap << \")\\n\";\n    }\n};\n\nint main() {\n    StaticArray arr(8);\n    arr.display(\"Initial\");\n\n    int initial[] = {10, 20, 30, 40, 50};\n    for (int v : initial) {\n        arr.insert(v);\n    }\n    arr.display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << arr.read(2) << \"\\n\";\n    std::cout << \"Search 40: index \" << arr.search(40) << \"\\n\";\n    std::cout << \"Search 99: index \" << arr.search(99) << \"\\n\";\n\n    arr.updateValue(30, 35);\n    arr.display(\"After Update 30->35\");\n\n    arr.deleteElement(20);\n    arr.display(\"After Delete 20\");\n\n    // Demonstrate deep copy independence\n    StaticArray copy = arr;\n    copy.update(0, 999);\n    std::cout << \"Original[0] after copy edit: \" << arr.read(0) << \"\\n\";\n    arr.display(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial [] (size=0/8)\nAfter Insert [10, 20, 30, 40, 50] (size=5/8)\nRead index 2: 30\nSearch 40: index 3\nSearch 99: index -1\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5/8)\nAfter Delete 20 [10, 35, 40, 50] (size=4/8)\nOriginal[0] after copy edit: 10\nFinal [10, 35, 40, 50] (size=4/8)",
    "codeSections": [
      {
        "title": "Storage & Rule of Three",
        "explanation": "Owns a single contiguous `new int[cap]()` allocation. Deep copy constructor, strong-exception-safe copy assignment (`newData` allocated before `delete[] data`), and destructor prevent leaks and double-frees."
      },
      {
        "title": "Bounds-Checked Create & Insert",
        "explanation": "`insert()` appends in `O(1)` while `sz < cap`. `insertAt()` shifts `[index..sz-1]` right one slot in `O(n)` before placing the new element."
      },
      {
        "title": "Read, Search & Update",
        "explanation": "`read()` validates `index < sz` in `O(1)`. `search()` runs a linear scan in `O(n)`. `updateValue()` combines search + in-place write."
      },
      {
        "title": "Delete by Value",
        "explanation": "Locates the first match and shifts `[idx+1..sz-1]` left one slot, decrementing `sz` so the active range remains contiguous."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::array<T, N>",
    "stlNote": "`std::array<T, N>` (in `<array>`) is the zero-overhead C++17 wrapper around a fixed-size C array. Unlike raw arrays, it knows its compile-time `.size()`, never silently decays to a pointer, provides bounds-checked `.at()`, and works directly with STL algorithms.",
    "stlCode": "#include <algorithm>\n#include <array>\n#include <cstddef>\n#include <iostream>\n\nint main() {\n    // Fixed compile-time capacity of 8, with logical active size tracking\n    std::array<int, 8> arr = {10, 20, 30, 40, 50, 0, 0, 0};\n    std::size_t sz = 5;\n\n    auto display = [&](const char* label) {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << arr[i];\n        }\n        std::cout << \"] (size=\" << sz << \"/\" << arr.size() << \")\\n\";\n    };\n\n    display(\"After Insert\");\n\n    // Read (checked via .at()) and search via std::find\n    std::cout << \"Read index 2: \" << arr.at(2) << \"\\n\";\n    auto it = std::find(arr.begin(), arr.begin() + sz, 40);\n    if (it != arr.begin() + sz) {\n        std::cout << \"Search 40: index \" << (it - arr.begin()) << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    auto upd = std::find(arr.begin(), arr.begin() + sz, 30);\n    if (upd != arr.begin() + sz) {\n        *upd = 35;\n    }\n    display(\"After Update 30->35\");\n\n    // Delete 20 by shifting left (std::remove keeps active range contiguous)\n    auto newEnd = std::remove(arr.begin(), arr.begin() + sz, 20);\n    sz = static_cast<std::size_t>(newEnd - arr.begin());\n    display(\"Final\");\n\n    return 0;\n}\n",
    "stlOutput": "After Insert [10, 20, 30, 40, 50] (size=5/8)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5/8)\nFinal [10, 35, 40, 50] (size=4/8)",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::array<int, 8> arr = {10, 20, 30, 40, 50};` — capacity `N` must be a compile-time constant."
      },
      {
        "aspect": "Memory",
        "detail": "Lives inline (stack or enclosing object), zero heap allocation and zero size overhead."
      },
      {
        "aspect": "Bounds Checking",
        "detail": "`arr[i]` is unchecked `O(1)`; `arr.at(i)` throws `std::out_of_range` on bad index."
      },
      {
        "aspect": "Algorithms",
        "detail": "Exposes random-access iterators (`begin()`, `end()`) so `std::sort`, `std::find`, and `std::binary_search` work directly."
      },
      {
        "aspect": "No Decay",
        "detail": "Passed by value cleanly or by `const std::array<int, N>&`; use `.data()` when interfacing with C APIs."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Uninitialized allocation is `O(1)`; zero-initializing or copying `n` elements visits every slot."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Appending at tail is `O(1)` if free capacity remains; inserting at front/middle shifts up to `n` elements."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan on unsorted array (`O(log n)` worst case if sorted and using binary search)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct pointer arithmetic: `base + i * sizeof(T)`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "In-place overwrite by index (`O(n)` if locating target by value first)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Removing tail (or swap-with-last) is `O(1)`; removing arbitrary index shifts up to `n - 1` elements left."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Visits every active element sequentially with optimal CPU cache prefetching."
      }
    ],
    "note": "All complexities assume the array has fixed capacity and does not resize. `space` reflects auxiliary space beyond the stored elements (except Creation, which accounts for the array buffer itself)."
  },
  "practicalUses": {
    "realWorld": [
      "Framebuffers and RGBA image matrices in graphics pipelines",
      "Sensor reading windows and ring buffers in embedded firmware",
      "Fixed-alphabet frequency counters (`int freq[26]`) in text engines",
      "Static dispatch tables and precomputed lookup tables (sine/CRC)"
    ],
    "programming": [
      "Backing buffer for `std::vector`, hash tables, heaps, and queues",
      "Returning fixed-size tuples of homogeneous metrics with `std::array`",
      "Fast memory copies with `memcpy` / SIMD vectorization over contiguous data"
    ],
    "competitive": [
      "Prefix sums, difference arrays, and sliding windows",
      "DP tables with known constraints (`int dp[1005]`)",
      "Coordinate-compressed frequency arrays and Fenwick trees"
    ],
    "interviews": [
      "Two-pointer partitioning (Dutch National Flag, Move Zeroes)",
      "In-place reversal, cyclic rotation, and Kadane's maximum subarray",
      "Binary search on sorted arrays and rotated sorted arrays"
    ],
    "algorithms": [
      "Binary Search",
      "Merge Sort / Quick Sort / Counting Sort",
      "Kadane's Algorithm & Two Pointers",
      "Boyer-Moore Majority Vote"
    ],
    "problems": [
      "Two Sum (sorted two-pointer variant)",
      "Maximum Subarray (Kadane's)",
      "Rotate Array in-place by `k` steps",
      "Product of Array Except Self"
    ]
  }
});
