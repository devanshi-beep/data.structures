window.DSA_REGISTER_DS({
  "id": "dynamic-arrays",
  "num": 2,
  "category": "A",
  "title": "Dynamic Arrays",
  "shortDesc": "A contiguous resizable array that doubles capacity on overflow to deliver amortized O(1) appends.",
  "parentRelationship": "Extends Static Arrays (#1) with automatic heap reallocation and geometric growth. In C++, `std::vector` (#5) is the production-grade templated realization of a dynamic array.",
  "tags": [
    "Linear",
    "Contiguous",
    "Resizable",
    "Amortized O(1)",
    "Cache-Friendly"
  ],
  "intro": {
    "what": "A dynamic array is a resizable linear structure backed by a **contiguous heap buffer**. It tracks both logical `size` (stored elements) and allocated `capacity` (total slots), automatically growing into a larger buffer whenever `size == capacity`.",
    "purpose": "To combine the `O(1)` random access and cache friendliness of arrays with the flexibility of growing and shrinking dynamically at runtime.",
    "whyDeveloped": "Static arrays force programmers to guess a maximum size upfront—either wasting memory or overflowing. Dynamic arrays remove that ceiling while preserving contiguous storage.",
    "problemSolved": "Avoids overflow errors and eliminates `O(n)` copying on *every* append (which growing by `+1` slot would cause) by using geometric growth (typically `2x` or `1.5x`).",
    "whereUsed": [
      "Default growable list in most languages (`std::vector`, Python `list`, JS `Array`, Java `ArrayList`)",
      "Storing log batches, query results, and parsed tokens of unknown length",
      "Adjacency lists in graph algorithms and backing storage for binary heaps",
      "Memory pools and dynamic string builders"
    ],
    "whenToUse": [
      "The number of elements is unknown upfront and grows dynamically",
      "Most mutations happen at the back (`push_back` / `pop_back`)",
      "Fast `O(1)` random access and cache-efficient iteration are required"
    ],
    "whenToAvoid": [
      "Hard real-time systems cannot tolerate occasional `O(n)` reallocation spikes",
      "Pointers/references into the buffer must never invalidate on append",
      "Heavy insertions or deletions occur at the front or middle"
    ]
  },
  "internalWorking": {
    "overview": "A dynamic array object holds a small fixed header `{data*, size, capacity}` pointing to a heap block. When an append finds `size == capacity`, it allocates a new block of size `max(1, capacity * 2)`, copies/moves existing elements, frees the old block, and updates `data` and `capacity`.",
    "memoryLayout": "The header sits on the stack (typically 24 bytes on 64-bit). All elements sit contiguously inside one heap allocation; slots `[size .. capacity - 1]` are pre-allocated spare capacity.",
    "organization": "Elements `[0 .. size - 1]` are active and packed tightly without gaps. Spare capacity absorbs future appends with zero allocation until exhausted.",
    "accessMechanism": "Identical to static arrays: `data[i]` computes `data + i * sizeof(T)` in `O(1)`. **Important:** reallocation moves elements to a new address, invalidating all prior pointers, references, and iterators.",
    "properties": [
      "Geometric growth (`2x` factor): total copies across `n` appends is `< 2n`, giving **amortized `O(1)`** append",
      "Optional shrinking (e.g., halve when `size <= capacity / 4`) prevents thrashing at the `1/2` boundary",
      "Space overhead is bounded by a constant factor (at most `2x` to `4x` when shrinking)",
      "Preserves full spatial cache locality between reallocations"
    ],
    "allocation": "Uses heap allocation (`new[]` / `delete[]`). Calling `reserve(expected)` upfront pre-allocates capacity once and avoids intermediate copies completely.",
    "pointersRefs": "Internally stores a raw pointer `data`. Any operation that triggers reallocation invalidates existing element pointers/references; non-reallocating inserts/deletes invalidate pointers at and after the modified index.",
    "diagram": "Before push_back(50):  size=4, cap=4  (FULL!)\nHeader: { data: 0x2000, size: 4, cap: 4 }\nHeap @0x2000: [ 10 ][ 20 ][ 30 ][ 40 ]\n\nReallocate -> new block of cap = 8 @0x4000, copy 4 elements, delete[] 0x2000\n\nAfter push_back(50):   size=5, cap=8\nHeader: { data: 0x4000, size: 5, cap: 8 }\nHeap @0x4000: [ 10 ][ 20 ][ 30 ][ 40 ][ 50 ][  - ][  - ][  - ]\n                                             ^--- spare capacity absorbs next 3 appends"
  },
  "crud": {
    "create": {
      "summary": "Initialize an empty header with optional initial capacity on the heap.",
      "details": [
        "Default creation starts with `cap = 4` (or `0` lazy allocation) and `size = 0` in `O(1)`.",
        "Calling `reserve(n)` allocates `n` slots upfront so subsequent appends never reallocate."
      ]
    },
    "read": {
      "summary": "Read by index in `O(1)` with bounds check, or search sequentially in `O(n)`.",
      "details": [
        "Index access validates `index < sz` and computes `data + index` directly.",
        "Binary search works in `O(log n)` when elements are maintained in sorted order."
      ]
    },
    "update": {
      "summary": "Modify an element in place by index (`O(1)`) or by searching for a target value (`O(n)`).",
      "details": [
        "Never triggers reallocation or invalidates pointers because `size` does not change."
      ]
    },
    "deleteOp": {
      "summary": "Remove an element, shift trailing items left, decrement `size`, and optionally shrink when load drops to `<= 25%`.",
      "details": [
        "Deleting the last element (`pop_back`) is `O(1)` amortized.",
        "Shrinking only at `sz <= cap / 4` (halving to `cap / 2`) avoids alternating grow/shrink thrashing."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "DynamicArray arr(2)",
        "state": "size=0, cap=2, []"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "insert(10..50)",
        "state": "grow 2->4 on 30, 4->8 on 50 -> [10, 20, 30, 40, 50], size=5, cap=8"
      },
      {
        "step": "3. Read & search",
        "operation": "read(2), search(40)",
        "state": "arr[2]=30, index(40)=3"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "[10, 20, 35, 40, 50], size=5, cap=8"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "shift left -> [10, 35, 40, 50], size=4, cap=8"
      },
      {
        "step": "6. Display final",
        "operation": "display()",
        "state": "[10, 35, 40, 50] (size=4, cap=8)"
      }
    ],
    "specialCases": {
      "summary": "Dynamic arrays trade occasional copy spikes and pointer invalidation for amortized `O(1)` growth.",
      "limitations": [
        {
          "title": "Worst-Case O(n) Reallocation Spike",
          "explanation": "Even though appends are amortized `O(1)`, the specific append that hits `size == capacity` copies all `n` elements.",
          "workaround": "Pre-allocate with `reserve(expectedSize)` when an upper bound is roughly known.",
          "complexity": "O(n) spike"
        },
        {
          "title": "Iterator & Pointer Invalidation",
          "explanation": "Reallocation moves the entire buffer to a new heap address, turning previously saved pointers into dangling pointers.",
          "workaround": "Store integer indices instead of raw pointers across mutating operations, or use `std::deque`/`std::list`.",
          "complexity": "Correctness risk"
        },
        {
          "title": "Shrink Thrashing",
          "explanation": "If shrinking occurred immediately at `size == capacity / 2`, alternating push/pop at that boundary would reallocate on every single call (`O(n)` each).",
          "workaround": "Shrink only at `size <= capacity / 4` (hysteresis) and keep a minimum capacity floor.",
          "complexity": "O(1) amortized"
        },
        {
          "title": "Unused Spare Capacity",
          "explanation": "After growing from `n` to `2n`, nearly half the allocated bytes may sit idle.",
          "workaround": "Call `shrinkToFit()` once all insertions finish to release excess memory.",
          "complexity": "O(n) copy"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nvoid display(int arr[], int n, int cap) {\n    cout << \"[ \";\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << \"] (size=\" << n << \", cap=\" << cap << \")\\n\";\n}\n\nvoid grow(int* &arr, int n, int &cap) {\n    int newCap = cap * 2;\n    int *temp = new int[newCap];\n    for (int i = 0; i < n; i++) temp[i] = arr[i];\n    delete[] arr;\n    arr = temp;\n    cap = newCap;\n}\n\nvoid pushBack(int* &arr, int &n, int &cap, int val) {\n    if (n == cap) grow(arr, n, cap);\n    arr[n++] = val;\n}\n\nvoid insertAt(int* &arr, int &n, int &cap, int pos, int val) {\n    if (pos < 0 || pos > n) {\n        cout << \"Invalid insert position\\n\";\n        return;\n    }\n    if (n == cap) grow(arr, n, cap);\n    for (int i = n; i > pos; i--) arr[i] = arr[i - 1];\n    arr[pos] = val;\n    n++;\n}\n\nint search(int arr[], int n, int key) {\n    for (int i = 0; i < n; i++) {\n        if (arr[i] == key) return i;\n    }\n    return -1;\n}\n\nvoid updateAt(int arr[], int n, int pos, int val) {\n    if (pos < 0 || pos >= n) {\n        cout << \"Invalid update position\\n\";\n        return;\n    }\n    arr[pos] = val;\n}\n\nvoid deleteAt(int arr[], int &n, int pos) {\n    if (n == 0 || pos < 0 || pos >= n) {\n        cout << \"Invalid delete position\\n\";\n        return;\n    }\n    for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];\n    n--;\n}\n\nint main() {\n    int cap = 2, n = 0;\n    int *arr = new int[cap];\n\n    for (int val = 10; val <= 50; val += 10) {\n        pushBack(arr, n, cap, val);\n    }\n    cout << \"After pushBack 10..50: \";\n    display(arr, n, cap);\n\n    insertAt(arr, n, cap, 2, 25);\n    cout << \"After insert 25 at 2: \";\n    display(arr, n, cap);\n\n    cout << \"Search 40 -> index \" << search(arr, n, 40) << \"\\n\";\n\n    updateAt(arr, n, 0, 15);\n    cout << \"After update index 0 to 15: \";\n    display(arr, n, cap);\n\n    deleteAt(arr, n, 3);\n    cout << \"After delete index 3: \";\n    display(arr, n, cap);\n\n    delete[] arr;\n    return 0;\n}",
    "scratchOutput": "After pushBack 10..50: [ 10 20 30 40 50 ] (size=5, cap=8)\nAfter insert 25 at 2: [ 10 20 25 30 40 50 ] (size=6, cap=8)\nSearch 40 -> index 4\nAfter update index 0 to 15: [ 15 20 25 30 40 50 ] (size=6, cap=8)\nAfter delete index 3: [ 15 20 25 40 50 ] (size=5, cap=8)",
    "codeSections": [
      {
        "title": "Heap Growth with grow()",
        "explanation": "When `size` hits `cap`, `grow()` allocates a new array of size `2 * cap`, copies elements over, frees the old block with `delete[]`, and updates `arr`."
      },
      {
        "title": "Append & Insert",
        "explanation": "`pushBack()` appends at the end, resizing only when full. `insertAt()` validates `pos`, grows if needed, and shifts trailing elements right."
      },
      {
        "title": "Search, Update & Delete",
        "explanation": "`search()` scans linearly, `updateAt()` modifies an element in O(1), and `deleteAt()` shifts elements left to remove an item."
      },
      {
        "title": "Memory Cleanup",
        "explanation": "Because the array lives on the heap (`new int[cap]`), `main()` calls `delete[] arr;` before exiting to avoid a memory leak."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<T>",
    "stlNote": "`std::vector<T>` (in `<vector>`) is the standard C++17 dynamic array implementation. It automatically manages heap growth (commonly `1.5x` on MSVC or `2x` on GCC/libstdc++), exception-safe moves, and RAII cleanup.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> arr;\n    for (int val = 10; val <= 50; val += 10) {\n        arr.push_back(val);\n    }\n    cout << \"Initial: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"(size=\" << arr.size() << \", cap=\" << arr.capacity() << \")\\n\";\n\n    arr.insert(arr.begin() + 2, 25);\n    auto it = find(arr.begin(), arr.end(), 40);\n    if (it != arr.end()) {\n        cout << \"Found 40 at index \" << (it - arr.begin()) << \"\\n\";\n    }\n\n    arr[0] = 15;\n    arr.erase(arr.begin() + 3);\n    cout << \"After edits: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    arr.pop_back();\n    cout << \"After pop_back: \";\n    for (int x : arr) cout << x << \" \";\n    cout << \"\\n\";\n\n    return 0;\n}",
    "stlOutput": "Initial: 10 20 30 40 50 (size=5, cap=8)\nFound 40 at index 4\nAfter edits: 15 20 25 40 50 \nAfter pop_back: 15 20 25 40 ",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::vector<int> vec;` starts empty with zero heap allocation on most implementations."
      },
      {
        "aspect": "Growth Control",
        "detail": "`reserve(n)` avoids reallocations; `shrink_to_fit()` requests releasing unused capacity."
      },
      {
        "aspect": "Amortized Append",
        "detail": "`push_back(x)` and `emplace_back(...)` append in amortized `O(1)` time."
      },
      {
        "aspect": "Deletion",
        "detail": "`erase(it)` shifts trailing elements left in `O(n)`; `pop_back()` removes the last element in `O(1)`."
      },
      {
        "aspect": "Erase-Remove Idiom",
        "detail": "`vec.erase(std::remove(vec.begin(), vec.end(), val), vec.end())` deletes all matching values in one `O(n)` pass."
      }
    ],
    "codeGuide": {
      "problem": "Build a resizable dynamic array on the heap that doubles its capacity automatically when full.",
      "approach": [
        "Track pointer `arr`, current count `n`, and allocated capacity `cap` (starting at 2).",
        "Double `cap` in `grow()` whenever `n == cap` by allocating a bigger array, copying, and freeing the old one.",
        "Provide pushBack, insertAt, search, updateAt, deleteAt, and free the heap array with `delete[]`."
      ],
      "explanation": [
        {
          "line": "int *temp = new int[newCap];",
          "note": "Allocates a new heap block twice as large."
        },
        {
          "line": "delete[] arr; arr = temp;",
          "note": "Frees the old memory and redirects arr to the new block."
        },
        {
          "line": "if (n == cap) grow(arr, n, cap);",
          "note": "Triggers automatic resizing only when the buffer is full."
        },
        {
          "line": "arr[n++] = val;",
          "note": "Appends at the end and increments size in one step."
        },
        {
          "line": "for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];",
          "note": "Shifts elements left after deletion."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "cap = 2, n = 0."
        },
        {
          "step": "2. Push 10, 20, 30, 40, 50",
          "detail": "Grows 2 -> 4 when pushing 30, and 4 -> 8 when pushing 50. Result: [10,20,30,40,50], cap = 8."
        },
        {
          "step": "3. Insert(2, 25)",
          "detail": "Result: [10,20,25,30,40,50], n = 6, cap = 8."
        },
        {
          "step": "4. Search(40)",
          "detail": "Finds 40 at index 4."
        },
        {
          "step": "5. Update(0, 15) & Delete(3)",
          "detail": "Replaces 10 with 15, then removes 30 -> [15,20,25,40,50], n = 5."
        }
      ],
      "timeComplexity": "Amortized `pushBack` is O(1) because doubling happens rarely; a single resize copy is O(n). Random read/update is O(1), and insert/delete/search take O(n). Space is O(n)."
    },
    "stlGuide": {
      "problem": "Use `std::vector` to manage a dynamic array automatically without manual `new[]` or `delete[]`.",
      "approach": [
        "Append elements `10..50` with `push_back()` and inspect `size()` and `capacity()`.",
        "Insert at index 2 with `insert()`, search with `find()`, and update directly with `[]`.",
        "Remove elements using `erase()` and `pop_back()`."
      ],
      "explanation": [
        {
          "line": "arr.push_back(val);",
          "note": "Appends to the end and grows capacity automatically."
        },
        {
          "line": "arr.size(), arr.capacity()",
          "note": "Shows active count vs. currently reserved memory slots."
        },
        {
          "line": "arr.insert(arr.begin() + 2, 25);",
          "note": "Inserts 25 at index 2, shifting later items right."
        },
        {
          "line": "arr.erase(arr.begin() + 3);",
          "note": "Deletes index 3, shifting later items left."
        },
        {
          "line": "arr.pop_back();",
          "note": "Removes the last element in O(1)."
        }
      ],
      "dryRun": [
        {
          "step": "1. Push 10..50",
          "detail": "arr = [10, 20, 30, 40, 50], size = 5."
        },
        {
          "step": "2. Insert(2, 25)",
          "detail": "arr = [10, 20, 25, 30, 40, 50]."
        },
        {
          "step": "3. Find(40)",
          "detail": "Located at index 4."
        },
        {
          "step": "4. Update & Erase",
          "detail": "arr[0] = 15, erase index 3 (30) -> [15, 20, 25, 40, 50]."
        },
        {
          "step": "5. pop_back()",
          "detail": "Removes 50 -> [15, 20, 25, 40]."
        }
      ],
      "timeComplexity": "`push_back` is amortized O(1) and `pop_back`/index access are O(1). `insert`, `erase`, and `find` take O(n). Space is O(n)."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Empty array is `O(1)`; allocating and initializing `n` slots takes `O(n)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(1)*",
        "why": "Back append is amortized `O(1)` (`O(n)` on resize). Front/middle insert is always `O(n)` due to shifting."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan when unsorted; `O(log n)` with binary search when sorted."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct base-plus-offset arithmetic in contiguous memory."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "In-place overwrite by index (`O(n)` if searching by value first)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`pop_back()` is `O(1)` amortized; erasing front/middle shifts up to `n - 1` elements left."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear cache-friendly scan across `[0 .. size-1]`."
      }
    ],
    "note": "`*` denotes amortized cost over a sequence of appends/deletions using geometric growth (`2x`) and hysteresis shrinking (`1/4`)."
  },
  "practicalUses": {
    "realWorld": [
      "JSON/CSV parsers collecting rows before total count is known",
      "Game engines maintaining dynamic lists of active entities and particles",
      "Database query engines buffering result sets before pagination"
    ],
    "programming": [
      "Default sequence container in C++ (`std::vector`), Python (`list`), Java (`ArrayList`), Rust (`Vec`)",
      "Batching network packets or log events before flushing to disk"
    ],
    "competitive": [
      "Graph adjacency lists (`vector<vector<int>> adj(n)`)",
      "Storing primes from Sieve of Eratosthenes and collected answers",
      "Stack simulation (`push_back` / `pop_back`) with random-access inspection"
    ],
    "interviews": [
      "Amortized analysis proof (aggregate/accounting/potential method)",
      "Implementing a custom dynamic array with copy/move semantics",
      "Intervals merging, dynamic prefix lists, and stack-via-array problems"
    ],
    "algorithms": [
      "Amortized Doubling Strategy",
      "Timsort / Introsort over contiguous buffers",
      "Dynamic Programming state tables",
      "Two-pointer & Sliding Window algorithms"
    ],
    "problems": [
      "Design Dynamic Array / Resizable Vector",
      "Merge Intervals",
      "Spiral Matrix output collector",
      "Subsets / Permutations result accumulation"
    ]
  }
});
