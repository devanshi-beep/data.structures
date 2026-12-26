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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <cstddef>\n\nclass Queue {\nprivate:\n    struct Node {\n        int data;\n        Node* next;\n        explicit Node(int val) : data(val), next(nullptr) {}\n    };\n\n    Node* head;       // front (dequeue here)\n    Node* tail;       // rear  (enqueue here)\n    std::size_t count;\n\npublic:\n    Queue() : head(nullptr), tail(nullptr), count(0) {}\n\n    Queue(const Queue&) = delete;\n    Queue& operator=(const Queue&) = delete;\n\n    ~Queue() {\n        clear();\n    }\n\n    bool empty() const { return count == 0; }\n    std::size_t size() const { return count; }\n\n    void clear() {\n        while (head) {\n            Node* nxt = head->next;\n            delete head;\n            head = nxt;\n        }\n        tail = nullptr;\n        count = 0;\n    }\n\n    // CREATE: Enqueue at rear - O(1)\n    void enqueue(int val) {\n        Node* node = new Node(val);\n        if (!tail) {\n            head = tail = node;\n        } else {\n            tail->next = node;\n            tail = node;\n        }\n        ++count;\n    }\n\n    // READ: Inspect front element - O(1)\n    int front() const {\n        if (!head) {\n            throw std::underflow_error(\"front(): queue is empty\");\n        }\n        return head->data;\n    }\n\n    // READ: Inspect rear element - O(1)\n    int back() const {\n        if (!tail) {\n            throw std::underflow_error(\"back(): queue is empty\");\n        }\n        return tail->data;\n    }\n\n    // DELETE: Dequeue from front - O(1)\n    int dequeue() {\n        if (!head) {\n            throw std::underflow_error(\"dequeue(): queue is empty\");\n        }\n        Node* old = head;\n        int val = old->data;\n        head = head->next;\n        if (!head) {\n            tail = nullptr; // queue became empty\n        }\n        delete old;\n        --count;\n        return val;\n    }\n\n    // --- Auxiliary CRUD helpers preserving FIFO discipline (O(n) time & space) ---\n\n    // READ: Search first occurrence from front, returns 0-based position or -1 - O(n)\n    int search(int target) {\n        Queue temp;\n        int idx = 0;\n        int found = -1;\n        while (!empty()) {\n            int val = dequeue();\n            if (val == target && found == -1) {\n                found = idx;\n            }\n            temp.enqueue(val);\n            ++idx;\n        }\n        while (!temp.empty()) {\n            enqueue(temp.dequeue());\n        }\n        return found;\n    }\n\n    // UPDATE: Update first occurrence oldVal -> newVal while preserving FIFO order - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        Queue temp;\n        bool updated = false;\n        while (!empty()) {\n            int val = dequeue();\n            if (val == oldVal && !updated) {\n                temp.enqueue(newVal);\n                updated = true;\n            } else {\n                temp.enqueue(val);\n            }\n        }\n        while (!temp.empty()) {\n            enqueue(temp.dequeue());\n        }\n        return updated;\n    }\n\n    // DELETE: Delete first occurrence of target while preserving FIFO order - O(n)\n    bool deleteValue(int target) {\n        Queue temp;\n        bool removed = false;\n        while (!empty()) {\n            int val = dequeue();\n            if (val == target && !removed) {\n                removed = true;\n            } else {\n                temp.enqueue(val);\n            }\n        }\n        while (!temp.empty()) {\n            enqueue(temp.dequeue());\n        }\n        return removed;\n    }\n\n    // READ: Display from front to rear\n    void display() const {\n        if (!head) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        std::cout << \"[front] \";\n        Node* cur = head;\n        while (cur) {\n            std::cout << cur->data;\n            if (cur->next) std::cout << \" <- \";\n            cur = cur->next;\n        }\n        std::cout << \" [rear, size=\" << count << \"]\\n\";\n    }\n};\n\nint main() {\n    Queue q;\n\n    std::cout << \"Initial: \";\n    q.display();\n\n    // CREATE: enqueue 10..50\n    for (int x : {10, 20, 30, 40, 50}) {\n        q.enqueue(x);\n    }\n    std::cout << \"After enqueue(10..50): \";\n    q.display();\n\n    // READ\n    std::cout << \"front() -> \" << q.front() << \", back() -> \" << q.back() << \"\\n\";\n    std::cout << \"search(30) -> position \" << q.search(30) << \"\\n\";\n    std::cout << \"search(99) -> \" << q.search(99) << \"\\n\";\n\n    // UPDATE (via temp queue, preserves FIFO order)\n    q.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    q.display();\n\n    // DELETE (arbitrary element via temp queue)\n    q.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    q.display();\n\n    // Native O(1) dequeue\n    int removed = q.dequeue();\n    std::cout << \"dequeue() -> \" << removed << \", remaining: \";\n    q.display();\n\n    // Underflow check\n    Queue emptyQ;\n    try {\n        emptyQ.dequeue();\n    } catch (const std::underflow_error& e) {\n        std::cout << \"Caught underflow: \" << e.what() << \"\\n\";\n    }\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nAfter enqueue(10..50): [front] 10 <- 20 <- 30 <- 40 <- 50 [rear, size=5]\nfront() -> 10, back() -> 50\nsearch(30) -> position 2\nsearch(99) -> -1\nAfter updateValue(30, 35): [front] 10 <- 20 <- 35 <- 40 <- 50 [rear, size=5]\nAfter deleteValue(20): [front] 10 <- 35 <- 40 <- 50 [rear, size=4]\ndequeue() -> 10, remaining: [front] 35 <- 40 <- 50 [rear, size=3]\nCaught underflow: dequeue(): queue is empty",
    "codeSections": [
      {
        "title": "Head + Tail Singly Linked List",
        "explanation": "Provides true worst-case `O(1)` `enqueue` and `dequeue` with no shifting, no fixed limit, and no reallocation spikes."
      },
      {
        "title": "Empty-Transition Guard",
        "explanation": "In `dequeue()`, setting `tail = nullptr` when `head` becomes `nullptr` prevents a classic dangling-pointer bug on the next `enqueue()`."
      },
      {
        "title": "Full-Pass Auxiliary Queue Helpers",
        "explanation": "`search`, `updateValue`, and `deleteValue` drain every element into `temp` and re-enqueue back, preserving exact FIFO order."
      },
      {
        "title": "Exception-Safe Underflow Handling",
        "explanation": "`front()`, `back()`, and `dequeue()` throw `std::underflow_error` when called on an empty queue."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::queue<T>",
    "stlNote": "Defined in `<queue>`, `std::queue<T>` is a container adapter wrapping `std::deque<T>` by default (also accepts `std::list<T>`, though NOT `std::vector<T>` because `std::vector` lacks `pop_front()`). `pop()` returns `void`, so read `front()` before calling `pop()`.",
    "stlCode": "#include <iostream>\n#include <queue>\n#include <list>\n\nvoid printQueue(std::queue<int> q) {\n    // Passed by value to avoid mutating caller's queue\n    if (q.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    std::cout << \"[front] \";\n    while (!q.empty()) {\n        std::cout << q.front();\n        q.pop();\n        if (!q.empty()) std::cout << \" <- \";\n    }\n    std::cout << \" [rear]\\n\";\n}\n\nbool updateQueueValue(std::queue<int>& q, int oldVal, int newVal) {\n    std::queue<int> temp;\n    bool updated = false;\n    while (!q.empty()) {\n        int val = q.front();\n        q.pop();\n        if (val == oldVal && !updated) {\n            temp.push(newVal);\n            updated = true;\n        } else {\n            temp.push(val);\n        }\n    }\n    q.swap(temp); // O(1) pointer swap\n    return updated;\n}\n\nbool deleteQueueValue(std::queue<int>& q, int target) {\n    std::queue<int> temp;\n    bool removed = false;\n    while (!q.empty()) {\n        int val = q.front();\n        q.pop();\n        if (val == target && !removed) {\n            removed = true;\n        } else {\n            temp.push(val);\n        }\n    }\n    q.swap(temp);\n    return removed;\n}\n\nint main() {\n    std::queue<int> q;\n\n    // CREATE\n    for (int x : {10, 20, 30, 40, 50}) {\n        q.push(x);\n    }\n    std::cout << \"After push(10..50): \";\n    printQueue(q);\n\n    // READ\n    std::cout << \"front() -> \" << q.front() << \", back() -> \" << q.back()\n              << \", size() -> \" << q.size() << \"\\n\";\n\n    // UPDATE (helper drains into temp queue and swaps in O(1))\n    updateQueueValue(q, 30, 35);\n    std::cout << \"After update(30 -> 35): \";\n    printQueue(q);\n\n    // DELETE (arbitrary item via temp queue)\n    deleteQueueValue(q, 20);\n    std::cout << \"After delete(20): \";\n    printQueue(q);\n\n    // Native O(1) pop\n    q.pop();\n    std::cout << \"After pop(): \";\n    printQueue(q);\n\n    // Custom underlying container: std::list\n    std::queue<int, std::list<int>> listQ;\n    listQ.emplace(100);\n    listQ.emplace(200);\n    std::cout << \"list-backed queue front() -> \" << listQ.front()\n              << \", back() -> \" << listQ.back() << \"\\n\";\n\n    return 0;\n}\n",
    "stlOutput": "After push(10..50): [front] 10 <- 20 <- 30 <- 40 <- 50 [rear]\nfront() -> 10, back() -> 50, size() -> 5\nAfter update(30 -> 35): [front] 10 <- 20 <- 35 <- 40 <- 50 [rear]\nAfter delete(20): [front] 10 <- 35 <- 40 <- 50 [rear]\nAfter pop(): [front] 35 <- 40 <- 50 [rear]\nlist-backed queue front() -> 100, back() -> 200",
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
    ]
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
