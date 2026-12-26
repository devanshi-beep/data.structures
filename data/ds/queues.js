window.DSA_REGISTER_DS({
  "id": "queues",
  "num": 11,
  "category": "A",
  "title": "Queues",
  "shortDesc": "A FIFO (First-In, First-Out) linear abstract data type where elements enter at the rear (enqueue) and leave from the front (dequeue) in O(1) time.",
  "parentRelationship": "Sibling to **Stack (#10)** with opposite ordering (FIFO vs LIFO). Built cleanly on a **Singly Linked List (#6)** with `head`+`tail` pointers, or a **Circular Queue (#12)** / **Deque (#13)** (`std::queue`'s default).",
  "tags": [
    "Linear",
    "FIFO",
    "ADT",
    "BFS",
    "O(1) Enqueue/Dequeue"
  ],
  "intro": {
    "what": "A **Queue** is a linear collection obeying the **First-In, First-Out (FIFO)** rule: the oldest element inserted is always the first element removed, just like people standing in a ticket line.",
    "purpose": "To process requests, tasks, messages, or graph nodes fairly in the exact order they arrive.",
    "whyDeveloped": "While a stack serves the newest request first (which can starve older items), many real-world systems require fairness and breadth-first layering where earlier arrivals must finish before newer ones.",
    "problemSolved": "Guarantees `O(1)` arrival-order insertion (`enqueue`) and removal (`dequeue`) without shifting elements or starving early items.",
    "whereUsed": [
      "OS CPU ready queues, disk I/O scheduling, and printer spoolers",
      "Message brokers and asynchronous job queues (Kafka, RabbitMQ, SQS)",
      "Network packet buffering and HTTP request pipelines",
      "Breadth-First Search (BFS) in graphs and level-order tree traversal"
    ],
    "whenToUse": [
      "Fairness matters: first arrived must be served first (FIFO)",
      "You need shortest-path traversal in unweighted graphs (BFS)",
      "Producer and consumer speeds differ and need a decoupling buffer",
      "You are simulating real-world lines, call centers, or event streams"
    ],
    "whenToAvoid": [
      "Most-recent-first order is required (use a **Stack #10**)",
      "Urgency/weight determines who leaves first (use a **Priority Queue #14**)",
      "You need both-end push/pop or sliding-window access (use a **Deque #13**)",
      "Frequent random access, middle updates, or deletions are required"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch queue uses a **singly linked list** with both `head` (`front`) and `tail` (`rear`) pointers. `enqueue` appends after `tail` and moves `tail` forward in `O(1)`. `dequeue` removes `head` and advances `head` to `head->next` in `O(1)`. When the last element is dequeued, `tail` is also reset to `nullptr` to prevent a dangling pointer.",
    "memoryLayout": "Linked nodes scattered in heap memory (`data`, `next`). Unlike a naive fixed linear array queue — which drifts rightward and leaves dead unused slots at the front after dequeues — a linked queue reuses freed memory immediately and never runs out of capacity early.",
    "organization": "A directed chain ordered oldest (`head` / front) to newest (`tail` / rear). Only `front()` and `back()` are exposed natively.",
    "accessMechanism": "FIFO two-end restriction: insertions only at `rear`, removals only at `front`, peeks at `front`/`rear` (`O(1)`). Arbitrary interior access requires draining into a temporary queue (`O(n)`).",
    "properties": [
      "Strict FIFO invariant: first enqueued == first dequeued",
      "Naive linear array queues either shift on dequeue (`O(n)`) or waste front slots — use a **linked list** (here) or a **Circular Queue (#12)** instead",
      "Resetting `tail = nullptr` when dequeuing the sole node is mandatory to avoid dangling pointers",
      "Interior search/update/delete cannot be done natively and costs `O(n)` time and `O(n)` space",
      "Unlike `Stack` (which restores order on reversal back), a `Queue` restores order by rotating/enqueueing all `n` items through a temp queue in FIFO order"
    ],
    "allocation": "One heap node per active element (`new Node(val)` on enqueue, `delete old` on dequeue). Zero wasted slots and no resize spikes, though each node carries a `next` pointer overhead.",
    "pointersRefs": "Stores `head`, `tail`, and `count`. Copy constructor and copy assignment are deleted to prevent double-free bugs.",
    "diagram": "enqueue(10), enqueue(20), enqueue(30), enqueue(40), enqueue(50):\n\n  head (front)                               tail (rear)\n       v                                          v\n     [10|*] -> [20|*] -> [30|*] -> [40|*] -> [50|nullptr]\n     ^ dequeue                                    ^ enqueue\n       O(1)                                         O(1)\n\n  Note: Naive array queues leak front space as `front` marches right.\n        Linked queue frees nodes immediately; Circular Queue (#12) wraps indices."
  },
  "crud": {
    "create": {
      "summary": "Only one native insertion exists: `enqueue(val)` appends a new node at `rear` (`tail`).",
      "details": [
        "Empty case: `head = tail = node` (`O(1)`)",
        "Non-empty case: `tail->next = node; tail = node;` (`O(1)`)"
      ]
    },
    "read": {
      "summary": "Native reads are `front()` and `back()` (`O(1)`). Searching interior elements drains through a temporary queue (`O(n)`).",
      "details": [
        "`front()` returns `head->data`; `back()` returns `tail->data` (`O(1)`)",
        "`search(target)` must dequeue **every** element into `temp` (cannot stop early!) so remaining elements preserve exact FIFO order when moved back (`O(n)`)"
      ]
    },
    "update": {
      "summary": "Arbitrary updating is NOT natively supported by a queue. Replacing an interior item drains the entire queue into a temporary queue.",
      "details": [
        "`updateValue(oldVal, newVal)` dequeues every item, swaps the first match with `newVal` on its way into `temp`, then moves everything back (`O(n)` time & space)",
        "In STL, `q.swap(temp)` transfers ownership back in `O(1)` instead of re-enqueuing element by element"
      ]
    },
    "deleteOp": {
      "summary": "Native delete is strictly `dequeue()` from `front` (`O(1)`). Deleting an interior element uses a temporary queue (`O(n)`).",
      "details": [
        "`dequeue()` unlinks `head` and resets `tail = nullptr` if the queue becomes empty (`O(1)`)",
        "`deleteValue(target)` dequeues all items into `temp`, skipping the first matching item, then restores FIFO order (`O(n)` time & space)"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty Queue",
        "state": "head = tail = nullptr, size = 0 -> [empty]"
      },
      {
        "step": "2",
        "operation": "enqueue(10, 20, 30, 40, 50)",
        "state": "[front] 10 <- 20 <- 30 <- 40 <- 50 [rear], size=5"
      },
      {
        "step": "3",
        "operation": "front(), back(), search(30)",
        "state": "front=10, back=50, search(30)=pos 2 (order preserved)"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "[front] 10 <- 20 <- 35 <- 40 <- 50 [rear], size=5"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "[front] 10 <- 35 <- 40 <- 50 [rear], size=4"
      },
      {
        "step": "6",
        "operation": "dequeue()",
        "state": "dequeued 10 -> [front] 35 <- 40 <- 50 [rear], size=3"
      }
    ],
    "specialCases": {
      "summary": "A Queue restricts access to FIFO ends only. Unlike a Stack, you **cannot break early** when scanning with a temp queue — the remaining items must still pass through so front-to-rear order stays intact.",
      "limitations": [
        {
          "title": "No Arbitrary Access, Search, Update, or Delete",
          "explanation": "Interior nodes are unreachable through standard FIFO operations.",
          "workaround": "Drain all elements through an auxiliary queue (`O(n)` time, `O(n)` space), or use `std::deque` (#13) if interior operations are frequent.",
          "complexity": "O(n) time, O(n) space"
        },
        {
          "title": "Must Finish Full Pass on Helper Search/Update/Delete",
          "explanation": "Stopping early after finding `target` leaves the queue split across `this` and `temp`, corrupting FIFO order.",
          "workaround": "Continue dequeuing the remaining items into `temp` (without mutating further) before restoring `temp` back.",
          "complexity": "O(n)"
        },
        {
          "title": "Naive Array Queue 'False Full' Problem",
          "explanation": "In a non-circular fixed array queue, repeated dequeues advance `front` until `rear == cap - 1`, blocking new enqueues even though front slots are empty.",
          "workaround": "Use a **Circular Queue (#12)** (modulo wrap-around) or a **linked list** (shown above).",
          "complexity": "O(1)"
        },
        {
          "title": "Empty-Queue Dangling tail & Underflow",
          "explanation": "Forgetting to set `tail = nullptr` when dequeuing the last node leaves `tail` pointing at freed memory.",
          "workaround": "Check `if (!head) tail = nullptr;` in `dequeue()` and always check `empty()` before `front()`/`dequeue()`.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAX = 5;\nint arr[MAX];\nint front = -1, rear = -1;\n\nvoid enqueue(int x) {\n    if (rear == MAX - 1) {\n        cout << \"Queue Overflow! Cannot enqueue \" << x << endl;\n        return;\n    }\n    if (front == -1) front = 0;\n    rear++;\n    arr[rear] = x;\n    cout << \"Enqueued: \" << x << endl;\n}\n\nvoid dequeue() {\n    if (front == -1 || front > rear) {\n        cout << \"Queue Underflow! Queue is empty\" << endl;\n        return;\n    }\n    cout << \"Dequeued: \" << arr[front] << endl;\n    front++;\n    if (front > rear)\n        front = rear = -1;\n}\n\nvoid peek() {\n    if (front == -1 || front > rear) {\n        cout << \"Queue is empty\" << endl;\n        return;\n    }\n    cout << \"Front element: \" << arr[front] << endl;\n}\n\nvoid display() {\n    if (front == -1 || front > rear) {\n        cout << \"Queue is empty\" << endl;\n        return;\n    }\n    cout << \"Queue: \";\n    for (int i = front; i <= rear; i++)\n        cout << arr[i] << \" \";\n    cout << endl;\n}\n\nint main() {\n    enqueue(10);\n    enqueue(20);\n    enqueue(30);\n    enqueue(40);\n    enqueue(50);\n    enqueue(60);\n    display();\n    peek();\n    dequeue();\n    dequeue();\n    display();\n    dequeue();\n    dequeue();\n    dequeue();\n    dequeue();\n    display();\n    return 0;\n}",
    "scratchOutput": "Enqueued: 10\nEnqueued: 20\nEnqueued: 30\nEnqueued: 40\nEnqueued: 50\nQueue Overflow! Cannot enqueue 60\nQueue: 10 20 30 40 50 \nFront element: 10\nDequeued: 10\nDequeued: 20\nQueue: 30 40 50 \nDequeued: 30\nDequeued: 40\nDequeued: 50\nQueue Underflow! Queue is empty\nQueue is empty",
    "codeSections": [
      {
        "title": "Array with front & rear",
        "explanation": "Uses `int arr[MAX]` with `front = rear = -1` when empty. New items enter at `rear` and leave from `front`."
      },
      {
        "title": "enqueue() with Overflow Check",
        "explanation": "Rejects insertion when `rear == MAX - 1`. On the first insert, `front` is moved from `-1` to `0`."
      },
      {
        "title": "dequeue() with Reset Guard",
        "explanation": "Checks `front == -1 || front > rear` for underflow, prints and advances `front`, and resets both pointers to `-1` when the last item is removed."
      },
      {
        "title": "peek() & display()",
        "explanation": "`peek()` reads `arr[front]` in `O(1)`. `display()` loops from `front` to `rear` to print FIFO order."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::queue<T>",
    "stlNote": "Defined in `<queue>`, `std::queue<T>` is a container adapter wrapping `std::deque<T>` by default (also accepts `std::list<T>`, though NOT `std::vector<T>` because `std::vector` lacks `pop_front()`). `pop()` returns `void`, so read `front()` before calling `pop()`.",
    "stlCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nint main() {\n    queue<int> q;\n    q.push(10);\n    q.push(20);\n    q.push(30);\n\n    cout << \"Size: \" << q.size() << endl;\n    cout << \"Front: \" << q.front() << endl;\n    cout << \"Back: \" << q.back() << endl;\n\n    q.pop();\n    cout << \"After pop, Front: \" << q.front() << endl;\n\n    cout << \"Remaining: \";\n    while (!q.empty()) {\n        cout << q.front() << \" \";\n        q.pop();\n    }\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Size: 3\nFront: 10\nBack: 30\nAfter pop, Front: 20\nRemaining: 20 30 ",
    "stlHighlights": [
      {
        "aspect": "Header & Default Backing",
        "detail": "`#include <queue>`; wraps `std::deque<T>` by default. Cannot wrap `std::vector<T>` (no `O(1)` `pop_front`)."
      },
      {
        "aspect": "`q.swap(temp)` Optimization",
        "detail": "Replaces `q` with the filtered `temp` queue in `O(1)` instead of draining back element by element."
      },
      {
        "aspect": "No Iterators",
        "detail": "`begin()`/`end()` are omitted to enforce strict FIFO discipline. Pass by value or use `std::deque` when traversal is needed."
      },
      {
        "aspect": "`front()` and `back()`",
        "detail": "Unlike `std::stack`, `std::queue` lets you peek both ends in `O(1)`."
      }
    ],
    "codeGuide": {
      "problem": "Implement a linear array-based Queue in C++ with enqueue, dequeue, peek, display, and overflow/underflow handling.",
      "approach": [
        "Keep an array `arr[MAX]` and two indices `front` and `rear`, both initialized to `-1`.",
        "Insert at `++rear` (setting `front = 0` for the first item) after checking `rear == MAX - 1`.",
        "Remove from `front++` after checking if empty, and reset `front = rear = -1` when the queue becomes empty.",
        "Display elements by looping `i` from `front` to `rear`."
      ],
      "explanation": [
        {
          "line": "if (rear == MAX - 1)",
          "note": "Linear queue is full when `rear` reaches the last index of `arr`."
        },
        {
          "line": "if (front == -1) front = 0;",
          "note": "Initializes `front` on the very first enqueue."
        },
        {
          "line": "if (front > rear) front = rear = -1;",
          "note": "Resets the queue cleanly so slots can be reused once it becomes completely empty."
        },
        {
          "line": "for (int i = front; i <= rear; i++)",
          "note": "Prints all active elements in FIFO order."
        }
      ],
      "dryRun": [
        {
          "step": "Enqueue 10, 20, 30, 40, 50",
          "detail": "`front = 0`, `rear = 4`; queue holds `[10, 20, 30, 40, 50]`."
        },
        {
          "step": "Enqueue 60",
          "detail": "`rear == MAX - 1`, so prints `Queue Overflow!`."
        },
        {
          "step": "Dequeue twice",
          "detail": "Removes `10` and `20`; `front = 2`, remaining queue is `30 40 50`."
        },
        {
          "step": "Dequeue remaining + 1 extra",
          "detail": "Removes `30, 40, 50`, resets `front = rear = -1`, then extra dequeue triggers underflow."
        }
      ],
      "timeComplexity": "Enqueue, Dequeue, Peek: O(1), Display: O(n), Space: O(MAX)"
    },
    "stlGuide": {
      "problem": "Demonstrate FIFO queue operations using C++ STL `std::queue`.",
      "approach": [
        "Include `<queue>` and declare `queue<int> q;`.",
        "Use `push()` to enqueue at the back, `front()` and `back()` to peek, and `pop()` to dequeue from the front.",
        "Drain the queue using `while (!q.empty())`."
      ],
      "explanation": [
        {
          "line": "queue<int> q;",
          "note": "Declares an STL queue backed by `std::deque<int>`."
        },
        {
          "line": "q.front(); q.back();",
          "note": "Unlike `std::stack`, a queue lets you peek both ends in O(1)."
        },
        {
          "line": "q.pop();",
          "note": "Removes the front element and returns `void`."
        }
      ],
      "dryRun": [
        {
          "step": "Push 10, 20, 30",
          "detail": "`size() = 3`, `front() = 10`, `back() = 30`."
        },
        {
          "step": "Pop once",
          "detail": "Removes `10`; `front()` is now `20`."
        },
        {
          "step": "Drain remaining",
          "detail": "Prints `20 30` in FIFO order."
        }
      ],
      "timeComplexity": "push, pop, front, back, size, empty: O(1)"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Initialize `head = tail = nullptr` and `count = 0`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`enqueue` links a new node at `tail` in strict `O(1)` worst-case."
      },
      {
        "op": "Searching",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Must drain the entire queue through `temp` even after a match to preserve FIFO order."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "`front()` and `back()` are `O(1)`; interior positions require draining through `temp`."
      },
      {
        "op": "Updating",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Not natively supported; full pass through auxiliary queue preserves FIFO order."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "`dequeue()` is `O(1)`; deleting an interior item requires a full pass through `temp`."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Non-destructive FIFO inspection drains into a copy/temp queue (linked helper reads `head` chain in `O(1)` space)."
      }
    ],
    "note": "Best-case searching/updating is `O(n)` under strict FIFO access because remaining elements must also rotate through the temporary queue to restore original ordering."
  },
  "practicalUses": {
    "realWorld": [
      "Task scheduling, printer spoolers, and call-center waiting lines",
      "Message queues & event buses connecting microservices asynchronously",
      "Rate limiters and request-throttling buffers",
      "Keyboard/audio/video streaming buffers"
    ],
    "programming": [
      "Breadth-First Search (BFS) across graphs, grids, and trees",
      "Producer-consumer pipelines across threads",
      "Asynchronous callback / event loops (e.g., JavaScript event queue)"
    ],
    "competitive": [
      "Multi-source BFS (Rotting Oranges, 0-1 Matrix)",
      "Level-order binary tree traversal and serialization",
      "Kahn's Algorithm for topological sorting (DAG #44)"
    ],
    "interviews": [
      "Implement Stack using Queues",
      "Implement Queue using Two Stacks",
      "Number of Recent Calls (sliding time window queue)",
      "Binary Tree Level Order Traversal"
    ],
    "algorithms": [
      "Breadth-First Search (BFS)",
      "Kahn's Topological Sort",
      "Shortest Path in Unweighted Graphs"
    ],
    "problems": [
      "LeetCode 102 — Binary Tree Level Order Traversal",
      "LeetCode 994 — Rotting Oranges",
      "LeetCode 225 — Implement Stack using Queues",
      "LeetCode 933 — Number of Recent Calls"
    ]
  }
});
