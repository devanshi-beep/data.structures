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
    "scratchCode": "#include <cstddef>\n#include <iostream>\n#include <stdexcept>\n\n// Resizable contiguous array using 2x geometric growth and 1/4 hysteresis shrink.\nclass DynamicArray {\nprivate:\n    int* data;\n    std::size_t sz;\n    std::size_t cap;\n\n    void resize(std::size_t newCap) {\n        if (newCap < sz) {\n            newCap = sz;\n        }\n        int* newData = (newCap > 0) ? new int[newCap]() : nullptr;\n        for (std::size_t i = 0; i < sz; ++i) {\n            newData[i] = data[i];\n        }\n        delete[] data;\n        data = newData;\n        cap = newCap;\n    }\n\npublic:\n    explicit DynamicArray(std::size_t initialCap = 2)\n        : data(nullptr), sz(0), cap(initialCap) {\n        if (cap > 0) {\n            data = new int[cap]();\n        }\n    }\n\n    DynamicArray(const DynamicArray& other)\n        : data(other.cap > 0 ? new int[other.cap]() : nullptr),\n          sz(other.sz),\n          cap(other.cap) {\n        for (std::size_t i = 0; i < sz; ++i) {\n            data[i] = other.data[i];\n        }\n    }\n\n    DynamicArray& operator=(const DynamicArray& other) {\n        if (this == &other) {\n            return *this;\n        }\n        int* newData = (other.cap > 0) ? new int[other.cap]() : nullptr;\n        for (std::size_t i = 0; i < other.sz; ++i) {\n            newData[i] = other.data[i];\n        }\n        delete[] data;\n        data = newData;\n        sz = other.sz;\n        cap = other.cap;\n        return *this;\n    }\n\n    ~DynamicArray() {\n        delete[] data;\n    }\n\n    // CREATE / populate from array\n    void create(const int* values, std::size_t count) {\n        if (count > cap) {\n            resize(count);\n        }\n        for (std::size_t i = 0; i < count; ++i) {\n            data[i] = values[i];\n        }\n        sz = count;\n    }\n\n    // INSERT at end (amortized O(1))\n    void insert(int value) {\n        if (sz == cap) {\n            std::size_t newCap = (cap == 0) ? 1 : cap * 2;\n            std::cout << \"  [grow] capacity \" << cap << \" -> \" << newCap << \"\\n\";\n            resize(newCap);\n        }\n        data[sz++] = value;\n    }\n\n    // INSERT at arbitrary index [0..sz]\n    void insertAt(std::size_t index, int value) {\n        if (index > sz) {\n            throw std::out_of_range(\"Insert index out of bounds\");\n        }\n        if (sz == cap) {\n            resize((cap == 0) ? 1 : cap * 2);\n        }\n        for (std::size_t i = sz; i > index; --i) {\n            data[i] = data[i - 1];\n        }\n        data[index] = value;\n        ++sz;\n    }\n\n    // READ element at index\n    int read(std::size_t index) const {\n        if (index >= sz) {\n            throw std::out_of_range(\"Read index out of bounds\");\n        }\n        return data[index];\n    }\n\n    // SEARCH first occurrence\n    int search(int target) const {\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (data[i] == target) {\n                return static_cast<int>(i);\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE by index\n    void update(std::size_t index, int newValue) {\n        if (index >= sz) {\n            throw std::out_of_range(\"Update index out of bounds\");\n        }\n        data[index] = newValue;\n    }\n\n    // UPDATE first occurrence of oldValue\n    bool updateValue(int oldValue, int newValue) {\n        int idx = search(oldValue);\n        if (idx == -1) {\n            return false;\n        }\n        data[idx] = newValue;\n        return true;\n    }\n\n    // DELETE first occurrence with optional shrink hysteresis\n    bool deleteElement(int target) {\n        int idx = search(target);\n        if (idx == -1) {\n            return false;\n        }\n        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {\n            data[i] = data[i + 1];\n        }\n        --sz;\n        if (cap > 4 && sz * 4 <= cap) {\n            resize(cap / 2);\n        }\n        return true;\n    }\n\n    std::size_t size() const { return sz; }\n    std::size_t capacity() const { return cap; }\n\n    void display(const char* label = \"DynamicArray\") const {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << data[i];\n        }\n        std::cout << \"] (size=\" << sz << \", cap=\" << cap << \")\\n\";\n    }\n};\n\nint main() {\n    DynamicArray arr(2);\n    arr.display(\"Initial\");\n\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        arr.insert(v);\n    }\n    arr.display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << arr.read(2) << \"\\n\";\n    std::cout << \"Search 40: index \" << arr.search(40) << \"\\n\";\n\n    arr.updateValue(30, 35);\n    arr.display(\"After Update 30->35\");\n\n    arr.deleteElement(20);\n    arr.display(\"After Delete 20\");\n\n    arr.display(\"Final\");\n    return 0;\n}\n",
    "scratchOutput": "Initial [] (size=0, cap=2)\n  [grow] capacity 2 -> 4\n  [grow] capacity 4 -> 8\nAfter Insert [10, 20, 30, 40, 50] (size=5, cap=8)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5, cap=8)\nAfter Delete 20 [10, 35, 40, 50] (size=4, cap=8)\nFinal [10, 35, 40, 50] (size=4, cap=8)",
    "codeSections": [
      {
        "title": "resize() Helper",
        "explanation": "Allocates a fresh buffer, copies `[0..sz-1]`, frees the old block, and swaps the pointer. Allocates before freeing for exception safety."
      },
      {
        "title": "Geometric Growth in insert()",
        "explanation": "Doubles `cap` whenever `sz == cap` (`2 -> 4 -> 8`). Across `n` appends, total element copies remain `< 2n`, proving amortized `O(1)` append."
      },
      {
        "title": "Rule of Three Ownership",
        "explanation": "Handles empty (`cap == 0`) arrays cleanly during copy construction, self-assignment-safe copy assignment, and destruction."
      },
      {
        "title": "Hysteresis Shrink on Delete",
        "explanation": "Shifts trailing elements left and halves capacity only when `cap > 4 && sz * 4 <= cap` (25% full), preventing grow/shrink thrashing."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<T>",
    "stlNote": "`std::vector<T>` (in `<vector>`) is the standard C++17 dynamic array implementation. It automatically manages heap growth (commonly `1.5x` on MSVC or `2x` on GCC/libstdc++), exception-safe moves, and RAII cleanup.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> vec;\n    vec.reserve(2); // start with capacity 2 to observe growth\n\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int v : vals) {\n        vec.push_back(v);\n    }\n\n    auto display = [&](const char* label) {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < vec.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << vec[i];\n        }\n        std::cout << \"] (size=\" << vec.size() << \", cap=\" << vec.capacity() << \")\\n\";\n    };\n\n    display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << vec.at(2) << \"\\n\";\n    auto it = std::find(vec.begin(), vec.end(), 40);\n    if (it != vec.end()) {\n        std::cout << \"Search 40: index \" << (it - vec.begin()) << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    auto upd = std::find(vec.begin(), vec.end(), 30);\n    if (upd != vec.end()) {\n        *upd = 35;\n    }\n    display(\"After Update 30->35\");\n\n    // Delete 20\n    auto del = std::find(vec.begin(), vec.end(), 20);\n    if (del != vec.end()) {\n        vec.erase(del);\n    }\n    display(\"Final\");\n\n    return 0;\n}\n",
    "stlOutput": "After Insert [10, 20, 30, 40, 50] (size=5, cap=8)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5, cap=8)\nFinal [10, 35, 40, 50] (size=4, cap=8)",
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
    ]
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
