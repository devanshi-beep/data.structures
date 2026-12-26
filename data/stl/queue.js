window.DSA_REGISTER_STL({
  "id": "stl-queue",
  "title": "std::queue",
  "header": "<queue>",
  "underlying": "Container Adapter (default: std::deque<T>)",
  "shortDesc": "A FIFO (First-In, First-Out) container adapter allowing insertion at the back and removal from the front.",
  "overview": "`std::queue<T, Container = std::deque<T>>` is a **container adapter** providing strict FIFO ordering. It wraps any container offering `front()`, `back()`, `push_back()`, and `pop_front()`—defaulting to `std::deque<T>` (can also use `std::list<T>`, but **NOT** `std::vector<T>` because `std::vector` lacks O(1) `pop_front()`). Initialization patterns include empty (`std::queue<int> q;`), specifying `std::list` backing (`std::queue<int, std::list<int>> q;`), or copying from an existing `std::deque<T>`.",
  "scratchVsStl": "A hand-rolled circular array queue requires modulo wrap-around arithmetic, full-vs-empty disambiguation, and manual resizing when capacity fills up. `std::queue` eliminates all that complexity with zero resize limits and guaranteed O(1) enqueue/dequeue via `std::deque` chunks.",
  "crud": {
    "create": "O(1) amortized enqueue at the rear using `push(val)` or `emplace(args...)`.",
    "read": "O(1) access to both ends via `front()` (oldest/next to leave) and `back()` (newest). Check `size()` and `empty()`. Always verify `!q.empty()` before reading `front()` or `back()`.",
    "update": "O(1) in-place update of `front()` or `back()` (`q.front() = val; q.back() = val;`). Middle elements are inaccessible without draining.",
    "deleteOp": "O(1) dequeue from the front using `pop()` (returns **`void`**—read `front()` first). No `clear()` method; reset with `q = std::queue<int>();` or a pop loop."
  },
  "iterators": "**None.** Container adapters expose no iterators (`begin`/`end` do not exist) to enforce strict FIFO discipline.",
  "traversal": "Destructive FIFO traversal: `while (!q.empty()) { process(q.front()); q.pop(); }`. Copy the queue first if you must preserve its contents.",
  "code": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nint main() {\n    // 1. Declare a FIFO queue\n    queue<int> q;\n\n    // 2. Create (push to back)\n    q.push(10);\n    q.push(20);\n    q.push(30);\n\n    // 3. Read front, back, and size\n    cout << \"Front: \" << q.front() << \", Back: \" << q.back()\n         << \", Size: \" << q.size() << \"\\n\";\n\n    // 4. Update front element\n    q.front() = 15;\n\n    // 5. Delete front element (pop)\n    q.pop(); // removes 15\n\n    // 6. Search and traverse (FIFO order)\n    bool found = false;\n    cout << \"Queue (front to back): \";\n    while (!q.empty()) {\n        if (q.front() == 20) found = true;\n        cout << q.front() << \" \";\n        q.pop();\n    }\n    cout << \"\\nFound 20: \" << (found ? \"yes\" : \"no\") << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Front: 10, Back: 30, Size: 3\nQueue (front to back): 20 30 \nFound 20: yes",
  "codeGuide": {
    "problem": "Demonstrate First-In, First-Out (FIFO) push, read, update, pop, search, and traversal using `std::queue`.",
    "approach": [
      "Push `10`, `20`, and `30` so `10` waits at the front and `30` is at the back.",
      "Inspect `front()`, `back()`, and `size()`, update the front value, and pop it.",
      "Drain the queue using `front()` and `pop()` to search for `20` and print in FIFO order."
    ],
    "explanation": [
      {
        "line": "q.push(10); q.push(20); q.push(30);",
        "note": "Adds elements at the back of the queue."
      },
      {
        "line": "q.front(), q.back(), q.size()",
        "note": "Inspects the oldest element, newest element, and count."
      },
      {
        "line": "q.front() = 15;",
        "note": "Updates the element currently at the front."
      },
      {
        "line": "q.pop();",
        "note": "Removes the front element (`15`) without returning it."
      },
      {
        "line": "while (!q.empty()) { ... q.pop(); }",
        "note": "Queues have no iterators, so we traverse front-to-back by popping."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "`[10, 20, 30]` (`front=10`, `back=30`, `size=3`)."
      },
      {
        "step": "2. Update",
        "detail": "`q.front() = 15` -> `[15, 20, 30]`."
      },
      {
        "step": "3. Delete",
        "detail": "`q.pop()` removes `15` -> `[20, 30]`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints `20 30`, and `20` is found."
      }
    ],
    "timeComplexity": "`push`, `pop`, `front`, `back`, `size`, and `empty` are all **O(1)**. Traversing or searching takes **O(N)**."
  },
  "methods": [
    {
      "name": "push(x) / emplace(args...)",
      "purpose": "Inserts element at the back (enqueue).",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "pop()",
      "purpose": "Removes element from the front (returns `void`).",
      "complexity": "O(1)"
    },
    {
      "name": "front()",
      "purpose": "Accesses the oldest/front element.",
      "complexity": "O(1)"
    },
    {
      "name": "back()",
      "purpose": "Accesses the newest/rear element.",
      "complexity": "O(1)"
    },
    {
      "name": "empty() / size()",
      "purpose": "Checks emptiness or returns element count.",
      "complexity": "O(1)"
    },
    {
      "name": "swap(other)",
      "purpose": "Swaps underlying containers in constant time.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "`push` / `emplace`",
      "time": "Amortized O(1)",
      "note": "Delegates to `push_back`."
    },
    {
      "op": "`pop`",
      "time": "O(1)",
      "note": "Delegates to `pop_front`."
    },
    {
      "op": "`front` / `back` / `size`",
      "time": "O(1)",
      "note": "Direct end access."
    },
    {
      "op": "Search / Traversal",
      "time": "O(N)",
      "note": "No iterators; must drain queue."
    }
  ],
  "interviewUses": [
    "Breadth-First Search (BFS) for shortest paths in unweighted graphs and grids.",
    "Level-order traversal of binary trees and multi-source BFS (e.g., Rotting Oranges).",
    "Kahn's algorithm for Topological Sort (DAG ordering via in-degree zero queue).",
    "Rate limiters, sliding-window time queues, and task/print-job scheduling."
  ]
});
