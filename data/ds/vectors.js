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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Vector {\n    int *data;\n    int sz;\n    int cap;\n};\n\nvoid init(Vector &v, int startCap) {\n    v.data = new int[startCap];\n    v.sz = 0;\n    v.cap = startCap;\n}\n\nvoid reserve(Vector &v, int newCap) {\n    if (newCap <= v.cap) return;\n    int *temp = new int[newCap];\n    for (int i = 0; i < v.sz; i++) temp[i] = v.data[i];\n    delete[] v.data;\n    v.data = temp;\n    v.cap = newCap;\n}\n\nvoid pushBack(Vector &v, int val) {\n    if (v.sz == v.cap) reserve(v, v.cap * 2);\n    v.data[v.sz++] = val;\n}\n\nvoid popBack(Vector &v) {\n    if (v.sz == 0) return;\n    v.sz--;\n}\n\nint search(Vector &v, int key) {\n    for (int i = 0; i < v.sz; i++) {\n        if (v.data[i] == key) return i;\n    }\n    return -1;\n}\n\nvoid update(Vector &v, int pos, int val) {\n    if (pos < 0 || pos >= v.sz) {\n        cout << \"Invalid index\\n\";\n        return;\n    }\n    v.data[pos] = val;\n}\n\nvoid eraseAt(Vector &v, int pos) {\n    if (pos < 0 || pos >= v.sz) {\n        cout << \"Invalid index\\n\";\n        return;\n    }\n    for (int i = pos; i < v.sz - 1; i++) v.data[i] = v.data[i + 1];\n    v.sz--;\n}\n\nvoid display(Vector &v) {\n    cout << \"[ \";\n    for (int i = 0; i < v.sz; i++) cout << v.data[i] << \" \";\n    cout << \"] (sz=\" << v.sz << \", cap=\" << v.cap << \")\\n\";\n}\n\nvoid freeVec(Vector &v) {\n    delete[] v.data;\n    v.data = nullptr;\n    v.sz = 0;\n    v.cap = 0;\n}\n\nint main() {\n    Vector v;\n    init(v, 2);\n\n    for (int x = 10; x <= 50; x += 10) pushBack(v, x);\n    cout << \"Initial: \";\n    display(v);\n    cout << \"front=\" << v.data[0] << \", back=\" << v.data[v.sz - 1] << \"\\n\";\n\n    cout << \"Search 30 -> index \" << search(v, 30) << \"\\n\";\n\n    update(v, 2, 35);\n    cout << \"After update index 2 to 35: \";\n    display(v);\n\n    eraseAt(v, 1);\n    cout << \"After erase index 1: \";\n    display(v);\n\n    popBack(v);\n    cout << \"After popBack: \";\n    display(v);\n\n    freeVec(v);\n    return 0;\n}",
    "scratchOutput": "Initial: [ 10 20 30 40 50 ] (sz=5, cap=8)\nfront=10, back=50\nSearch 30 -> index 2\nAfter update index 2 to 35: [ 10 20 35 40 50 ] (sz=5, cap=8)\nAfter erase index 1: [ 10 35 40 50 ] (sz=4, cap=8)\nAfter popBack: [ 10 35 40 ] (sz=3, cap=8)",
    "codeSections": [
      {
        "title": "Vector Struct & Init",
        "explanation": "`struct Vector` bundles the heap pointer `data`, active count `sz`, and capacity `cap`. `init()` allocates the starting buffer and `freeVec()` releases it."
      },
      {
        "title": "reserve(), pushBack() & popBack()",
        "explanation": "`reserve()` grows capacity by allocating a bigger block and copying elements. `pushBack()` doubles capacity when full; `popBack()` decrements `sz` in O(1)."
      },
      {
        "title": "Search, Update & Erase",
        "explanation": "`search()` performs a linear scan, `update()` writes at a valid index in O(1), and `eraseAt()` shifts remaining items left."
      },
      {
        "title": "Inspection & Cleanup",
        "explanation": "`display()` prints elements alongside `sz` and `cap`, and `freeVec()` frees heap memory and resets fields safely."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<T>",
    "stlNote": "`std::vector<T>` (in `<vector>`) uses placement new and raw allocator memory (`operator new` / `std::allocator`) so it does **not** require `T` to be default-constructible when reserving capacity.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {10, 20, 30, 40, 50};\n    cout << \"front=\" << v.front() << \", back=\" << v.back()\n         << \", size=\" << v.size() << \", cap=\" << v.capacity() << \"\\n\";\n\n    v.push_back(60);\n    v.pop_back();\n\n    replace(v.begin(), v.end(), 30, 35);\n    cout << \"After replace 30->35: \";\n    for (int x : v) cout << x << \" \";\n    cout << \"\\n\";\n\n    v.erase(remove(v.begin(), v.end(), 20), v.end());\n    cout << \"After remove 20: \";\n    for (int x : v) cout << x << \" \";\n    cout << \"\\n\";\n\n    return 0;\n}",
    "stlOutput": "front=10, back=50, size=5, cap=5\nAfter replace 30->35: 10 20 35 40 50 \nAfter remove 20: 10 35 40 50 ",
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
    ],
    "codeGuide": {
      "problem": "Implement a simple C++ `Vector` struct with automatic resizing, push/pop, search, update, and erase operations.",
      "approach": [
        "Group `data`, `sz`, and `cap` inside `struct Vector`.",
        "Use `reserve()` to grow the heap buffer whenever `sz == cap` during `pushBack()`.",
        "Support `popBack`, `search`, `update`, `eraseAt`, and clean up with `freeVec()`."
      ],
      "explanation": [
        {
          "line": "struct Vector { int *data; int sz; int cap; };",
          "note": "Mirrors the three core fields stored inside `std::vector`."
        },
        {
          "line": "if (newCap <= v.cap) return;",
          "note": "`reserve()` only allocates when the requested capacity is larger."
        },
        {
          "line": "if (v.sz == v.cap) reserve(v, v.cap * 2);",
          "note": "Doubles capacity for amortized O(1) appends."
        },
        {
          "line": "void popBack(Vector &v) { if (v.sz == 0) return; v.sz--; }",
          "note": "Logical removal from the end takes O(1) without freeing memory."
        },
        {
          "line": "delete[] v.data; v.data = nullptr;",
          "note": "Frees heap buffer and prevents dangling pointer bugs."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init & Push",
          "detail": "cap starts at 2, grows 2 -> 4 -> 8 while pushing 10,20,30,40,50."
        },
        {
          "step": "2. Endpoints & Search",
          "detail": "front = 10, back = 50; 30 found at index 2."
        },
        {
          "step": "3. Update(2, 35)",
          "detail": "Vector becomes [10, 20, 35, 40, 50]."
        },
        {
          "step": "4. Erase(1)",
          "detail": "Removes 20 -> [10, 35, 40, 50], sz = 4."
        },
        {
          "step": "5. popBack()",
          "detail": "Removes 50 -> [10, 35, 40], sz = 3, cap = 8."
        }
      ],
      "timeComplexity": "`pushBack` is amortized O(1); `popBack` and `update` are O(1); `reserve`, `search`, and `eraseAt` are O(n). Space is O(n)."
    },
    "stlGuide": {
      "problem": "Demonstrate `std::vector` endpoints, capacity, bulk value replacement, and erase-remove deletion.",
      "approach": [
        "Initialize `vector<int> v = {10, 20, 30, 40, 50}` and print `front`, `back`, `size`, and `capacity`.",
        "Add/remove at the tail with `push_back()` and `pop_back()`.",
        "Use `std::replace` to update matching values and the erase-remove idiom to delete values."
      ],
      "explanation": [
        {
          "line": "v.front(), v.back()",
          "note": "Access first and last elements directly in O(1)."
        },
        {
          "line": "v.push_back(60); v.pop_back();",
          "note": "Appends and pops from the back in (amortized) O(1)."
        },
        {
          "line": "replace(v.begin(), v.end(), 30, 35);",
          "note": "Replaces every occurrence of 30 with 35."
        },
        {
          "line": "v.erase(remove(v.begin(), v.end(), 20), v.end());",
          "note": "Removes all 20s in a single O(n) pass."
        }
      ],
      "dryRun": [
        {
          "step": "1. Init",
          "detail": "v = [10,20,30,40,50], front=10, back=50, size=5."
        },
        {
          "step": "2. Push & Pop",
          "detail": "Pushes 60 then pops 60 -> [10,20,30,40,50]."
        },
        {
          "step": "3. Replace",
          "detail": "30 becomes 35 -> [10,20,35,40,50]."
        },
        {
          "step": "4. Erase-Remove",
          "detail": "Deletes 20 -> [10,35,40,50]."
        }
      ],
      "timeComplexity": "`front`, `back`, and `pop_back` are O(1); `push_back` is amortized O(1); `replace` and erase-remove are O(n). Space is O(n)."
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
