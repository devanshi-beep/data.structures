window.DSA_REGISTER_COMP({
  "id": "stack-vs-heap",
  "title": "Stack vs Heap",
  "leftName": "Stack (LIFO DS / Call Stack)",
  "rightName": "Heap (Binary Heap DS / Heap Memory)",
  "summary": "In data structures, a Stack provides O(1) LIFO access while a Binary Heap provides O(1) min/max peek and O(log n) priority extraction; in memory management, the Call Stack is fast, fixed-size LIFO function-frame memory while the Heap is large, dynamically allocated memory with manual/GC lifecycle.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Data structure: LIFO sequence (vector/deque). Memory region: contiguous, downward/upward-growing LIFO segment per thread managed by the CPU stack pointer.",
      "right": "Data structure: complete binary tree packed inside a contiguous array (parent at (i-1)/2). Memory region: large non-contiguous pool managed by malloc/free/new/delete (or GC)."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "DS — Top: O(1), Search: O(n). Call stack — Local var access: O(1) via fixed frame offset.",
      "right": "DS — Min/max peek: O(1), Arbitrary search: O(n). Heap memory — O(1) via pointer dereference (must hold pointer)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "DS — push/pop top: O(1). Call stack — frame alloc/free: O(1) single pointer bump.",
      "right": "DS — push/pop priority: O(log n), build heap (heapify): O(n). Heap memory — alloc/free: varies (free-list search, coalescing, occasional OS syscalls)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "DS: minimal (contiguous backing). Call stack: fixed per-thread limit (typically 1–8 MB); overflow causes stack overflow.",
      "right": "DS: zero child pointers (implicit array indices). Heap memory: allocator headers, alignment padding, and fragmentation overhead; limited by RAM/virtual memory."
    },
    {
      "aspect": "Cache Locality",
      "left": "DS: very high with vector backing. Call stack: excellent — active frames stay hot in L1 cache.",
      "right": "DS: good (array-backed, though sifting jumps across tree levels). Heap memory: variable/poor — allocations can be scattered, causing cache misses."
    },
    {
      "aspect": "CRUD — Create",
      "left": "DS: push(x) at top in O(1). Memory: declare local variable inside a function scope (automatic lifetime).",
      "right": "DS: push(x) appends to array and sifts up in O(log n). Memory: allocate dynamically with new / std::make_unique / malloc."
    },
    {
      "aspect": "CRUD — Read",
      "left": "DS: top() reads latest element in O(1). Memory: read local variable directly by name/offset.",
      "right": "DS: top() reads min or max root in O(1). Memory: read via pointer/reference (watch for dangling pointers)."
    },
    {
      "aspect": "CRUD — Update",
      "left": "DS: modify top() in O(1). Memory: mutate local variable in-place; destroyed when function returns.",
      "right": "DS: decrease/increase-key in O(log n) (requires index tracking; STL priority_queue uses lazy re-push). Memory: mutate object via pointer until freed."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "DS: pop() removes top in O(1). Memory: automatic O(1) unwinding on function return (LIFO order).",
      "right": "DS: pop() swaps root with last and sifts down in O(log n). Memory: explicit delete/free (or RAII/smart pointer/GC) — leaks if forgotten."
    },
    {
      "aspect": "Practical Applications",
      "left": "DS: DFS, backtracking, expression evaluation, undo stacks. Memory: function call frames, return addresses, small fixed-size local variables.",
      "right": "DS: Dijkstra's algorithm, Prim's MST, A*, top-k elements, task priority queues, median maintenance. Memory: large objects, dynamic containers, data outliving creating function."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "DS: std::stack<T>. Memory: automatic storage duration (local variables).",
      "right": "DS: std::priority_queue<T> (default max-heap) and <algorithm> heap helpers (make_heap, push_heap, pop_heap). Memory: new/delete, std::unique_ptr, std::shared_ptr."
    }
  ],
  "leftPros": [
    "Data structure: O(1) push, pop, and peek for LIFO workflows.",
    "Memory region: blazingly fast O(1) allocation/deallocation via stack pointer adjustment with zero fragmentation.",
    "Memory region: automatic deterministic cleanup (RAII) when scopes exit; no leaks possible."
  ],
  "leftCons": [
    "Data structure: cannot prioritize arbitrary elements or fetch min/max in O(1).",
    "Memory region: small fixed size (stack overflow on deep recursion or huge local arrays).",
    "Memory region: variables cannot outlive the function frame that created them."
  ],
  "rightPros": [
    "Data structure: O(1) min/max access and O(log n) insertion/extraction by priority, plus O(n) build.",
    "Memory region: grows up to available system RAM for huge objects and runtime-sized buffers.",
    "Memory region: objects can outlive the function scope where they were created and be shared across threads."
  ],
  "rightCons": [
    "Data structure: O(log n) push/pop (slower than stack's O(1)) and no O(log n) arbitrary search/delete.",
    "Memory region: slower allocation, fragmentation risk, and manual/RAII lifetime management bugs (leaks, use-after-free, double-free)."
  ],
  "chooseLeft": [
    "Algorithmic choice: you need pure LIFO order (DFS, parentheses matching, undo history).",
    "Memory choice: the object is small, fixed-size, and only needed within the current function call."
  ],
  "chooseRight": [
    "Algorithmic choice: you repeatedly need the smallest or largest item (Dijkstra, top-k, scheduling).",
    "Memory choice: the data is large, dynamically sized, or must persist after the creating function returns (prefer std::vector or std::unique_ptr over raw new/delete)."
  ],
  "practicalNote": "In interviews, first clarify which 'Stack vs Heap' is being asked! Data structures: Stack = LIFO (O(1) push/pop), Binary Heap = Priority Queue (O(1) top, O(log n) push/pop). Memory regions: Call Stack = fast, small, thread-local automatic frames; Heap = large, slower, dynamic lifetime memory. Always prefer RAII/smart pointers over raw new/delete in C++."
});
