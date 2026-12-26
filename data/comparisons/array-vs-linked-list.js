window.DSA_REGISTER_COMP({
  "id": "array-vs-linked-list",
  "title": "Array vs Linked List",
  "leftName": "Array",
  "rightName": "Linked List",
  "summary": "Arrays store elements in contiguous memory for O(1) random access and superior cache locality, whereas linked lists chain heap-allocated nodes via pointers to enable O(1) insertion and deletion at known positions without shifting elements.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Contiguous block of memory; element i sits at base + i * sizeof(T).",
      "right": "Non-contiguous heap-allocated nodes linked via next (and prev for doubly linked) pointers."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Access: O(1) by index. Unsorted search: O(n). Sorted search (binary search): O(log n).",
      "right": "Access by index: O(n) traversal. Search (sorted or unsorted): O(n) because binary search requires random access."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Beginning/middle: O(n) due to shifting. End: O(1) amortized (dynamic) or fixed-size overwrite.",
      "right": "Head (or given node pointer): O(1). Tail: O(1) with tail pointer (doubly linked for delete), O(n) otherwise. By index: O(n) to reach position."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Zero per-element pointer overhead; dynamic arrays may reserve extra spare capacity (typically up to 2x).",
      "right": "1 pointer per node (singly: +8 bytes on 64-bit) or 2 pointers (doubly: +16 bytes) plus allocator metadata per node."
    },
    {
      "aspect": "Cache Locality",
      "left": "Excellent — spatial locality leverages CPU cache lines and hardware prefetching.",
      "right": "Poor — nodes are scattered across the heap, causing frequent cache misses and pointer chasing."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Allocate a block up front (or push_back amortized O(1) for dynamic arrays); inserting in the middle shifts elements O(n).",
      "right": "Allocate a single node on the heap and relink pointers in O(1) once the insertion point is known."
    },
    {
      "aspect": "CRUD — Read",
      "left": "Direct O(1) indexed lookup; O(n) sequential scan (very fast in practice due to caching).",
      "right": "Sequential O(n) walk from head (or tail in doubly linked list) following pointers."
    },
    {
      "aspect": "CRUD — Update",
      "left": "O(1) in-place overwrite via arr[i] = val.",
      "right": "O(1) if you already hold the node pointer/iterator; O(n) if locating by index or value first."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "End: O(1). Beginning/middle: O(n) shift left to keep memory contiguous.",
      "right": "O(1) pointer bypass + free at head or given node/iterator (singly linked needs predecessor pointer)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Dynamic buffers, lookup tables, matrices, sorting, binary search, heaps, hash table buckets, CPU-bound scans.",
      "right": "LRU cache (with hash map), free lists, undo/redo chains, OS scheduler queues, splice-heavy containers where iterator stability is critical."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::array<T, N> (fixed) and std::vector<T> (dynamic).",
      "right": "std::forward_list<T> (singly linked) and std::list<T> (doubly linked)."
    }
  ],
  "leftPros": [
    "O(1) random access by index and O(log n) binary search when sorted.",
    "Minimal memory overhead — no per-element pointer storage.",
    "Outstanding CPU cache locality makes linear iteration dramatically faster than linked lists.",
    "Simple index arithmetic works cleanly with SIMD vectorization and memory-mapped I/O."
  ],
  "leftCons": [
    "O(n) insertion and deletion at the beginning or middle due to element shifting.",
    "Dynamic resizing can invalidate existing pointers, references, and iterators.",
    "Requires a single contiguous chunk of memory, which can fail under severe fragmentation for huge arrays."
  ],
  "rightPros": [
    "O(1) insertion, deletion, and splicing when holding an iterator/pointer to the target node.",
    "No reallocation or bulk copying — grows one node at a time as needed.",
    "References and iterators to unaffected nodes remain valid across insertions and deletions."
  ],
  "rightCons": [
    "No O(1) random access; reaching the k-th element takes O(k) pointer hops.",
    "High memory overhead from pointers and per-node heap allocation headers (especially bad for small T).",
    "Poor cache locality causes cache misses on nearly every node traversal."
  ],
  "chooseLeft": [
    "You need fast indexed lookups, binary search, or cache-friendly sequential scans.",
    "Most insertions and deletions happen at the end (or the collection is mostly static).",
    "Elements are small primitives or structs where pointer overhead would double or triple memory usage.",
    "You are unsure which to pick in C++ — std::vector is the right default 95% of the time."
  ],
  "chooseRight": [
    "You frequently splice, insert, or erase in the middle using already-held iterators (e.g., LRU cache).",
    "Pointer/iterator stability across arbitrary insertions and deletions is a strict requirement.",
    "Individual element objects are very large or non-movable, making shifting or reallocation prohibitively expensive."
  ],
  "practicalNote": "Default to std::vector in C++ and dynamic arrays in interviews. Even for small-to-medium middle insertions, cache-friendly shifting of contiguous memory often beats linked-list traversal on modern CPUs. Reach for a linked list only when O(1) splice/erase with an existing node handle (like an LRU cache paired with an unordered_map) or strict iterator stability matters."
});
