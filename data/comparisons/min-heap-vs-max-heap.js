window.DSA_REGISTER_COMP({
  "id": "min-heap-vs-max-heap",
  "title": "Min Heap vs Max Heap",
  "leftName": "Min Heap",
  "rightName": "Max Heap",
  "summary": "Min heaps and max heaps share identical complete-binary-tree structure and O(log n) complexities, differing only in their ordering comparator: a min heap keeps the smallest element at the root, while a max heap keeps the largest element at the root.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Complete binary tree packed in a contiguous array; parent(i) = (i-1)/2, children = 2i+1, 2i+2. Invariant: A[parent] <= A[child].",
      "right": "Identical complete binary tree packed in a contiguous array. Invariant: A[parent] >= A[child]."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Find min (root): O(1). Find max: O(n) (lies among leaves). Arbitrary search: O(n).",
      "right": "Find max (root): O(1). Find min: O(n) (lies among leaves). Arbitrary search: O(n)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Push: O(log n). Pop min: O(log n). Build heap (Floyd's heapify): O(n). Arbitrary delete: O(n) to find (O(log n) with index map).",
      "right": "Push: O(log n). Pop max: O(log n). Build heap (Floyd's heapify): O(n). Arbitrary delete: O(n) to find (O(log n) with index map)."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "Zero child/parent pointer overhead — only the underlying dynamic array buffer.",
      "right": "Zero child/parent pointer overhead — only the underlying dynamic array buffer."
    },
    {
      "aspect": "Cache Locality",
      "left": "Good for an implicit tree (array-backed); linear heapify scans are cache-friendly, though deep sift steps jump by powers of 2.",
      "right": "Identical cache behavior to min heap."
    },
    {
      "aspect": "CRUD — Create",
      "left": "push(x) appends at end and sifts up while x < parent in O(log n). Bulk build via bottom-up heapify in O(n).",
      "right": "push(x) appends at end and sifts up while x > parent in O(log n). Bulk build via bottom-up heapify in O(n)."
    },
    {
      "aspect": "CRUD — Read",
      "left": "top() returns the global minimum at index 0 in O(1); other elements are only partially ordered.",
      "right": "top() returns the global maximum at index 0 in O(1); other elements are only partially ordered."
    },
    {
      "aspect": "CRUD — Update",
      "left": "decrease-key sifts up O(log n); increase-key sifts down O(log n) (requires tracking element index; STL uses lazy re-push).",
      "right": "increase-key sifts up O(log n); decrease-key sifts down O(log n) (requires tracking element index; STL uses lazy re-push)."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "pop() replaces root with last element, shrinks array, and sifts down choosing the smaller child in O(log n).",
      "right": "pop() replaces root with last element, shrinks array, and sifts down choosing the larger child in O(log n)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Dijkstra's shortest path, Prim's MST, A*, Huffman coding, merge K sorted lists, event simulation, finding K LARGEST elements.",
      "right": "Heapsort (ascending in-place), scheduling highest-priority tasks, finding K SMALLEST elements, lower half of running median (two-heap pattern)."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::priority_queue<T, std::vector<T>, std::greater<T>>.",
      "right": "std::priority_queue<T> (uses std::less<T> by default) or std::make_heap/push_heap/pop_heap."
    }
  ],
  "leftPros": [
    "Instant O(1) retrieval of the smallest element / earliest timestamp / shortest distance.",
    "Ideal for keeping the K largest elements in O(n log K) time and O(K) space (evict the smallest of the K).",
    "Powers classic greedy graph algorithms (Dijkstra, Prim, Huffman)."
  ],
  "leftCons": [
    "Finding the maximum requires scanning all ~n/2 leaf nodes in O(n).",
    "C++ std::priority_queue requires verbose comparator template args (std::greater<T>) to create a min heap."
  ],
  "rightPros": [
    "Instant O(1) retrieval of the largest element / highest priority.",
    "Default in C++ STL std::priority_queue<T> with zero extra comparator boilerplate.",
    "Ideal for keeping the K smallest elements in O(n log K) time and O(K) space, and for ascending in-place heapsort."
  ],
  "rightCons": [
    "Finding the minimum requires scanning all ~n/2 leaf nodes in O(n).",
    "Not suitable when you need both min and max in O(1) (use std::multiset or two heaps with lazy deletion)."
  ],
  "chooseLeft": [
    "You repeatedly extract the smallest distance, cost, or earliest deadline (Dijkstra, Prim, Huffman, merge K sorted lists).",
    "You want the K LARGEST elements from a stream (maintain a min heap of size K so top() is the eviction threshold).",
    "It serves as the upper half in the two-heap running-median algorithm."
  ],
  "chooseRight": [
    "You repeatedly extract the highest priority, profit, or largest value (task scheduler, greedy max profit).",
    "You want the K SMALLEST elements from a stream (maintain a max heap of size K so top() is the eviction threshold).",
    "It serves as the lower half in the two-heap running-median algorithm, or for ascending in-place heapsort."
  ],
  "practicalNote": "Classic interview rule of thumb (easy to flip under pressure!): to find the K LARGEST elements, use a MIN heap of size K (kick out the smallest). To find the K SMALLEST elements, use a MAX heap of size K (kick out the largest). And remember C++'s priority_queue comparator is inverted relative to std::sort: std::greater<T> makes a MIN heap."
});
