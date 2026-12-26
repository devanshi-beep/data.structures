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
  "code": "#include <iostream>\n#include <queue>\n#include <vector>\n#include <functional>\n#include <string>\n\nstruct Task {\n    int priority;\n    std::string name;\n};\n\nstruct TaskCompare {\n    // Return true if `a` has LOWER priority than `b` (min-priority number = higher urgency)\n    bool operator()(const Task& a, const Task& b) const {\n        if (a.priority != b.priority) return a.priority > b.priority;\n        return a.name > b.name;\n    }\n};\n\nint main() {\n    // 1. Default MAX-HEAP\n    std::priority_queue<int> maxPq;\n    maxPq.push(15);\n    maxPq.push(40);\n    maxPq.emplace(25);\n    maxPq.push(10);\n    std::cout << \"Max-heap top=\" << maxPq.top() << \", size=\" << maxPq.size() << \"\\n\";\n\n    // UPDATE top (must pop + push; top() is const)\n    int cur = maxPq.top();\n    maxPq.pop();\n    maxPq.push(cur - 5); // 40 -> 35\n    std::cout << \"Max-heap after updating top (40->35): \";\n    while (!maxPq.empty()) {\n        std::cout << maxPq.top() << \" \";\n        maxPq.pop();\n    }\n    std::cout << \"\\n\";\n\n    // 2. MIN-HEAP built from vector range in O(N)\n    std::vector<int> vals = {30, 5, 20, 1, 50};\n    std::priority_queue<int, std::vector<int>, std::greater<int>> minPq(vals.begin(), vals.end());\n    std::cout << \"Min-heap drained (sorted asc): \";\n    while (!minPq.empty()) {\n        std::cout << minPq.top() << \" \";\n        minPq.pop();\n    }\n    std::cout << \"\\n\";\n\n    // 3. SEARCH (non-destructive via copy)\n    std::priority_queue<int> searchPq(vals.begin(), vals.end());\n    auto copyPq = searchPq;\n    bool found20 = false;\n    while (!copyPq.empty()) {\n        if (copyPq.top() == 20) { found20 = true; break; }\n        copyPq.pop();\n    }\n    std::cout << \"Search 20 in max-heap: \" << (found20 ? \"found\" : \"not found\") << \"\\n\";\n\n    // 4. Custom comparator functor\n    std::priority_queue<Task, std::vector<Task>, TaskCompare> taskPq;\n    taskPq.push(Task{3, \"logs\"});\n    taskPq.push(Task{1, \"alert\"});\n    taskPq.push(Task{2, \"email\"});\n    taskPq.push(Task{1, \"backup\"});\n    std::cout << \"Tasks by urgency: \";\n    while (!taskPq.empty()) {\n        const Task& t = taskPq.top();\n        std::cout << \"(\" << t.priority << \":\" << t.name << \") \";\n        taskPq.pop();\n    }\n    std::cout << \"\\n\";\n\n    // 5. Classic interview demo: K-th largest (k = 2)\n    int k = 2;\n    std::priority_queue<int, std::vector<int>, std::greater<int>> topK;\n    for (int x : vals) {\n        topK.push(x);\n        if (static_cast<int>(topK.size()) > k) topK.pop();\n    }\n    std::cout << \"2nd largest element: \" << topK.top() << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Max-heap top=40, size=4\nMax-heap after updating top (40->35): 35 25 15 10 \nMin-heap drained (sorted asc): 1 5 20 30 50 \nSearch 20 in max-heap: found\nTasks by urgency: (1:alert) (1:backup) (2:email) (3:logs) \n2nd largest element: 30",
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
