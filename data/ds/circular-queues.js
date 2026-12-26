window.DSA_REGISTER_DS({
  "id": "circular-queues",
  "num": 12,
  "category": "A",
  "title": "Circular Queues",
  "shortDesc": "A fixed-capacity ring-buffer queue that connects the end of its array back to index 0 using modulo arithmetic, reusing freed front slots in O(1) with zero heap allocations per item.",
  "parentRelationship": "Improves upon naive array-based **Queue (#11)** by wrapping `head` and `tail` indices modulo `cap`. Forms the foundation of high-throughput ring buffers and dynamic **Deques (#13)**.",
  "tags": [
    "Linear",
    "FIFO",
    "Ring Buffer",
    "Modulo Arithmetic",
    "Zero-Shift"
  ],
  "intro": {
    "what": "A **Circular Queue** (also called a **Ring Buffer**) is a FIFO queue backed by a fixed-size array where the last slot wraps logically back to index `0` via `(idx + 1) % cap`. Keeping a `count` variable cleanly distinguishes **empty** (`count == 0`) from **full** (`count == cap`).",
    "purpose": "To eliminate the wasted-space ('false full') defect of linear array queues while retaining contiguous memory, cache locality, and deterministic `O(1)` latency.",
    "whyDeveloped": "In a plain array queue, every dequeue abandons a slot at the front until `rear` hits the end, forcing either an `O(n)` shift or rejection despite empty space. Wrapping indices reclaims every dequeued slot instantaneously.",
    "problemSolved": "Delivers predictable, allocation-free `O(1)` `enqueue` and `dequeue` in bounded memory — critical for embedded systems, audio/video streams, and kernel drivers.",
    "whereUsed": [
      "Audio, video, and network socket ring buffers (DMA buffers)",
      "Embedded microcontrollers & real-time OS firmware (no dynamic `malloc` allowed)",
      "Producer-consumer lock-free single-producer/single-consumer (SPSC) queues",
      "Traffic-light cycles and fixed-window sensor telemetry logs"
    ],
    "whenToUse": [
      "You know the maximum queue capacity in advance",
      "Zero runtime heap allocation and strict worst-case `O(1)` latency are required",
      "CPU cache locality matters more than unbounded dynamic growth",
      "You are implementing fixed-size FIFO streaming or sliding buffers"
    ],
    "whenToAvoid": [
      "Queue size fluctuates wildly and cannot be bounded (use linked Queue #11 or `std::deque` #13)",
      "Overwriting old data is unacceptable and you cannot drop/backpressure when full",
      "You frequently insert, update, or delete elements in the middle"
    ]
  },
  "internalWorking": {
    "overview": "A single contiguous array `buf[0..cap-1]` tracks `head` (next slot to read/dequeue), `tail` (next slot to write/enqueue), and `count` (number of active elements). Logical index `i` maps to physical slot `(head + i) % cap`.",
    "memoryLayout": "Single contiguous fixed-size buffer allocated once in the constructor (`new int[cap]`). Zero per-element pointer overhead and ideal spatial locality.",
    "organization": "A logical ring mapped onto linear indices `0..cap-1`. Elements span `count` consecutive modular slots starting at `head` and ending at `(tail - 1 + cap) % cap`.",
    "accessMechanism": "FIFO end operations in `O(1)` via modulo index advance: `enqueue` advances `tail = (tail + 1) % cap`; `dequeue` advances `head = (head + 1) % cap`.",
    "properties": [
      "Storing `count` avoids the classic ambiguity where `head == tail` could mean either empty or full",
      "Alternative convention without `count`: sacrifice 1 unused slot so full is `(tail + 1) % cap == head`",
      "Reuses freed front slots immediately with zero shifting",
      "Uses **all `cap`** slots when `count` is tracked explicitly",
      "Fixed capacity: must either reject/backpressure on overflow or overwrite the oldest slot (overwrite-ring mode)"
    ],
    "allocation": "One contiguous allocation (`cap * sizeof(T)`) up front; `~CircularQueue()` frees it once. No per-enqueue allocations or fragmentation.",
    "pointersRefs": "Uses integer indices `head`, `tail`, `count` instead of node pointers. Copy ctor/assignment deleted to prevent double-free of `buf`.",
    "diagram": "cap = 5, after enqueue(10..50), update(30->35), del(20), deq(10), enq(60,70):\n\n  Physical array slots:\n  idx:    0     1     2     3     4\n       +-----+-----+-----+-----+-----+\n       |  70 |  35 |  40 |  50 |  60 |\n       +-----+-----+-----+-----+-----+\n               ^\n         head=1, tail=1 (count=5 -> FULL!)\n\n  Logical FIFO order:\n    35 -> 40 -> 50 -> 60 -> 70  (slot 0 follows slot 4!)"
  },
  "crud": {
    "create": {
      "summary": "Write to `buf[tail]` and advance `tail = (tail + 1) % cap` if `count < cap`.",
      "details": [
        "`enqueue(val)` is strict worst-case `O(1)` with no heap allocation",
        "Returns `false` cleanly on overflow when `full()` (bounded backpressure)"
      ]
    },
    "read": {
      "summary": "`front()` reads `buf[head]`; `rear()` reads `buf[(tail - 1 + cap) % cap]` (adding `cap` prevents negative modulo in C++!).",
      "details": [
        "Both `front()` and `rear()` are `O(1)`",
        "`search(target)` iterates logical offsets `i = 0..count-1` checking `buf[(head + i) % cap]` (`O(n)`)"
      ]
    },
    "update": {
      "summary": "Interior updates are not part of standard FIFO semantics, though the ring buffer layout lets a helper overwrite in-place in `O(n)` without extra memory.",
      "details": [
        "`updateValue(oldVal, newVal)` scans logical ring offsets and overwrites the matching slot in place (`O(n)` time, `O(1)` extra space)"
      ]
    },
    "deleteOp": {
      "summary": "Native delete is `dequeue()` at `head` (`O(1)`). Deleting an interior element compacts subsequent logical slots backward by 1 modulo `cap` (`O(n)`).",
      "details": [
        "`dequeue()` reads `buf[head]`, sets `head = (head + 1) % cap`, and decrements `count` (`O(1)`)",
        "`deleteValue(target)` shifts elements after `foundOffset` one logical slot toward `head` and pulls `tail` back (`O(n)`)"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize CircularQueue(5)",
        "state": "head=0, tail=0, count=0 -> [empty]"
      },
      {
        "step": "2",
        "operation": "enqueue(10, 20, 30, 40, 50)",
        "state": "[10, 20, 30, 40, 50], head=0, tail=0, count=5 (full)"
      },
      {
        "step": "3",
        "operation": "front(), rear(), search(30)",
        "state": "front=10, rear=50, search(30)=offset 2"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "[10, 20, 35, 40, 50], count=5"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "[10, 35, 40, 50], head=0, tail=4, count=4"
      },
      {
        "step": "6",
        "operation": "dequeue(), enqueue(60, 70)",
        "state": "logical [35, 40, 50, 60, 70], raw [70, 35, 40, 50, 60], head=1, tail=1, count=5"
      }
    ],
    "specialCases": {
      "summary": "Circular queues trade unbounded growth for rock-solid bounded memory and worst-case `O(1)` operations.",
      "limitations": [
        {
          "title": "Empty vs Full Ambiguity (head == tail)",
          "explanation": "Both a completely empty ring and a completely full ring satisfy `head == tail` if you only store two indices.",
          "workaround": "Track an explicit `count` member (uses 100% of slots) or leave 1 sentinel slot unused (`(tail + 1) % cap == head` means full).",
          "complexity": "O(1)"
        },
        {
          "title": "Negative Modulo in C++",
          "explanation": "Computing `(tail - 1) % cap` when `tail == 0` yields `-1` in C++ (not `cap - 1`), causing out-of-bounds memory access!",
          "workaround": "Always add `cap` before taking modulo when stepping backward: `(tail - 1 + cap) % cap`.",
          "complexity": "O(1)"
        },
        {
          "title": "Fixed Capacity Overflow",
          "explanation": "Once `count == cap`, new elements cannot fit without overwriting old data or growing.",
          "workaround": "Return `false` / apply backpressure, intentionally overwrite `head` (sliding log mode), or resize into a larger buffer like `Deque` (#13).",
          "complexity": "O(1) reject / O(n) resize"
        },
        {
          "title": "No Direct Middle Insert/Delete",
          "explanation": "FIFO ring buffers only manipulate `head` and `tail` natively.",
          "workaround": "Compact logically via modular shifting (`O(n)`) as shown in `deleteValue()`, or use a doubly linked list if middle edits dominate.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAX = 5;\nint arr[MAX];\nint front = -1, rear = -1;\n\nvoid enqueue(int x) {\n    if ((rear + 1) % MAX == front) {\n        cout << \"Queue is Full! Cannot enqueue \" << x << endl;\n        return;\n    }\n    if (front == -1) {\n        front = rear = 0;\n    } else {\n        rear = (rear + 1) % MAX;\n    }\n    arr[rear] = x;\n    cout << \"Enqueued: \" << x << endl;\n}\n\nvoid dequeue() {\n    if (front == -1) {\n        cout << \"Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Dequeued: \" << arr[front] << endl;\n    if (front == rear) {\n        front = rear = -1;\n    } else {\n        front = (front + 1) % MAX;\n    }\n}\n\nvoid peek() {\n    if (front == -1) {\n        cout << \"Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Front element: \" << arr[front] << endl;\n}\n\nvoid display() {\n    if (front == -1) {\n        cout << \"Queue is Empty!\" << endl;\n        return;\n    }\n    cout << \"Queue: \";\n    int i = front;\n    while (true) {\n        cout << arr[i] << \" \";\n        if (i == rear) break;\n        i = (i + 1) % MAX;\n    }\n    cout << endl;\n}\n\nint main() {\n    enqueue(10);\n    enqueue(20);\n    enqueue(30);\n    enqueue(40);\n    enqueue(50);\n    enqueue(60);\n    dequeue();\n    dequeue();\n    enqueue(60);\n    enqueue(70);\n    display();\n    peek();\n    dequeue();\n    dequeue();\n    dequeue();\n    dequeue();\n    dequeue();\n    dequeue();\n    display();\n    return 0;\n}",
    "scratchOutput": "Enqueued: 10\nEnqueued: 20\nEnqueued: 30\nEnqueued: 40\nEnqueued: 50\nQueue is Full! Cannot enqueue 60\nDequeued: 10\nDequeued: 20\nEnqueued: 60\nEnqueued: 70\nQueue: 30 40 50 60 70 \nFront element: 30\nDequeued: 30\nDequeued: 40\nDequeued: 50\nDequeued: 60\nDequeued: 70\nQueue is Empty!\nQueue is Empty!",
    "codeSections": [
      {
        "title": "Circular Full Condition",
        "explanation": "Checks `(rear + 1) % MAX == front` so all `MAX` slots are usable without wasting a dummy slot."
      },
      {
        "title": "Wrap-Around enqueue()",
        "explanation": "Advances `rear = (rear + 1) % MAX`, wrapping index `4` cleanly back to `0` when front slots have been freed."
      },
      {
        "title": "Wrap-Around dequeue()",
        "explanation": "Resets `front = rear = -1` when removing the last element (`front == rear`); otherwise advances `front = (front + 1) % MAX`."
      },
      {
        "title": "Circular display()",
        "explanation": "Starts at `front` and steps `i = (i + 1) % MAX` until reaching `rear`, printing elements in true FIFO order even after wrap-around."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (fixed-capacity ring buffer not in C++17 STL)",
    "stlNote": "C++17 STL does not ship a fixed-capacity ring buffer. `std::queue<T>` wraps `std::deque<T>` (dynamically growing chunked array). For bounded ring buffers in production C++, developers either write the ~40-line class above or use `boost::circular_buffer<T>`.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Implement a Circular Queue using a fixed-size array and modulo arithmetic `(rear + 1) % MAX` to reuse freed slots.",
      "approach": [
        "Start with `front = -1` and `rear = -1` in `int arr[MAX]`.",
        "Treat the queue as full when `(rear + 1) % MAX == front`.",
        "Wrap both `rear` and `front` using `% MAX` on every `enqueue` and `dequeue`.",
        "Reset `front = rear = -1` when the final element (`front == rear`) is dequeued."
      ],
      "explanation": [
        {
          "line": "if ((rear + 1) % MAX == front)",
          "note": "Detects full queue when advancing `rear` would collide with `front`."
        },
        {
          "line": "rear = (rear + 1) % MAX;",
          "note": "Moves `rear` forward and wraps from `MAX - 1` back to `0`."
        },
        {
          "line": "if (front == rear) front = rear = -1;",
          "note": "Single remaining element removed -> mark queue empty again."
        },
        {
          "line": "if (i == rear) break; i = (i + 1) % MAX;",
          "note": "Stops cleanly after printing `rear` while wrapping around the array."
        }
      ],
      "dryRun": [
        {
          "step": "Enqueue 10..50, try 60",
          "detail": "`front = 0, rear = 4`; `(4+1)%5 == 0 == front`, so `60` is rejected."
        },
        {
          "step": "Dequeue twice",
          "detail": "Removes `10` and `20`; `front` becomes `2`, freeing slots `0` and `1`."
        },
        {
          "step": "Enqueue 60 and 70",
          "detail": "`rear` wraps to `0` (`60`) and `1` (`70`)! Display prints `30 40 50 60 70`."
        },
        {
          "step": "Dequeue 6 times",
          "detail": "Empties all 5 items, resets to `-1`, and the 6th call prints `Queue is Empty!`."
        }
      ],
      "timeComplexity": "Enqueue, Dequeue, Peek: O(1), Display: O(n), Space: O(MAX)"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(cap)",
        "avg": "O(cap)",
        "worst": "O(cap)",
        "space": "O(cap)",
        "why": "Allocates one contiguous buffer of fixed size `cap` upfront."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Writes `buf[tail]` and advances `tail` modulo `cap` — zero resizing or allocation."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan over active logical offsets `(head + i) % cap`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`front()`/`rear()` are `O(1)`, and logical offset `k` is directly `(head + k) % cap` in the ring array."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "By value requires linear scan (`O(n)`); by logical offset is `O(1)`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`dequeue()` is `O(1)`; deleting a middle element shifts logical elements backward (`O(n)`)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Walks `i = 0..count-1` using `(head + i) % cap`."
      }
    ],
    "note": "In performance-critical code, choosing `cap` as a power of 2 lets you replace the slow `% cap` division instruction with a single bitwise AND: `idx & (cap - 1)`."
  },
  "practicalUses": {
    "realWorld": [
      "Real-time audio/video DMA buffers and network card Rx/Tx rings",
      "Embedded firmware UART/SPI serial receive buffers",
      "OS kernel `dmesg` / flight-recorder logs that overwrite the oldest entries when full",
      "Lock-free SPSC queues in high-frequency trading & game engines"
    ],
    "programming": [
      "Fixed-capacity thread pools & bounded producer-consumer channels",
      "Sliding-window average / telemetry collectors",
      "Rate limiters storing last `K` request timestamps"
    ],
    "competitive": [
      "Fixed-window FIFO simulation problems",
      "BFS over grids when preallocating an exact `R*C` buffer for zero overhead",
      "Implementing custom circular deque/queue designs"
    ],
    "interviews": [
      "Design Circular Queue (LeetCode 622) — handle empty, full, front, rear cleanly",
      "Why power-of-2 capacity speeds up modulo wrap-around",
      "How to distinguish empty vs full (`count` vs sacrificed slot)"
    ],
    "algorithms": [
      "Bounded Producer-Consumer Buffering",
      "Fixed-Window Moving Average",
      "Fast Bitmask Ring Indexing"
    ],
    "problems": [
      "LeetCode 622 — Design Circular Queue",
      "LeetCode 641 — Design Circular Deque",
      "LeetCode 346 — Moving Average from Data Stream",
      "GeeksforGeeks — Implement Circular Queue using Array"
    ]
  }
});
