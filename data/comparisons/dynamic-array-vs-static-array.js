window.DSA_REGISTER_COMP({
  "id": "dynamic-array-vs-static-array",
  "title": "Dynamic Array vs Static Array",
  "leftName": "Dynamic Array",
  "rightName": "Static Array",
  "summary": "Both store elements contiguously for O(1) indexed access, but dynamic arrays resize automatically on the heap with amortized O(1) append, whereas static arrays have a compile-time fixed capacity with zero reallocation overhead.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Contiguous heap-allocated buffer managed via pointer, size, and capacity fields.",
      "right": "Contiguous fixed-size block allocated on the stack (local), static storage (global), or inline inside a struct."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Access: O(1). Unsorted search: O(n). Sorted search: O(log n).",
      "right": "Access: O(1). Unsorted search: O(n). Sorted search: O(log n)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "End: O(1) amortized append (O(n) on resize), O(1) pop_back. Middle/front: O(n) shift.",
      "right": "Cannot grow or shrink beyond fixed size N; logical insert/delete shifts elements in O(n) within preallocated bounds."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Small header (ptr + size + capacity, typically 24 bytes on 64-bit) plus spare reserved capacity (up to ~2x current size).",
      "right": "Zero metadata overhead — exact size is N * sizeof(T) known at compile time."
    },
    {
      "aspect": "Cache Locality",
      "left": "Excellent — contiguous element buffer yields sequential cache hits (one extra pointer indirection to reach buffer).",
      "right": "Excellent — contiguous inline storage with zero indirection and predictable stack/struct offsets."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Construct empty or reserve(n); append with push_back in amortized O(1) as capacity doubles.",
      "right": "Declare fixed size N at compile time; populate slots directly in O(1) per slot (no dynamic allocation)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "O(1) via operator[] or bounds-checked at().",
      "right": "O(1) via operator[] or bounds-checked at() with no pointer dereference overhead."
    },
    {
      "aspect": "CRUD — Update",
      "left": "O(1) in-place mutation at index i.",
      "right": "O(1) in-place mutation at index i."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "pop_back() is O(1); erase in middle shifts in O(n). Memory is typically retained until shrink_to_fit() or destruction.",
      "right": "Cannot physically deallocate individual slots; overwrite with sentinel or swap-with-last and track logical length."
    },
    {
      "aspect": "Practical Applications",
      "left": "General-purpose collections, growing buffers, graph adjacency lists, DP tables of runtime size n, parsed input lists.",
      "right": "Fixed-size math vectors (Vec3, RGBA), lookup tables (char[256] frequency arrays), embedded/real-time systems, packet headers."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::vector<T> (and std::string for chars).",
      "right": "std::array<T, N> (preferred) or raw C array T arr[N]."
    }
  ],
  "leftPros": [
    "Adapts automatically to unknown or changing input sizes at runtime.",
    "Amortized O(1) push_back via geometric growth (1.5x or 2x factor).",
    "Avoids stack overflow risk for large datasets because storage lives on the heap.",
    "Supports reserve() to pre-allocate exact capacity and eliminate reallocations."
  ],
  "leftCons": [
    "Reallocation copies/moves all elements (O(n) latency spike) and invalidates pointers, references, and iterators.",
    "Extra heap allocation overhead and unused slack capacity (wasted memory).",
    "One extra pointer indirection when embedded inside another object."
  ],
  "rightPros": [
    "Zero heap allocation, zero fragmentation, and deterministic real-time latency.",
    "Exact memory footprint with zero header or slack-capacity overhead.",
    "Size is part of the type system — compiler can unroll loops and optimize aggressively.",
    "No pointer/iterator invalidation because storage never moves."
  ],
  "rightCons": [
    "Capacity N must be known at compile time and cannot grow at runtime.",
    "Large local static arrays can trigger stack overflow.",
    "Over-allocating wastes memory; under-allocating causes truncation or overflow bugs."
  ],
  "chooseLeft": [
    "The number of elements is only known at runtime or changes over time.",
    "The array may be large (hundreds of KB or MB) and should live on the heap rather than the stack.",
    "You need standard dynamic operations like push_back, resize, insert, and erase."
  ],
  "chooseRight": [
    "Size is small and fixed at compile time (e.g., 26 letters, 4 directions, 3D coordinates).",
    "You are in latency-critical, embedded, or kernel code where heap allocation is forbidden.",
    "You want maximum inline locality inside a struct or tight inner loop with zero metadata overhead."
  ],
  "practicalNote": "Use std::array<T, N> when N is a small compile-time constant (like frequency[26] or dr[4]) and std::vector<T> everywhere else. Calling v.reserve(n) before a known-size push_back loop gives you std::vector's safety with zero reallocation spikes."
});
