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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nvoid display(int arr[], int n) {\n    if (n == 0) {\n        cout << \"Array is empty\\n\";\n        return;\n    }\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << \"\\n\";\n}\n\nvoid insertAt(int arr[], int &n, int cap, int pos, int val) {\n    if (n >= cap || pos < 0 || pos > n) {\n        cout << \"Invalid insert position\\n\";\n        return;\n    }\n    for (int i = n; i > pos; i--) arr[i] = arr[i - 1];\n    arr[pos] = val;\n    n++;\n}\n\nvoid deleteAt(int arr[], int &n, int pos) {\n    if (n == 0 || pos < 0 || pos >= n) {\n        cout << \"Invalid delete position\\n\";\n        return;\n    }\n    for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];\n    n--;\n}\n\nint search(int arr[], int n, int key) {\n    for (int i = 0; i < n; i++) {\n        if (arr[i] == key) return i;\n    }\n    return -1;\n}\n\nvoid updateAt(int arr[], int n, int pos, int val) {\n    if (pos < 0 || pos >= n) {\n        cout << \"Invalid update position\\n\";\n        return;\n    }\n    arr[pos] = val;\n}\n\nvoid sortArray(int arr[], int n) {\n    for (int i = 0; i < n - 1; i++) {\n        for (int j = 0; j < n - i - 1; j++) {\n            if (arr[j] > arr[j + 1]) {\n                int temp = arr[j];\n                arr[j] = arr[j + 1];\n                arr[j + 1] = temp;\n            }\n        }\n    }\n}\n\nvoid reverseArray(int arr[], int n) {\n    int l = 0, r = n - 1;\n    while (l < r) {\n        int temp = arr[l];\n        arr[l] = arr[r];\n        arr[r] = temp;\n        l++;\n        r--;\n    }\n}\n\nint main() {\n    int arr[100] = {10, 20, 30, 40, 50};\n    int n = 5;\n\n    cout << \"Initial: \";\n    display(arr, n);\n\n    insertAt(arr, n, 100, 2, 25);\n    cout << \"After insert 25 at index 2: \";\n    display(arr, n);\n\n    cout << \"Read arr[3]: \" << arr[3] << \"\\n\";\n    cout << \"Search 40 -> index \" << search(arr, n, 40) << \"\\n\";\n    cout << \"Search 99 -> index \" << search(arr, n, 99) << \"\\n\";\n\n    updateAt(arr, n, 1, 90);\n    cout << \"After update index 1 to 90: \";\n    display(arr, n);\n\n    deleteAt(arr, n, 2);\n    cout << \"After delete index 2: \";\n    display(arr, n);\n\n    sortArray(arr, n);\n    cout << \"After sort: \";\n    display(arr, n);\n\n    reverseArray(arr, n);\n    cout << \"After reverse: \";\n    display(arr, n);\n\n    return 0;\n}",
    "scratchOutput": "Initial: 10 20 30 40 50 \nAfter insert 25 at index 2: 10 20 25 30 40 50 \nRead arr[3]: 30\nSearch 40 -> index 4\nSearch 99 -> index -1\nAfter update index 1 to 90: 10 90 25 30 40 50 \nAfter delete index 2: 10 90 30 40 50 \nAfter sort: 10 30 40 50 90 \nAfter reverse: 90 50 40 30 10 ",
    "codeSections": [
      {
        "title": "Traversal & Display",
        "explanation": "`display()` walks from index `0` to `n - 1` and prints each element. It handles the empty array case (`n == 0`) first."
      },
      {
        "title": "Insert & Delete with Shifting",
        "explanation": "`insertAt()` shifts elements right from the end to open a gap at `pos`. `deleteAt()` shifts elements left from `pos` to close the gap."
      },
      {
        "title": "Search & Update",
        "explanation": "`search()` uses a linear scan and returns the matching index or `-1`. `updateAt()` validates `pos` and replaces `arr[pos]` directly in O(1)."
      },
      {
        "title": "Sort & Reverse",
        "explanation": "`sortArray()` uses simple Bubble Sort to arrange elements in ascending order. `reverseArray()` swaps mirrored ends with two indices `l` and `r`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::array<T, N>",
    "stlNote": "`std::array<T, N>` (in `<array>`) is the zero-overhead C++17 wrapper around a fixed-size C array. Unlike raw arrays, it knows its compile-time `.size()`, never silently decays to a pointer, provides bounds-checked `.at()`, and works directly with STL algorithms.",
    "stlCode": "#include <iostream>\n#include <array>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    array<int, 5> arr = {10, 20, 30, 40, 50};\n\n    cout << \"Initial: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    cout << \"Read arr.at(2): \" << arr.at(2) << \"\\n\";\n    arr[1] = 90;\n\n    auto it = find(arr.begin(), arr.end(), 40);\n    if (it != arr.end()) {\n        cout << \"Found 40 at index \" << (it - arr.begin()) << \"\\n\";\n    }\n\n    sort(arr.begin(), arr.end());\n    cout << \"Sorted: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    reverse(arr.begin(), arr.end());\n    cout << \"Reversed: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    return 0;\n}",
    "stlOutput": "Initial: 10 20 30 40 50 \nRead arr.at(2): 30\nFound 40 at index 3\nSorted: 10 30 40 50 90 \nReversed: 90 50 40 30 10 ",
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
    ],
    "codeGuide": {
      "problem": "Implement a fixed-size integer array supporting traversal, insertion, deletion, searching, updating, sorting, and reversing.",
      "approach": [
        "Use a static array `int arr[100]` and track the active element count in `n`.",
        "Shift elements right when inserting and left when deleting, always checking index bounds first.",
        "Scan linearly to search, swap adjacent pairs in nested loops to sort, and swap outer pairs to reverse."
      ],
      "explanation": [
        {
          "line": "int arr[100] = {10, 20, 30, 40, 50};",
          "note": "Allocates space for 100 ints and initializes the first 5."
        },
        {
          "line": "for (int i = n; i > pos; i--) arr[i] = arr[i - 1];",
          "note": "Shifts elements right from the back so no value is overwritten."
        },
        {
          "line": "for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];",
          "note": "Shifts elements left to fill the deleted slot."
        },
        {
          "line": "if (arr[i] == key) return i;",
          "note": "Linear search returns the first index matching key, or -1 if absent."
        },
        {
          "line": "if (arr[j] > arr[j + 1]) { ... }",
          "note": "Bubble Sort swaps out-of-order neighbors until the array is sorted."
        },
        {
          "line": "while (l < r) { ... l++; r--; }",
          "note": "Two pointers move inward, swapping elements to reverse in place."
        }
      ],
      "dryRun": [
        {
          "step": "1. Start",
          "detail": "arr = [10, 20, 30, 40, 50], n = 5."
        },
        {
          "step": "2. Insert(2, 25)",
          "detail": "Shifts 30, 40, 50 right -> [10, 20, 25, 30, 40, 50], n = 6."
        },
        {
          "step": "3. Search(40)",
          "detail": "Checks indices 0..4, finds 40 at index 4."
        },
        {
          "step": "4. Update(1, 90)",
          "detail": "Replaces 20 with 90 -> [10, 90, 25, 30, 40, 50]."
        },
        {
          "step": "5. Delete(2)",
          "detail": "Removes 25, shifts left -> [10, 90, 30, 40, 50], n = 5."
        },
        {
          "step": "6. Sort & Reverse",
          "detail": "Sort -> [10, 30, 40, 50, 90]; Reverse -> [90, 50, 40, 30, 10]."
        }
      ],
      "timeComplexity": "Access and update take O(1) time. Insert, delete, linear search, and reverse take O(n), while Bubble Sort takes O(n^2). Extra space is O(1)."
    },
    "stlGuide": {
      "problem": "Use C++ `std::array` to store a fixed-size sequence and perform safe access, search, sorting, and reversing.",
      "approach": [
        "Declare `array<int, 5>` with compile-time fixed size and initial values.",
        "Use `.at()` for bounds-checked read and `[]` for fast update.",
        "Call STL helpers `find`, `sort`, and `reverse` using `begin()` and `end()`."
      ],
      "explanation": [
        {
          "line": "array<int, 5> arr = {10, 20, 30, 40, 50};",
          "note": "Creates a fixed-size stack array of 5 ints."
        },
        {
          "line": "arr.at(2)",
          "note": "Reads index 2 safely with bounds checking."
        },
        {
          "line": "find(arr.begin(), arr.end(), 40)",
          "note": "Returns an iterator pointing to 40, or arr.end() if not found."
        },
        {
          "line": "sort(arr.begin(), arr.end());",
          "note": "Sorts elements in ascending order in O(n log n)."
        },
        {
          "line": "reverse(arr.begin(), arr.end());",
          "note": "Reverses the array elements in place."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "arr = [10, 20, 30, 40, 50]."
        },
        {
          "step": "2. Read & Update",
          "detail": "arr.at(2) is 30; arr[1] becomes 90 -> [10, 90, 30, 40, 50]."
        },
        {
          "step": "3. Search",
          "detail": "find locates 40 at index 3."
        },
        {
          "step": "4. Sort & Reverse",
          "detail": "Sorted: [10, 30, 40, 50, 90]; Reversed: [90, 50, 40, 30, 10]."
        }
      ],
      "timeComplexity": "Access and update are O(1), `find` and `reverse` are O(n), and `sort` is O(n log n). Space is O(1) extra beyond the array."
    }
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
