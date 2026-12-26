window.DSA_REGISTER_DS({
  "id": "deques",
  "num": 13,
  "category": "A",
  "title": "Deques",
  "shortDesc": "A double-ended queue supporting O(1) insertion and deletion at BOTH front and back, plus O(1) random access when backed by a circular array or chunked map.",
  "parentRelationship": "Generalizes both **Stack (#10)** and **Queue (#11)**: restrict to one end and it acts as a Stack; push back / pop front and it acts as a Queue. Backed by a resizing **Circular Queue (#12)** from scratch, or a chunked array map in `std::deque`.",
  "tags": [
    "Linear",
    "Double-Ended",
    "O(1) Both Ends",
    "Random Access",
    "Sliding Window"
  ],
  "intro": {
    "what": "A **Deque** (pronounced *deck*, short for **Double-Ended Queue**) allows elements to be inserted and removed at **both** the front and the back in `O(1)` time. Array-based deques (including C++ `std::deque`) also give `O(1)` random access (`at(i)` / `operator[]`).",
    "purpose": "To unify stack, queue, and random-access workflows in one versatile structure where work or windows grow and shrink from either end.",
    "whyDeveloped": "Neither a stack (one end), a plain queue (front-remove / back-insert only), nor `std::vector` (`O(n)` `push_front` / `pop_front`) efficiently supports dynamic operations at both ends simultaneously.",
    "problemSolved": "Eliminates `O(n)` shifting on front operations while keeping `O(1)` indexing and much better locality than linked lists.",
    "whereUsed": [
      "Work-stealing thread pool schedulers (owner pops from back; thieves steal from front)",
      "Sliding window maximum/minimum algorithms (monotonic deque #50)",
      "0-1 BFS (push 0-weight neighbors to front, 1-weight neighbors to back)",
      "Bounded undo/redo histories (evict oldest from front, push newest at back)"
    ],
    "whenToUse": [
      "You need fast `push/pop` at **both** ends",
      "You need `O(1)` `push_front` without switching to `std::list`",
      "You are implementing sliding-window extrema or 0-1 BFS",
      "You want queue/stack growth without invalidating references to existing elements (in `std::deque`)"
    ],
    "whenToAvoid": [
      "You need strictly **contiguous** memory (e.g., passing `.data()` to a C API — use `std::vector` #5)",
      "You only ever push/pop at the back (`std::vector` is faster and simpler)",
      "Frequent arbitrary middle insertions/deletions dominate (use `std::list` / CDLL #9)"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch `Deque` uses a **resizing circular dynamic array** storing `buf`, `cap`, `head`, and `count`. `tail` is computed on demand as `(head + count) % cap`. `pushFront` steps `head` backward via `(head - 1 + cap) % cap`. When `count == cap`, `grow()` allocates `2 * cap`, linearizes active elements starting at index `0`, and resets `head = 0`.\n\nIn contrast, C++ `std::deque` allocates fixed-size memory **chunks (blocks)** indexed by a central pointer array (`map`). That avoids copying existing elements during growth!",
    "memoryLayout": "From-scratch circular array: single contiguous heap buffer with wrap-around. C++ `std::deque`: segmented array of fixed-size chunks (typically 512B–4KB) — contiguous inside each chunk, non-contiguous across chunks.",
    "organization": "Elements span logical indices `0..count-1`, mapped to physical slot `(head + i) % cap`. Both ends grow freely without shifting existing items.",
    "accessMechanism": "Random access `at(i)` computes `buf[(head + i) % cap]` in `O(1)`. `std::deque` computes `(chunk_idx, offset)` via integer division/modulo in `O(1)`.",
    "properties": [
      "`pushFront`, `pushBack`, `popFront`, `popBack`, and `at(i)` are all `O(1)` (push amortized on resize)",
      "Strictly subsumes both Stack (`pushBack`/`popBack`) and Queue (`pushBack`/`popFront`)",
      "`std::deque` never moves existing elements when pushing at front or back (references remain valid!)",
      "`std::deque` is NOT contiguous — it has no `.data()` member function",
      "Middle insert/erase requires shifting up to `n/2` elements (`O(n)`)"
    ],
    "allocation": "From-scratch: single dynamic buffer doubling capacity on overflow (`O(n)` copy, amortized `O(1)` push). `std::deque`: allocates a new fixed-size chunk on demand without copying existing elements.",
    "pointersRefs": "Stores `int* buf` owned by `Deque`, released in `~Deque()`. Copy ctor/assignment deleted to prevent double-frees.",
    "diagram": "Circular Dynamic Array Deque (cap=8, head=7, count=6):\n\n  idx:    0    1    2    3    4    5    6    7\n       +----+----+----+----+----+----+----+----+\n       | 10 | 20 | 30 | 40 | 50 |    |    |  5 |\n       +----+----+----+----+----+----+----+----+\n                              ^              ^\n                        tail=5 (next)      head=7 (front)\n\n  Logical view:  [front] 5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50 [back]\n  pushFront(x):  head = (head - 1 + cap) % cap; buf[head] = x;\n  pushBack(x):   buf[(head + count) % cap] = x;"
  },
  "crud": {
    "create": {
      "summary": "Insert at either end in `O(1)` amortized time; middle insertion shifts elements (`O(n)`).",
      "details": [
        "`pushFront(val)`: decrement `head` modulo `cap` and write (`O(1)` amortized)",
        "`pushBack(val)`: write at `(head + count) % cap` and increment `count` (`O(1)` amortized)",
        "If `count == cap`, `grow()` doubles capacity and linearizes active items starting at `0`"
      ]
    },
    "read": {
      "summary": "`front()`, `back()`, and `at(idx)` are all `O(1)`; value search scans linearly in `O(n)`.",
      "details": [
        "`at(idx)` returns `buf[(head + idx) % cap]` directly without traversal",
        "`search(target)` walks logical offsets `0..count-1` (`O(n)`)"
      ]
    },
    "update": {
      "summary": "Update by index is `O(1)`; update by value searches first (`O(n)`).",
      "details": [
        "`updateAt(idx, newVal)` overwrites `buf[(head + idx) % cap]` in `O(1)`",
        "`updateValue(oldVal, newVal)` uses `search()` then writes in place (`O(n)`)"
      ]
    },
    "deleteOp": {
      "summary": "Pop from either end in `O(1)`; delete from the middle shifts remaining elements (`O(n)`).",
      "details": [
        "`popFront()` advances `head = (head + 1) % cap` and decrements `count` (`O(1)`)",
        "`popBack()` simply decrements `count` (`O(1)`)",
        "`deleteValue(target)` finds `idx` and shifts `idx+1..count-1` left by one modular slot (`O(n)`)"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty Deque(cap=4)",
        "state": "head=0, count=0, cap=4 -> [empty]"
      },
      {
        "step": "2",
        "operation": "pushBack(10, 20, 30, 40, 50)",
        "state": "[front] 10 <-> 20 <-> 30 <-> 40 <-> 50 [back] (cap grew 4->8)"
      },
      {
        "step": "3",
        "operation": "pushFront(5), at(3), search(30)",
        "state": "5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50; at(3)=30, search(30)=3"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "5 <-> 10 <-> 20 <-> 35 <-> 40 <-> 50"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "5 <-> 10 <-> 35 <-> 40 <-> 50"
      },
      {
        "step": "6",
        "operation": "popFront() & popBack()",
        "state": "popFront=5, popBack=50 -> [front] 10 <-> 35 <-> 40 [back]"
      }
    ],
    "specialCases": {
      "summary": "Deques combine queue flexibility with `O(1)` indexing, with only two main caveats: non-contiguity in `std::deque` and `O(n)` middle edits.",
      "limitations": [
        {
          "title": "Middle Insert/Delete Shifts Elements",
          "explanation": "Even though both ends are `O(1)`, modifying an interior index must shift up to `n/2` items (toward the nearer end in optimal implementations).",
          "workaround": "Use `std::list` / CDLL (#9) if frequent middle insertion/deletion with saved iterators is required.",
          "complexity": "O(n)"
        },
        {
          "title": "std::deque Is Not Contiguous",
          "explanation": "Because `std::deque` stores data in multiple fixed-size chunks, you cannot take `&dq[0]` and treat the whole deque as a C array.",
          "workaround": "Use `std::vector` (#5) when contiguous memory or `.data()` interoperability is required.",
          "complexity": "O(1) indirection overhead"
        },
        {
          "title": "Iterator Invalidation on std::deque",
          "explanation": "Pushing/popping at front or back in `std::deque` invalidates **iterators** (because the central pointer map may reallocate), even though **references/pointers** to existing elements stay valid!",
          "workaround": "Re-fetch iterators after mutating ends, or store integer indices / references carefully.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAX = 5;\nint arr[MAX];\nint front = -1, rear = -1;\n\nbool isFull() {\n    return (rear + 1) % MAX == front;\n}\n\nbool isEmpty() {\n    return front == -1;\n}\n\nvoid insertFront(int x) {\n    if (isFull()) {\n        cout << \"Deque is Full! Cannot insert \" << x << endl;\n        return;\n    }\n    if (isEmpty()) front = rear = 0;\n    else front = (front - 1 + MAX) % MAX;\n    arr[front] = x;\n    cout << \"Inserted front: \" << x << endl;\n}\n\nvoid insertRear(int x) {\n    if (isFull()) {\n        cout << \"Deque is Full! Cannot insert \" << x << endl;\n        return;\n    }\n    if (isEmpty()) front = rear = 0;\n    else rear = (rear + 1) % MAX;\n    arr[rear] = x;\n    cout << \"Inserted rear: \" << x << endl;\n}\n\nvoid deleteFront() {\n    if (isEmpty()) {\n        cout << \"Deque is Empty!\" << endl;\n        return;\n    }\n    cout << \"Deleted front: \" << arr[front] << endl;\n    if (front == rear) front = rear = -1;\n    else front = (front + 1) % MAX;\n}\n\nvoid deleteRear() {\n    if (isEmpty()) {\n        cout << \"Deque is Empty!\" << endl;\n        return;\n    }\n    cout << \"Deleted rear: \" << arr[rear] << endl;\n    if (front == rear) front = rear = -1;\n    else rear = (rear - 1 + MAX) % MAX;\n}\n\nvoid display() {\n    if (isEmpty()) {\n        cout << \"Deque is Empty!\" << endl;\n        return;\n    }\n    cout << \"Deque: \";\n    int i = front;\n    while (true) {\n        cout << arr[i] << \" \";\n        if (i == rear) break;\n        i = (i + 1) % MAX;\n    }\n    cout << endl;\n}\n\nint main() {\n    insertRear(10);\n    insertRear(20);\n    insertFront(5);\n    insertRear(30);\n    insertFront(1);\n    insertRear(99);\n    display();\n    deleteFront();\n    deleteRear();\n    display();\n    deleteFront();\n    deleteFront();\n    deleteFront();\n    deleteRear();\n    display();\n    return 0;\n}",
    "scratchOutput": "Inserted rear: 10\nInserted rear: 20\nInserted front: 5\nInserted rear: 30\nInserted front: 1\nDeque is Full! Cannot insert 99\nDeque: 1 5 10 20 30 \nDeleted front: 1\nDeleted rear: 30\nDeque: 5 10 20 \nDeleted front: 5\nDeleted front: 10\nDeleted front: 20\nDeque is Empty!\nDeque is Empty!",
    "codeSections": [
      {
        "title": "Circular Buffer Helpers",
        "explanation": "`isFull()` checks `(rear + 1) % MAX == front` and `isEmpty()` checks `front == -1`, reused cleanly by all four end operations."
      },
      {
        "title": "Safe Backward Wrap-Around",
        "explanation": "`insertFront()` and `deleteRear()` use `(index - 1 + MAX) % MAX` so stepping left from index `0` wraps safely to `MAX - 1` instead of becoming `-1`."
      },
      {
        "title": "Insert & Delete at Both Ends",
        "explanation": "All four operations (`insertFront`, `insertRear`, `deleteFront`, `deleteRear`) run in `O(1)` time and reset `front = rear = -1` when emptying."
      },
      {
        "title": "display()",
        "explanation": "Walks from `front` to `rear` with `% MAX` so elements always appear in logical front-to-rear order."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<T>",
    "stlNote": "Defined in `<deque>`, `std::deque<T>` is the default backing container for both `std::stack` and `std::queue`. It exposes random-access iterators, `push_front`/`push_back`, `pop_front`/`pop_back`, `[]`/`at()`, `insert()`, and `erase()`.",
    "stlCode": "#include <iostream>\n#include <deque>\nusing namespace std;\n\nint main() {\n    deque<int> dq;\n    dq.push_back(10);\n    dq.push_back(20);\n    dq.push_front(5);\n    dq.push_front(1);\n\n    cout << \"Deque: \";\n    for (int i = 0; i < (int)dq.size(); i++)\n        cout << dq[i] << \" \";\n    cout << endl;\n\n    cout << \"Front: \" << dq.front() << \", Back: \" << dq.back() << endl;\n\n    dq.pop_front();\n    dq.pop_back();\n    cout << \"After pops: \";\n    for (int x : dq)\n        cout << x << \" \";\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Deque: 1 5 10 20 \nFront: 1, Back: 20\nAfter pops: 5 10 ",
    "stlHighlights": [
      {
        "aspect": "Header & Architecture",
        "detail": "`#include <deque>`; segmented chunked array (map of pointers to fixed-size blocks)."
      },
      {
        "aspect": "Why `std::deque` Backs `stack`/`queue`",
        "detail": "Offers `O(1)` operations at both ends without copying existing objects during growth."
      },
      {
        "aspect": "Random Access Iterators",
        "detail": "Works with `std::sort`, `std::find`, `std::binary_search`, and `it - dq.begin()`."
      },
      {
        "aspect": "Reference Stability",
        "detail": "Pushing at either end keeps existing element pointers/references valid (unlike `std::vector`), though iterators are invalidated."
      }
    ],
    "codeGuide": {
      "problem": "Implement a Double-Ended Queue (Deque) using a circular array supporting O(1) insertion and deletion at both front and rear.",
      "approach": [
        "Use `int arr[MAX]` with `front = rear = -1` and circular wrap-around.",
        "Move forward with `(idx + 1) % MAX` for `insertRear` and `deleteFront`.",
        "Move backward with `(idx - 1 + MAX) % MAX` for `insertFront` and `deleteRear`.",
        "Handle empty/full checks and single-element reset (`front == rear`)."
      ],
      "explanation": [
        {
          "line": "return (rear + 1) % MAX == front;",
          "note": "Circular buffer full check shared by both insert functions."
        },
        {
          "line": "front = (front - 1 + MAX) % MAX;",
          "note": "Adding `MAX` before `% MAX` keeps the index non-negative when `front == 0`."
        },
        {
          "line": "rear = (rear - 1 + MAX) % MAX;",
          "note": "Steps `rear` backward safely for `deleteRear()`."
        },
        {
          "line": "if (front == rear) front = rear = -1;",
          "note": "Resets both indices when the last remaining element is removed."
        }
      ],
      "dryRun": [
        {
          "step": "insertRear 10, 20; insertFront 5; insertRear 30; insertFront 1",
          "detail": "Wraps `front` backward; logical deque is `1 5 10 20 30`."
        },
        {
          "step": "insertRear 99",
          "detail": "`isFull()` is true, so `99` is rejected."
        },
        {
          "step": "deleteFront & deleteRear",
          "detail": "Removes `1` from front and `30` from rear; deque becomes `5 10 20`."
        },
        {
          "step": "Delete remaining + 1 extra",
          "detail": "Clears `5, 10, 20`, resets to empty, then `deleteRear()` prints `Deque is Empty!`."
        }
      ],
      "timeComplexity": "Insert/Delete at front or rear: O(1), Display: O(n), Space: O(MAX)"
    },
    "stlGuide": {
      "problem": "Demonstrate inserting, deleting, and indexing elements at both ends using C++ STL `std::deque`.",
      "approach": [
        "Include `<deque>` and declare `deque<int> dq;`.",
        "Use `push_front`/`push_back` to insert at either end and `pop_front`/`pop_back` to remove.",
        "Access elements directly with `front()`, `back()`, or `dq[i]`."
      ],
      "explanation": [
        {
          "line": "dq.push_front(5); dq.push_back(20);",
          "note": "Both ends support O(1) amortized insertion."
        },
        {
          "line": "dq[i]",
          "note": "Unlike `std::queue`, `std::deque` supports random access indexing."
        },
        {
          "line": "dq.pop_front(); dq.pop_back();",
          "note": "Removes elements from both ends in O(1) time."
        }
      ],
      "dryRun": [
        {
          "step": "Push 10, 20 back and 5, 1 front",
          "detail": "Deque contents: `1 5 10 20`."
        },
        {
          "step": "Check front and back",
          "detail": "`front() = 1`, `back() = 20`."
        },
        {
          "step": "pop_front and pop_back",
          "detail": "Removes `1` and `20`, leaving `5 10`."
        }
      ],
      "timeComplexity": "push/pop at both ends & operator[]: O(1), Traversal: O(n)"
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
        "why": "Initializes small buffer (`cap=4`) or empty chunk map."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(1)*",
        "why": "Both ends are `O(1)` amortized (`std::deque` avoids element copy); middle insert shifts up to `n/2` items."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan over unsorted elements (`O(log n)` via binary search if sorted)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`front()`, `back()`, and `at(i)` compute the slot directly via modulo/chunk arithmetic."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "By index is `O(1)`; by value must search first (`O(n)`)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`popFront`/`popBack` are `O(1)`; middle delete shifts elements (`O(n)`)."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Sequential iteration across logical offsets or random-access iterators."
      }
    ],
    "note": "`std::deque` has slightly higher constant-factor overhead than `std::vector` for `operator[]` and linear iteration (one extra pointer indirection across chunk boundaries), so prefer `std::vector` unless you actually need `push_front`/`pop_front` or reference stability."
  },
  "practicalUses": {
    "realWorld": [
      "Work-stealing schedulers (Java ForkJoin, Tokio, Go-style task queues)",
      "Undo history with capped length (drop oldest from front, append newest at back)",
      "Browser forward/back history buffers",
      "Text editor scrolling caches & streaming windows"
    ],
    "programming": [
      "Default backing store for C++ `std::stack` and `std::queue`",
      "0-1 BFS shortest paths in graphs with edge weights `{0, 1}`",
      "Palindrome checking by comparing `front()` and `back()` inward"
    ],
    "competitive": [
      "Sliding Window Maximum / Minimum (Monotonic Deque #50) in `O(n)`",
      "Shortest Subarray with Sum at Least K (prefix sums + monotonic deque)",
      "0-1 BFS avoiding `O(log V)` Dijkstra overhead"
    ],
    "interviews": [
      "Sliding Window Maximum (LeetCode 239)",
      "Design Circular Deque (LeetCode 641)",
      "Compare `std::vector` vs `std::deque` internal layouts and iterator invalidation"
    ],
    "algorithms": [
      "Monotonic Deque Sliding Window",
      "0-1 Breadth-First Search",
      "Work-Stealing Task Scheduling"
    ],
    "problems": [
      "LeetCode 239 — Sliding Window Maximum",
      "LeetCode 862 — Shortest Subarray with Sum at Least K",
      "LeetCode 641 — Design Circular Deque",
      "LeetCode 2290 — Minimum Obstacle Removal to Reach Corner (0-1 BFS)"
    ]
  }
});
