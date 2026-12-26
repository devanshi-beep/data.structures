window.DSA_REGISTER_DS({
  "id": "vectors",
  "num": 5,
  "category": "A",
  "title": "Vectors",
  "shortDesc": "A generic, type-safe C++ container abstraction over a dynamic array providing iterators, RAII, and capacity control.",
  "parentRelationship": "Standard C++ realization of Dynamic Arrays (#2) built atop contiguous Arrays (#1). Differs from a raw dynamic array by adding generic templating (`Vector<T>`), Rule-of-Five move semantics, iterator support, and explicit capacity management (`reserve`, `shrink_to_fit`).",
  "tags": [
    "Linear",
    "Generic",
    "Contiguous",
    "STL-Core",
    "RAII"
  ],
  "intro": {
    "what": "In C++ (and Rust/Java terminology), a **Vector** is a generic, RAII-managed contiguous sequence container (`std::vector<T>`) that automatically allocates, grows, moves, and destroys elements of any copyable or movable type `T`.",
    "purpose": "To provide the safest, fastest default collection in C++—combining array-speed memory layout with automatic memory management, bounds-checked access, move semantics, and full iterator compatibility.",
    "whyDeveloped": "Raw `new[]`/`delete[]` dynamic arrays frequently leaked memory, broke on exceptions, lacked generic type safety, and didn't integrate with generic algorithms (`std::sort`, `std::find`). Vectors encapsulate all of those invariants behind a tiny 3-pointer/size header.",
    "problemSolved": "Eliminates manual memory management bugs, double-frees, and boilerplate resizing code while letting generic algorithms operate seamlessly over contiguous data via random-access iterators.",
    "whereUsed": [
      "Default sequence container in almost every modern C++ codebase (per C++ Core Guidelines)",
      "Game engines, compilers (AST node lists), physics solvers, and UI layout trees",
      "Buffer pools passed directly to C/GPU APIs via `.data()` and `.size()`"
    ],
    "whenToUse": [
      "As your **default choice** whenever you need a growable list of elements in C++",
      "When cache locality, contiguous C-API interoperability, and amortized `O(1)` tail appends matter",
      "When sorting, binary searching, or iterating frequently"
    ],
    "whenToAvoid": [
      "When pointers/references/iterators to elements must stay valid across insertions (`std::list` or `std::deque` instead)",
      "When frequent `push_front` / `pop_front` operations are needed (`std::deque` instead)",
      "Note: avoid `std::vector<bool>` (a bit-packed specialization that does not return real `bool&` references)"
    ]
  },
  "internalWorking": {
    "overview": "A vector object is typically just 24 bytes (three 8-byte pointers on 64-bit platforms): `begin_ptr`, `end_ptr` (size boundary), and `cap_ptr` (capacity boundary). Equivalently, `{data*, size, capacity}`.",
    "memoryLayout": "All elements of type `T` sit back-to-back in a single heap allocation. Random-access iterators (`begin()`, `end()`) are thin wrappers around raw `T*` pointers.",
    "organization": "`[0 .. size-1]` holds live constructed objects; `[size .. capacity-1]` holds allocated spare slots waiting for `push_back` / `emplace_back`.",
    "accessMechanism": "`operator[](i)` executes `*(data + i)` with zero bounds check (`O(1)`). `at(i)` checks `i < size` first and throws `std::out_of_range` if invalid.",
    "properties": [
      "Rule of Five: destructor, deep copy ctor/assignment, and `O(1)` pointer-stealing move ctor/assignment",
      "Strong exception safety on reallocation when `T`'s move constructor is `noexcept`",
      "Full random-access iterator category: supports `it + k`, `it2 - it1`, `std::sort`, and range-based `for`",
      "Direct C interoperability via `.data()`"
    ],
    "allocation": "Allocates lazily on first insertion (`cap = 0` initially), then grows geometrically (`2x` in libstdc++/GCC, `1.5x` in MSVC). `reserve(n)` pre-allocates once; `shrink_to_fit()` releases excess memory.",
    "pointersRefs": "Move construction steals `data`, `sz`, and `cap` in `O(1)` and nulls out the source vector so its destructor is a safe no-op.",
    "diagram": "Stack object (24 bytes)              Heap buffer (contiguous T objects)\n+------------------+                 +----+----+----+----+----+----+----+----+\n| data:   0x5000 --+---------------> | 10 | 20 | 30 | 40 | 50 | -- | -- | -- |\n| size:   5        |                 +----+----+----+----+----+----+----+----+\n| cap:    8        |                   ^                        ^              ^\n+------------------+                 begin()                  end()      cap_end()\n\nMove(v2 = std::move(v1)): steals pointer 0x5000 in O(1); v1 becomes {nullptr, 0, 0}."
  },
  "crud": {
    "create": {
      "summary": "Construct an empty `Vector<T>` (`O(1)`, zero heap allocation) or reserve/fill `n` elements (`O(n)`).",
      "details": [
        "Move constructor transfers ownership in `O(1)` without copying any elements.",
        "Always guard `size` and `capacity` invariants across copy and move operations."
      ]
    },
    "read": {
      "summary": "Access via `at(i)` (checked) or `operator[](i)` (unchecked) in `O(1)`, or search with linear scan / iterators.",
      "details": [
        "`front()` and `back()` provide `O(1)` access to endpoints.",
        "`begin()` and `end()` support range-based `for (const auto& x : v)` and every `<algorithm>` utility."
      ]
    },
    "update": {
      "summary": "Modify an element in place via `at(i) = val` (`O(1)`) or after searching by value (`O(n)`).",
      "details": [
        "In-place updates never alter `size` or `capacity` and never invalidate iterators."
      ]
    },
    "deleteOp": {
      "summary": "Remove by shifting trailing elements left (`erase`), or pop from the end in `O(1)` (`pop_back`).",
      "details": [
        "Calling `clear()` sets `size = 0` without freeing capacity so future inserts reuse the buffer.",
        "Calling `shrinkToFit()` reallocates down to exact `size` to reclaim unused memory."
      ]
    },
    "dryRun": [
      {
        "step": "1. Create empty",
        "operation": "Vector<int> v",
        "state": "size=0, cap=0, data=nullptr"
      },
      {
        "step": "2. Insert 10, 20, 30, 40, 50",
        "operation": "reserve(4), push_back(10..50)",
        "state": "grows 4->8 on 50 -> [10, 20, 30, 40, 50]"
      },
      {
        "step": "3. Read & search",
        "operation": "read(2), search(40)",
        "state": "v[2]=30, index(40)=3"
      },
      {
        "step": "4. Update 30 to 35",
        "operation": "updateValue(30, 35)",
        "state": "[10, 20, 35, 40, 50], size=5, cap=8"
      },
      {
        "step": "5. Delete 20",
        "operation": "deleteElement(20)",
        "state": "[10, 35, 40, 50], size=4, cap=8"
      },
      {
        "step": "6. Display final",
        "operation": "shrinkToFit(), display()",
        "state": "[10, 35, 40, 50] (size=4, cap=4)"
      }
    ],
    "specialCases": {
      "summary": "Vectors shine in almost every workload, with a few classic C++ traps worth mastering.",
      "limitations": [
        {
          "title": "Dangling Iterator After push_back",
          "explanation": "Saving `int* p = &v[0];` or an iterator before `push_back()` can become dangling if the vector reallocates.",
          "workaround": "Re-fetch iterators after mutating calls, pre-allocate with `reserve()`, or store indices.",
          "complexity": "Undefined behavior"
        },
        {
          "title": "std::vector<bool> Proxy Trap",
          "explanation": "In C++, `std::vector<bool>` packs bits instead of storing `bool` bytes, so `auto& ref = v[0]` fails to compile.",
          "workaround": "Use `std::vector<char>` / `std::vector<uint8_t>` or `std::deque<bool>` when real references or byte speed are needed.",
          "complexity": "API caveat"
        },
        {
          "title": "erase() Inside a Loop",
          "explanation": "Erasing elements inside a loop by repeatedly calling `v.erase(it)` causes `O(n²)` total shifting and risks invalidating the loop iterator.",
          "workaround": "Use the Erase-Remove idiom (`v.erase(std::remove(...), v.end())`) for single-pass `O(n)` removal.",
          "complexity": "O(n²) -> O(n)"
        },
        {
          "title": "clear() Does Not Free Heap Memory",
          "explanation": "`v.clear()` resets `size` to `0` while keeping `capacity` allocated.",
          "workaround": "Call `v.shrink_to_fit()` (or swap with a temporary empty vector `std::vector<int>().swap(v)`) to release memory.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <cstddef>\n#include <iostream>\n#include <stdexcept>\n#include <utility>\n\n// Generic templated Vector<T> with Rule-of-Five move semantics and iterators.\ntemplate <typename T>\nclass Vector {\nprivate:\n    T* buf;\n    std::size_t sz;\n    std::size_t cap;\n\n    void reallocate(std::size_t newCap) {\n        T* next = (newCap > 0) ? new T[newCap]() : nullptr;\n        for (std::size_t i = 0; i < sz; ++i) {\n            next[i] = std::move(buf[i]);\n        }\n        delete[] buf;\n        buf = next;\n        cap = newCap;\n    }\n\npublic:\n    Vector() : buf(nullptr), sz(0), cap(0) {}\n\n    explicit Vector(std::size_t count, const T& value = T())\n        : buf(count > 0 ? new T[count]() : nullptr), sz(count), cap(count) {\n        for (std::size_t i = 0; i < sz; ++i) {\n            buf[i] = value;\n        }\n    }\n\n    // Rule of Five: Copy constructor\n    Vector(const Vector& other)\n        : buf(other.cap > 0 ? new T[other.cap]() : nullptr),\n          sz(other.sz),\n          cap(other.cap) {\n        for (std::size_t i = 0; i < sz; ++i) {\n            buf[i] = other.buf[i];\n        }\n    }\n\n    // Rule of Five: Copy assignment\n    Vector& operator=(const Vector& other) {\n        if (this == &other) {\n            return *this;\n        }\n        T* next = (other.cap > 0) ? new T[other.cap]() : nullptr;\n        for (std::size_t i = 0; i < other.sz; ++i) {\n            next[i] = other.buf[i];\n        }\n        delete[] buf;\n        buf = next;\n        sz = other.sz;\n        cap = other.cap;\n        return *this;\n    }\n\n    // Rule of Five: Move constructor (O(1) ownership transfer)\n    Vector(Vector&& other) noexcept\n        : buf(other.buf), sz(other.sz), cap(other.cap) {\n        other.buf = nullptr;\n        other.sz = 0;\n        other.cap = 0;\n    }\n\n    // Rule of Five: Move assignment\n    Vector& operator=(Vector&& other) noexcept {\n        if (this == &other) {\n            return *this;\n        }\n        delete[] buf;\n        buf = other.buf;\n        sz = other.sz;\n        cap = other.cap;\n        other.buf = nullptr;\n        other.sz = 0;\n        other.cap = 0;\n        return *this;\n    }\n\n    ~Vector() {\n        delete[] buf;\n    }\n\n    // Capacity management\n    void reserve(std::size_t newCap) {\n        if (newCap > cap) {\n            reallocate(newCap);\n        }\n    }\n\n    void shrinkToFit() {\n        if (cap > sz) {\n            reallocate(sz);\n        }\n    }\n\n    // CREATE / append element (amortized O(1))\n    void insert(const T& value) {\n        if (sz == cap) {\n            reallocate(cap == 0 ? 1 : cap * 2);\n        }\n        buf[sz++] = value;\n    }\n\n    // READ with bounds checking\n    const T& read(std::size_t index) const {\n        if (index >= sz) {\n            throw std::out_of_range(\"Vector::read index out of bounds\");\n        }\n        return buf[index];\n    }\n\n    T& operator[](std::size_t index) { return buf[index]; }\n    const T& operator[](std::size_t index) const { return buf[index]; }\n\n    // SEARCH value linearly\n    int search(const T& target) const {\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (buf[i] == target) {\n                return static_cast<int>(i);\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE by index\n    void update(std::size_t index, const T& newValue) {\n        if (index >= sz) {\n            throw std::out_of_range(\"Vector::update index out of bounds\");\n        }\n        buf[index] = newValue;\n    }\n\n    // UPDATE first matching value\n    bool updateValue(const T& oldValue, const T& newValue) {\n        int idx = search(oldValue);\n        if (idx == -1) {\n            return false;\n        }\n        buf[idx] = newValue;\n        return true;\n    }\n\n    // DELETE first occurrence by shifting left\n    bool deleteElement(const T& target) {\n        int idx = search(target);\n        if (idx == -1) {\n            return false;\n        }\n        for (std::size_t i = static_cast<std::size_t>(idx); i + 1 < sz; ++i) {\n            buf[i] = std::move(buf[i + 1]);\n        }\n        --sz;\n        return true;\n    }\n\n    // Raw pointer iterators enable range-based for loops\n    T* begin() { return buf; }\n    T* end() { return buf + sz; }\n    const T* begin() const { return buf; }\n    const T* end() const { return buf + sz; }\n\n    std::size_t size() const { return sz; }\n    std::size_t capacity() const { return cap; }\n    bool empty() const { return sz == 0; }\n\n    void display(const char* label = \"Vector\") const {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < sz; ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << buf[i];\n        }\n        std::cout << \"] (size=\" << sz << \", cap=\" << cap << \")\\n\";\n    }\n};\n\nint main() {\n    Vector<int> v;\n    v.reserve(4);\n    v.display(\"Initial\");\n\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int x : vals) {\n        v.insert(x);\n    }\n    v.display(\"After Insert\");\n\n    std::cout << \"Read index 2: \" << v.read(2) << \"\\n\";\n    std::cout << \"Search 40: index \" << v.search(40) << \"\\n\";\n\n    v.updateValue(30, 35);\n    v.display(\"After Update 30->35\");\n\n    v.deleteElement(20);\n    v.display(\"After Delete 20\");\n\n    v.shrinkToFit();\n    v.display(\"After shrinkToFit\");\n\n    // Demonstrate O(1) move ownership transfer\n    Vector<int> moved = std::move(v);\n    std::cout << \"Moved-from size: \" << v.size() << \"\\n\";\n    moved.display(\"Final (moved)\");\n    return 0;\n}\n",
    "scratchOutput": "Initial [] (size=0, cap=4)\nAfter Insert [10, 20, 30, 40, 50] (size=5, cap=8)\nRead index 2: 30\nSearch 40: index 3\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5, cap=8)\nAfter Delete 20 [10, 35, 40, 50] (size=4, cap=8)\nAfter shrinkToFit [10, 35, 40, 50] (size=4, cap=4)\nMoved-from size: 0\nFinal (moved) [10, 35, 40, 50] (size=4, cap=4)",
    "codeSections": [
      {
        "title": "Generic Template & Rule of Five",
        "explanation": "`Vector<T>` works for arbitrary default-constructible types and implements copy + `noexcept` move constructors and assignments for `O(1)` transfers."
      },
      {
        "title": "Explicit Capacity API",
        "explanation": "`reserve(n)` eliminates intermediate reallocations when size is known; `shrinkToFit()` reallocates down to exact `sz` to reclaim memory."
      },
      {
        "title": "Raw-Pointer Iterators",
        "explanation": "Exposing `begin()` and `end()` enables standard range-based `for` loops and `<algorithm>` compatibility with zero overhead."
      },
      {
        "title": "Move-Aware Reallocation & Deletion",
        "explanation": "`reallocate()` and `deleteElement()` move elements with `std::move` rather than copying unnecessarily."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<T>",
    "stlNote": "`std::vector<T>` (in `<vector>`) uses placement new and raw allocator memory (`operator new` / `std::allocator`) so it does **not** require `T` to be default-constructible when reserving capacity.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> v;\n    v.reserve(4);\n\n    // Insert 10, 20, 30, 40, 50 (emplace_back constructs in place)\n    v.emplace_back(10);\n    v.emplace_back(20);\n    v.emplace_back(30);\n    v.emplace_back(40);\n    v.emplace_back(50);\n\n    auto display = [&](const char* label) {\n        std::cout << label << \" [\";\n        for (std::size_t i = 0; i < v.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << v[i];\n        }\n        std::cout << \"] (size=\" << v.size() << \", cap=\" << v.capacity() << \")\\n\";\n    };\n\n    display(\"After Insert\");\n\n    // Read & Search\n    std::cout << \"Read index 2: \" << v.at(2) << \" (front=\" << v.front() << \", back=\" << v.back() << \")\\n\";\n    auto it = std::find(v.begin(), v.end(), 40);\n    if (it != v.end()) {\n        std::cout << \"Search 40: index \" << (it - v.begin()) << \"\\n\";\n    }\n\n    // Update 30 -> 35\n    std::replace(v.begin(), v.end(), 30, 35);\n    display(\"After Update 30->35\");\n\n    // Delete 20 via Erase-Remove idiom\n    v.erase(std::remove(v.begin(), v.end(), 20), v.end());\n    v.shrink_to_fit();\n    display(\"Final\");\n\n    return 0;\n}\n",
    "stlOutput": "After Insert [10, 20, 30, 40, 50] (size=5, cap=8)\nRead index 2: 30 (front=10, back=50)\nSearch 40: index 3\nAfter Update 30->35 [10, 20, 35, 40, 50] (size=5, cap=8)\nFinal [10, 35, 40, 50] (size=4, cap=4)",
    "stlHighlights": [
      {
        "aspect": "Declaration",
        "detail": "`std::vector<int> v;` or `std::vector<int> v(n, initVal);` or initializer list `{10, 20, 30}`."
      },
      {
        "aspect": "In-Place Insert",
        "detail": "`emplace_back(args...)` constructs `T` directly inside spare capacity without creating a temporary."
      },
      {
        "aspect": "Endpoints & Raw Ptr",
        "detail": "`front()`, `back()`, and `data()` all run in `O(1)`."
      },
      {
        "aspect": "Bulk Update/Delete",
        "detail": "`std::replace` updates all matching elements; Erase-Remove deletes all matching elements in `O(n)`."
      },
      {
        "aspect": "Iterator Category",
        "detail": "Contiguous / random-access iterator (`it + k` is `O(1)`)."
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
        "why": "Empty vector or move-construction is `O(1)`; filling/copying `n` items takes `O(n)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(1)*",
        "why": "`push_back` / `emplace_back` is amortized `O(1)`. Inserting at front/middle shifts up to `n` items."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear via `std::find` (`O(log n)` via `std::lower_bound` if sorted)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct pointer arithmetic via `[]` or bounds-checked `at()`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`v[i] = x` is `O(1)`; `std::replace` scans all `n` items."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`pop_back()` is `O(1)`; `erase(it)` shifts trailing elements left."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Sequential cache-friendly iteration across raw contiguous storage."
      }
    ],
    "note": "`*` indicates amortized complexity. With `reserve(n)` beforehand, `n` consecutive `push_back` calls perform zero reallocations and strictly `O(1)` work each."
  },
  "practicalUses": {
    "realWorld": [
      "Core collection in game engines (ECS component arrays), CAD, and audio DSP",
      "Passing vertex/pixel arrays directly to OpenGL, Vulkan, or C libraries via `.data()`"
    ],
    "programming": [
      "Default C++ return value for multi-item functions (benefiting from NRVO/move semantics)",
      "Fast sorting and binary search using `<algorithm>` over contiguous memory"
    ],
    "competitive": [
      "Storing test cases, queries, edges, adjacency lists, and DP states",
      "Coordinate compression (`sort` + `unique` + `erase` + `lower_bound`)"
    ],
    "interviews": [
      "Designing `MyVector<T>` with Rule of Five & exception safety",
      "Explaining `push_back` vs `emplace_back`, `size` vs `capacity`, and iterator invalidation"
    ],
    "algorithms": [
      "Introsort (`std::sort`)",
      "Lower/Upper Bound Binary Search",
      "Erase-Remove Idiom",
      "Coordinate Compression"
    ],
    "problems": [
      "Design a Generic Dynamic Vector",
      "Sort Colors / Partition",
      "3Sum (sort + two pointers)",
      "Top K Frequent Elements (bucket vector)"
    ]
  }
});
