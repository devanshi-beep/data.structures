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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n\nclass CircularQueue {\nprivate:\n    int* buf;\n    int cap;\n    int head;    // index of current front\n    int tail;    // index where next enqueue will write\n    int count;\n\npublic:\n    explicit CircularQueue(int capacity = 5)\n        : buf(nullptr), cap(capacity > 0 ? capacity : 5), head(0), tail(0), count(0) {\n        buf = new int[cap];\n    }\n\n    CircularQueue(const CircularQueue&) = delete;\n    CircularQueue& operator=(const CircularQueue&) = delete;\n\n    ~CircularQueue() {\n        delete[] buf;\n    }\n\n    bool empty() const { return count == 0; }\n    bool full() const { return count == cap; }\n    int size() const { return count; }\n    int capacity() const { return cap; }\n\n    // CREATE: Enqueue at rear with wrap-around - O(1)\n    bool enqueue(int val) {\n        if (full()) {\n            return false; // overflow rejected cleanly\n        }\n        buf[tail] = val;\n        tail = (tail + 1) % cap;\n        ++count;\n        return true;\n    }\n\n    // READ: Inspect front element - O(1)\n    int front() const {\n        if (empty()) {\n            throw std::underflow_error(\"front(): circular queue is empty\");\n        }\n        return buf[head];\n    }\n\n    // READ: Inspect rear element - O(1)\n    int rear() const {\n        if (empty()) {\n            throw std::underflow_error(\"rear(): circular queue is empty\");\n        }\n        int rearIdx = (tail - 1 + cap) % cap;\n        return buf[rearIdx];\n    }\n\n    // DELETE: Dequeue from front with wrap-around - O(1)\n    int dequeue() {\n        if (empty()) {\n            throw std::underflow_error(\"dequeue(): circular queue is empty\");\n        }\n        int val = buf[head];\n        head = (head + 1) % cap;\n        --count;\n        return val;\n    }\n\n    // --- Auxiliary CRUD helpers operating across logical ring order (O(n)) ---\n\n    // READ: Search logical 0-based position from front, or -1 - O(n)\n    int search(int target) const {\n        for (int i = 0; i < count; ++i) {\n            if (buf[(head + i) % cap] == target) {\n                return i;\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE: Update first matching value in logical FIFO order - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        for (int i = 0; i < count; ++i) {\n            int idx = (head + i) % cap;\n            if (buf[idx] == oldVal) {\n                buf[idx] = newVal;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    // DELETE: Delete first matching value and compact ring logically - O(n)\n    bool deleteValue(int target) {\n        int foundOffset = search(target);\n        if (foundOffset == -1) return false;\n\n        for (int i = foundOffset; i < count - 1; ++i) {\n            int dst = (head + i) % cap;\n            int src = (head + i + 1) % cap;\n            buf[dst] = buf[src];\n        }\n        tail = (tail - 1 + cap) % cap;\n        --count;\n        return true;\n    }\n\n    // READ: Print logical FIFO order + physical ring indices\n    void display() const {\n        if (empty()) {\n            std::cout << \"[empty] (head=\" << head << \", tail=\" << tail << \")\\n\";\n            return;\n        }\n        std::cout << \"[front] \";\n        for (int i = 0; i < count; ++i) {\n            std::cout << buf[(head + i) % cap];\n            if (i + 1 < count) std::cout << \" <- \";\n        }\n        std::cout << \" [rear] (head=\" << head << \", tail=\" << tail\n                  << \", size=\" << count << \"/\" << cap << \")\\n\";\n    }\n\n    void displayRawSlots() const {\n        std::cout << \"raw slots: [\";\n        for (int i = 0; i < cap; ++i) {\n            bool active = false;\n            for (int k = 0; k < count; ++k) {\n                if ((head + k) % cap == i) {\n                    active = true;\n                    break;\n                }\n            }\n            if (active) std::cout << buf[i];\n            else std::cout << \"_\";\n            if (i + 1 < cap) std::cout << \", \";\n        }\n        std::cout << \"]\\n\";\n    }\n};\n\nint main() {\n    CircularQueue cq(5);\n\n    std::cout << \"Initial: \";\n    cq.display();\n\n    // CREATE: fill ring buffer with 10..50\n    for (int x : {10, 20, 30, 40, 50}) {\n        cq.enqueue(x);\n    }\n    std::cout << \"After enqueue(10..50): \";\n    cq.display();\n    std::cout << \"Attempt enqueue(60) when full -> \"\n              << (cq.enqueue(60) ? \"ok\" : \"rejected (full)\") << \"\\n\";\n\n    // READ\n    std::cout << \"front() -> \" << cq.front() << \", rear() -> \" << cq.rear() << \"\\n\";\n    std::cout << \"search(30) -> logical offset \" << cq.search(30) << \"\\n\";\n\n    // UPDATE\n    cq.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    cq.display();\n\n    // DELETE arbitrary element\n    cq.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    cq.display();\n\n    // Demonstrate true circular wrap-around reuse!\n    std::cout << \"dequeue() -> \" << cq.dequeue() << \"\\n\";\n    cq.enqueue(60);\n    cq.enqueue(70);\n    std::cout << \"After dequeue + enqueue(60, 70) [wrap-around]: \";\n    cq.display();\n    cq.displayRawSlots();\n\n    // Underflow check\n    CircularQueue emptyCq(3);\n    try {\n        emptyCq.dequeue();\n    } catch (const std::underflow_error& e) {\n        std::cout << \"Caught underflow: \" << e.what() << \"\\n\";\n    }\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty] (head=0, tail=0)\nAfter enqueue(10..50): [front] 10 <- 20 <- 30 <- 40 <- 50 [rear] (head=0, tail=0, size=5/5)\nAttempt enqueue(60) when full -> rejected (full)\nfront() -> 10, rear() -> 50\nsearch(30) -> logical offset 2\nAfter updateValue(30, 35): [front] 10 <- 20 <- 35 <- 40 <- 50 [rear] (head=0, tail=0, size=5/5)\nAfter deleteValue(20): [front] 10 <- 35 <- 40 <- 50 [rear] (head=0, tail=4, size=4/5)\ndequeue() -> 10\nAfter dequeue + enqueue(60, 70) [wrap-around]: [front] 35 <- 40 <- 50 <- 60 <- 70 [rear] (head=1, tail=1, size=5/5)\nraw slots: [70, 35, 40, 50, 60]\nCaught underflow: dequeue(): circular queue is empty",
    "codeSections": [
      {
        "title": "count-Tracked Ring Buffer",
        "explanation": "Maintains `head`, `tail`, and `count` so all `cap` slots are usable and `empty()`/`full()` are unambiguous `O(1)` checks."
      },
      {
        "title": "Safe Backward Wrap-Around",
        "explanation": "`rear()` and `deleteValue()` compute `(tail - 1 + cap) % cap` to stay non-negative in C++ when `tail == 0`."
      },
      {
        "title": "Wrap-Around Visualization",
        "explanation": "`main()` dequeues `10` and enqueues `60, 70`, then calls `displayRawSlots()` to prove slots `0` and `1` were physically reused while logical FIFO order stayed intact."
      }
    ],
    "stlApplicable": false,
    "stlName": "None (fixed-capacity ring buffer not in C++17 STL)",
    "stlNote": "C++17 STL does not ship a fixed-capacity ring buffer. `std::queue<T>` wraps `std::deque<T>` (dynamically growing chunked array). For bounded ring buffers in production C++, developers either write the ~40-line class above or use `boost::circular_buffer<T>`.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
