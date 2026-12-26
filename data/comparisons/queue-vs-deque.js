window.DSA_REGISTER_COMP({
  "id": "queue-vs-deque",
  "title": "Queue vs Deque",
  "leftName": "Queue",
  "rightName": "Deque",
  "summary": "A queue restricts insertion to the back and removal to the front (strict FIFO), whereas a deque (double-ended queue) generalizes it by supporting O(1) push, pop, and often random access at both ends.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Adapter container over std::deque (chunked array) or circular buffer / linked list.",
      "right": "Chunked array of fixed-size contiguous blocks indexed by a central pointer map (std::deque), or circular buffer / doubly linked list."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Front/back: O(1). Indexed access: not supported. Search: O(n).",
      "right": "Front/back: O(1). Random access by index (in array-backed deque like std::deque): O(1). Search: O(n)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "push_back: O(1) amortized. pop_front: O(1). No push_front or pop_back.",
      "right": "push_front, push_back, pop_front, pop_back: all O(1) amortized. Middle insert/erase: O(n)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Usually identical to its underlying std::deque (small adapter wrapper, zero extra fields).",
      "right": "Higher initial overhead than std::vector due to chunk map and fixed block allocations (e.g., 512 bytes–4 KB per block)."
    },
    {
      "aspect": "Cache Locality",
      "left": "Good when backed by std::deque or circular buffer; poor with std::list.",
      "right": "Good within each contiguous block, with one extra indirection across block boundaries (slightly slower than std::vector)."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Enqueue only at the back via push() in O(1).",
      "right": "Insert at either end via push_front() or push_back() in O(1); middle insert is O(n)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "Inspect only front() and back() in O(1); no iterators or indexing.",
      "right": "Inspect front(), back(), operator[i], at(i) in O(1), plus full random-access iteration."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Only front() and back() can be mutated directly.",
      "right": "Any element can be updated in O(1) via dq[i] = val or iterators."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Dequeue only from the front via pop() in O(1).",
      "right": "Remove from either end via pop_front() or pop_back() in O(1); middle erase is O(n)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Standard BFS, Kahn's topological sort, FIFO producer-consumer buffers, task scheduling.",
      "right": "Sliding window maximum/minimum (monotonic deque), 0-1 BFS, palindrome checking, work-stealing schedulers, undo/redo history with bounded size."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::queue<T, Container = std::deque<T>>.",
      "right": "std::deque<T>."
    }
  ],
  "leftPros": [
    "Enforces strict FIFO semantics at the type level — prevents accidental misuse of the wrong end.",
    "Clearer API intent for readers and maintainers (push, pop, front, back).",
    "Minimal interface makes invariants easy to reason about in concurrent or protocol code."
  ],
  "leftCons": [
    "Cannot push to the front or pop from the back (breaks 0-1 BFS and monotonic window algorithms).",
    "No iteration or random-access indexing without draining the queue."
  ],
  "rightPros": [
    "O(1) insertion and deletion at both front and back.",
    "Supports O(1) random access and full random-access iterators (in std::deque).",
    "Can act as a stack, a queue, or a double-ended sliding window simultaneously.",
    "push_front/push_back never invalidate pointers/references to existing elements (unlike std::vector reallocations)."
  ],
  "rightCons": [
    "Wider interface does not enforce FIFO discipline automatically.",
    "Slightly slower traversal and higher memory footprint than a contiguous std::vector or simple ring buffer.",
    "Non-contiguous blocks mean &dq[0] cannot be passed to C APIs expecting a flat buffer."
  ],
  "chooseLeft": [
    "Your algorithm strictly needs FIFO ordering (standard BFS, job queues, message passing).",
    "You want the compiler to enforce that callers only enqueue at the back and dequeue from the front."
  ],
  "chooseRight": [
    "You need O(1) operations on both ends: 0-1 BFS (push 0-weight edges to front, 1-weight edges to back).",
    "You are implementing a monotonic deque for sliding window max/min or DP optimizations.",
    "You need a queue whose elements you can also iterate over or index into without popping.",
    "You want pointer/reference stability on growth at either end without std::list's per-node overhead."
  ],
  "practicalNote": "In C++, std::queue is just a thin FIFO wrapper around std::deque. Use std::queue to communicate strict FIFO intent; switch to std::deque immediately when you recognize 0-1 BFS, sliding window max/min (monotonic deque), or need to inspect/iterate elements."
});
