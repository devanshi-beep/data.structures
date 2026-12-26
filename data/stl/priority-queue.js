window.DSA_REGISTER_STL({
  "id": "stl-priority-queue",
  "title": "std::priority_queue",
  "header": "<queue>",
  "underlying": "Binary Heap (Adapter over std::vector<T>)",
  "shortDesc": "A heap-based container adapter giving O(1) access to the highest-priority element (max-heap by default) and O(log N) push/pop.",
  "overview": "Defined in `<queue>`, `std::priority_queue<T, Container = std::vector<T>, Compare = std::less<T>>` maintains a **binary max-heap** inside a random-access container (`std::vector<T>` by default) using `std::push_heap`, `std::pop_heap`, and `std::make_heap`. The largest element (according to `Compare`) always sits at `top()`. **Crucial inversion rule:** comparator `a < b` puts the *larger* element on top (max-heap), so to create a **min-heap** use `std::priority_queue<int, std::vector<int>, std::greater<int>>`. Building from an existing iterator range uses `std::make_heap` in **O(N)** time rather than O(N log N).",
  "scratchVsStl": "Implementing a binary heap from scratch requires writing parent/child index math, `siftUp`, `siftDown`, and `heapify`. `std::priority_queue` gives you all of that cleanly and accepts custom comparator functors or lambdas. Its one classic limitation is lacking a `decrease_key` / arbitrary-erase method—in Dijkstra's algorithm, the standard idiom is **lazy deletion** (push updated pair and skip stale entries when popped).",
  "crud": {
    "create": "O(log N) via `push(val)` or `emplace(args...)`. Bulk-construct from iterators `(first, last)` in O(N) time via the range constructor.",
    "read": "O(1) access to the top (max or min) element via **`top()`** (returns `const T&`). Note: unlike `std::queue`, it uses `top()`, not `front()`. Check `size()` and `empty()`.",
    "update": "Direct mutation of `top()` is **forbidden** (`top()` returns `const T&`) because changing a key breaks the heap property. To update, pop the top and push the new value in O(log N), or use lazy deletion for arbitrary keys.",
    "deleteOp": "O(log N) removal of `top()` via `pop()` (returns `void`). No arbitrary delete or `clear()` method; reset with `pq = decltype(pq)();`."
  },
  "iterators": "**None.** Exposes no iterators because traversing internal array order is not sorted and mutating elements would violate the heap invariant.",
  "traversal": "Destructive sorted-order extraction: `while (!pq.empty()) { process(pq.top()); pq.pop(); }` runs in O(N log N) total (Heap Sort behavior).",
  "code": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\nusing namespace std;\n\nint main() {\n    // 1. Max-heap (largest element always on top)\n    priority_queue<int> maxPq;\n    maxPq.push(10);\n    maxPq.push(40);\n    maxPq.push(20);\n    maxPq.push(30);\n\n    // 2. Read highest priority element\n    cout << \"Max top: \" << maxPq.top() << \", Size: \" << maxPq.size() << \"\\n\";\n\n    // 3. Delete top and \"update\" by popping + pushing new value\n    maxPq.pop();      // removes 40\n    maxPq.push(25);   // insert replacement value\n\n    // 4. Traverse max-heap (descending order)\n    cout << \"Max-heap: \";\n    while (!maxPq.empty()) {\n        cout << maxPq.top() << \" \";\n        maxPq.pop();\n    }\n    cout << \"\\n\";\n\n    // 5. Min-heap (smallest element on top)\n    priority_queue<int, vector<int>, greater<int>> minPq;\n    for (int x : {40, 10, 30, 20}) minPq.push(x);\n    cout << \"Min-heap top: \" << minPq.top() << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Max top: 40, Size: 4\nMax-heap: 30 25 20 10 \nMin-heap top: 10",
  "codeGuide": {
    "problem": "Demonstrate max-heap and min-heap creation, peek, delete, pop-and-push update, and priority-order traversal with `std::priority_queue`.",
    "approach": [
      "Push `10, 40, 20, 30` into a default max-heap and inspect `top()`.",
      "Pop `40` and push `25` to simulate updating priority, then drain the heap to print in descending order.",
      "Declare a min-heap using `greater<int>` and inspect its smallest element."
    ],
    "explanation": [
      {
        "line": "priority_queue<int> maxPq;",
        "note": "Creates a max-heap where the largest element is always at `top()`."
      },
      {
        "line": "maxPq.top()",
        "note": "Reads the highest-priority element in O(1) without removing it."
      },
      {
        "line": "maxPq.pop(); maxPq.push(25);",
        "note": "Heaps cannot modify elements in place; pop the old item and push a new one."
      },
      {
        "line": "while (!maxPq.empty()) { ... maxPq.pop(); }",
        "note": "Prints all elements in sorted descending order while emptying the heap."
      },
      {
        "line": "priority_queue<int, vector<int>, greater<int>> minPq;",
        "note": "Standard syntax for a min-heap where the smallest element stays on top."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "Push `10, 40, 20, 30` -> `top=40`, `size=4`."
      },
      {
        "step": "2. Delete & Push",
        "detail": "Pop `40`, push `25` -> heap holds `{30, 25, 20, 10}`."
      },
      {
        "step": "3. Traverse",
        "detail": "Drain pops `30 25 20 10`."
      },
      {
        "step": "4. Min-heap",
        "detail": "After pushing `{40, 10, 30, 20}`, `minPq.top()` is `10`."
      }
    ],
    "timeComplexity": "`top()` is **O(1)**. `push()` and `pop()` are **O(log N)**; draining all elements takes **O(N log N)**."
  },
  "methods": [
    {
      "name": "push(x) / emplace(args...)",
      "purpose": "Inserts element and restores heap via `siftUp`.",
      "complexity": "O(log N)"
    },
    {
      "name": "pop()",
      "purpose": "Removes top element and restores heap via `siftDown` (returns `void`).",
      "complexity": "O(log N)"
    },
    {
      "name": "top()",
      "purpose": "Returns `const T&` to max (or min) element.",
      "complexity": "O(1)"
    },
    {
      "name": "empty() / size()",
      "purpose": "Checks emptiness or returns count.",
      "complexity": "O(1)"
    },
    {
      "name": "swap(other)",
      "purpose": "Swaps underlying container and comparator.",
      "complexity": "O(1)"
    },
    {
      "name": "Range constructor",
      "purpose": "Heapifies existing `[first, last)` via `make_heap`.",
      "complexity": "O(N)"
    }
  ],
  "complexities": [
    {
      "op": "Peek top (`top()`)",
      "time": "O(1)",
      "note": "Index `0` of underlying vector."
    },
    {
      "op": "Insert (`push` / `emplace`)",
      "time": "O(log N)",
      "note": "Bubble up tree of height ⌊log₂ N⌋."
    },
    {
      "op": "Extract top (`pop`)",
      "time": "O(log N)",
      "note": "Swap root with last, pop back, sift down."
    },
    {
      "op": "Build from N items",
      "time": "O(N)",
      "note": "Floyd's bottom-up heapify via range constructor."
    },
    {
      "op": "Arbitrary search/delete",
      "time": "O(N) / Unsupported",
      "note": "Use `std::set`/`std::multiset` or lazy deletion instead."
    }
  ],
  "interviewUses": [
    "Dijkstra's shortest path and Prim's MST using a min-heap of `(distance, node)` pairs.",
    "Top-K largest/smallest elements using a size-K heap in O(N log K).",
    "Merge K sorted lists or arrays in O(N log K).",
    "Running median of a data stream (max-heap for lower half, min-heap for upper half).",
    "CPU task scheduling, Huffman coding, and greedy interval allocation."
  ]
});
