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
  "code": "#include <iostream>\n#include <queue>\n#include <list>\n#include <deque>\n#include <vector>\n\nint main() {\n    // Declaration and initialization\n    std::queue<int> q;\n    std::queue<int, std::list<int>> listQueue;\n    std::deque<int> init = {1, 2};\n    std::queue<int> fromDeque(init);\n    std::cout << \"fromDeque front=\" << fromDeque.front() << \", back=\" << fromDeque.back() << \"\\n\";\n\n    // CREATE (enqueue)\n    q.push(10);\n    q.push(20);\n    q.emplace(30);\n    listQueue.push(99);\n    std::cout << \"After create: size=\" << q.size() << \", front=\" << q.front()\n              << \", back=\" << q.back() << \"\\n\";\n\n    // READ & SEARCH (non-destructive copy)\n    int target = 20;\n    bool found = false;\n    std::queue<int> tmp = q;\n    while (!tmp.empty()) {\n        if (tmp.front() == target) { found = true; break; }\n        tmp.pop();\n    }\n    std::cout << \"Search \" << target << \": \" << (found ? \"found\" : \"not found\") << \"\\n\";\n\n    // UPDATE ends\n    q.front() = 15;\n    q.back() = 35;\n    std::cout << \"After update: front=\" << q.front() << \", back=\" << q.back() << \"\\n\";\n\n    // DELETE (dequeue): pop() returns void\n    int served = q.front();\n    q.pop();\n    std::cout << \"Dequeued \" << served << \", new front=\" << q.front() << \"\\n\";\n\n    // TRAVERSAL (destructive drain in FIFO order)\n    std::cout << \"Drain remaining (FIFO): \";\n    while (!q.empty()) {\n        std::cout << q.front() << \" \";\n        q.pop();\n    }\n    std::cout << \"(empty=\" << (q.empty() ? \"true\" : \"false\") << \")\\n\";\n\n    // Classic interview demo: BFS on unweighted graph\n    std::vector<std::vector<int>> adj = {\n        {1, 2}, {0, 3}, {0, 3}, {1, 2, 4}, {3}\n    };\n    std::vector<int> dist(adj.size(), -1);\n    std::queue<int> bfs;\n    dist[0] = 0;\n    bfs.push(0);\n    while (!bfs.empty()) {\n        int u = bfs.front();\n        bfs.pop();\n        for (int v : adj[u]) {\n            if (dist[v] == -1) {\n                dist[v] = dist[u] + 1;\n                bfs.push(v);\n            }\n        }\n    }\n    std::cout << \"BFS distances from 0: \";\n    for (int d : dist) std::cout << d << \" \";\n    std::cout << \"\\n\";\n\n    return 0;\n}\n",
  "output": "fromDeque front=1, back=2\nAfter create: size=3, front=10, back=30\nSearch 20: found\nAfter update: front=15, back=35\nDequeued 15, new front=20\nDrain remaining (FIFO): 20 35 (empty=true)\nBFS distances from 0: 0 1 1 2 3",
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
