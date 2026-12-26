window.DSA_REGISTER_COMP({
  "id": "stack-vs-queue",
  "title": "Stack vs Queue",
  "leftName": "Stack",
  "rightName": "Queue",
  "summary": "A stack enforces LIFO (Last-In, First-Out) access from a single end for backtracking and DFS, whereas a queue enforces FIFO (First-In, First-Out) access with enqueue at the back and dequeue at the front for fair scheduling and BFS.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Container adapter typically backed by a contiguous array/vector or chunked array (std::deque by default).",
      "right": "Container adapter typically backed by a circular buffer or chunked array (std::deque by default) or linked list."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Top access: O(1). Arbitrary access/search: O(n) (not directly supported by strict ADT).",
      "right": "Front/back access: O(1). Arbitrary access/search: O(n) (not directly supported by strict ADT)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "push (top): O(1) amortized. pop (top): O(1). Only one end is active.",
      "right": "push/enqueue (back): O(1) amortized. pop/dequeue (front): O(1). Two opposite ends are active."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Minimal; array/vector backing uses only contiguous capacity with zero node pointers.",
      "right": "Low with circular buffer or deque; linked-list backing adds 1 pointer per node. Deque allocates fixed-size chunks."
    },
    {
      "aspect": "Cache Locality",
      "left": "Very high when backed by std::vector (hot top lives in the same cache line); good with std::deque.",
      "right": "Good with circular array/std::deque; poor if backed by a singly linked list."
    },
    {
      "aspect": "CRUD — Create",
      "left": "push(x) places element at the top in O(1) (amortized if resizing).",
      "right": "push(x) / enqueue(x) appends element to the back in O(1) (amortized if resizing)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "top() peeks the most recently inserted element in O(1); middle elements are hidden.",
      "right": "front() peeks the oldest element (and back() peeks the newest) in O(1)."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Only top() is mutable directly; updating deeper elements requires popping into auxiliary storage.",
      "right": "Only front()/back() are directly accessible; modifying interior items breaks strict queue encapsulation."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "pop() removes the most recently pushed element from the top in O(1).",
      "right": "pop() / dequeue() removes the oldest element from the front in O(1)."
    },
    {
      "aspect": "Practical Applications",
      "left": "DFS, call stacks, expression parsing, balanced parentheses, monotonic stacks (next greater element), undo history.",
      "right": "BFS (shortest path in unweighted graphs), task/CPU scheduling, producer-consumer buffers, rate limiting, sliding-window streams."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::stack<T, Container = std::deque<T>> (often std::vector<T> for speed).",
      "right": "std::queue<T, Container = std::deque<T>> (cannot use std::vector due to missing pop_front)."
    }
  ],
  "leftPros": [
    "Naturally models nested structure, reversal, and backtracking.",
    "Trivial to implement on top of a dynamic array with optimal cache locality.",
    "Direct iterative replacement for recursion (eliminates call-stack overflow risk)."
  ],
  "leftCons": [
    "Cannot process elements in arrival order — risks starving older entries.",
    "No direct random access or iteration over interior elements via the strict interface."
  ],
  "rightPros": [
    "Guarantees fair first-come, first-served processing with zero starvation.",
    "Explores graphs level-by-level (BFS), guaranteeing shortest paths in unweighted graphs.",
    "Ideal decoupling buffer between asynchronous producers and consumers."
  ],
  "rightCons": [
    "Slightly more complex array implementation (requires circular wrap-around indices).",
    "Cannot naturally undo the most recent action or handle nested recursion.",
    "Cannot be backed by a naive std::vector without O(n) pop_front."
  ],
  "chooseLeft": [
    "You need LIFO order: undo history, matching delimiters, parsing expressions, or backtracking.",
    "You are implementing DFS, tree traversals iteratively, or monotonic stack problems.",
    "You want to convert deep recursion into an explicit heap-backed loop."
  ],
  "chooseRight": [
    "You need FIFO fairness: print queues, request pipelines, message brokers, or job schedulers.",
    "You are running BFS for minimum steps/edges or topological sort (Kahn's algorithm).",
    "You are buffering streaming data in arrival order."
  ],
  "practicalNote": "In graph algorithms, swap a stack for a queue and you literally turn DFS into BFS. In C++ competitive programming, prefer std::vector<T> as a manual stack (faster cache access than default std::deque), and use std::queue<T> for BFS."
});
