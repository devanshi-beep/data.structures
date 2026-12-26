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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n\nclass Deque {\nprivate:\n    int* buf;\n    int cap;\n    int head;    // index of current front\n    int count;\n\n    void grow() {\n        int newCap = cap * 2;\n        int* next = new int[newCap];\n        for (int i = 0; i < count; ++i) {\n            next[i] = buf[(head + i) % cap]; // linearize from index 0\n        }\n        delete[] buf;\n        buf = next;\n        cap = newCap;\n        head = 0;\n    }\n\npublic:\n    explicit Deque(int initialCap = 4)\n        : buf(nullptr), cap(initialCap > 0 ? initialCap : 4), head(0), count(0) {\n        buf = new int[cap];\n    }\n\n    Deque(const Deque&) = delete;\n    Deque& operator=(const Deque&) = delete;\n\n    ~Deque() {\n        delete[] buf;\n    }\n\n    bool empty() const { return count == 0; }\n    int size() const { return count; }\n    int capacity() const { return cap; }\n\n    // CREATE: Push to front - O(1) amortized\n    void pushFront(int val) {\n        if (count == cap) grow();\n        head = (head - 1 + cap) % cap; // safe negative wrap-around\n        buf[head] = val;\n        ++count;\n    }\n\n    // CREATE: Push to back - O(1) amortized\n    void pushBack(int val) {\n        if (count == cap) grow();\n        int tailIdx = (head + count) % cap;\n        buf[tailIdx] = val;\n        ++count;\n    }\n\n    // READ: Front / Back / Random access - O(1)\n    int front() const {\n        if (empty()) throw std::underflow_error(\"front(): deque is empty\");\n        return buf[head];\n    }\n\n    int back() const {\n        if (empty()) throw std::underflow_error(\"back(): deque is empty\");\n        return buf[(head + count - 1) % cap];\n    }\n\n    int at(int idx) const {\n        if (idx < 0 || idx >= count) {\n            throw std::out_of_range(\"at(): index out of range\");\n        }\n        return buf[(head + idx) % cap];\n    }\n\n    // READ: Search first occurrence - O(n)\n    int search(int target) const {\n        for (int i = 0; i < count; ++i) {\n            if (buf[(head + i) % cap] == target) return i;\n        }\n        return -1;\n    }\n\n    // UPDATE: Update by index - O(1)\n    void updateAt(int idx, int newVal) {\n        if (idx < 0 || idx >= count) {\n            throw std::out_of_range(\"updateAt(): index out of range\");\n        }\n        buf[(head + idx) % cap] = newVal;\n    }\n\n    // UPDATE: Update first matching value - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        buf[(head + idx) % cap] = newVal;\n        return true;\n    }\n\n    // DELETE: Pop from front - O(1)\n    int popFront() {\n        if (empty()) throw std::underflow_error(\"popFront(): deque is empty\");\n        int val = buf[head];\n        head = (head + 1) % cap;\n        --count;\n        return val;\n    }\n\n    // DELETE: Pop from back - O(1)\n    int popBack() {\n        if (empty()) throw std::underflow_error(\"popBack(): deque is empty\");\n        int idx = (head + count - 1) % cap;\n        int val = buf[idx];\n        --count;\n        return val;\n    }\n\n    // DELETE: Delete first matching value - O(n)\n    bool deleteValue(int target) {\n        int idx = search(target);\n        if (idx == -1) return false;\n        for (int i = idx; i < count - 1; ++i) {\n            buf[(head + i) % cap] = buf[(head + i + 1) % cap];\n        }\n        --count;\n        return true;\n    }\n\n    void display() const {\n        if (empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        std::cout << \"[front] \";\n        for (int i = 0; i < count; ++i) {\n            std::cout << buf[(head + i) % cap];\n            if (i + 1 < count) std::cout << \" <-> \";\n        }\n        std::cout << \" [back] (size=\" << count << \", cap=\" << cap << \")\\n\";\n    }\n};\n\nint main() {\n    Deque dq;\n\n    std::cout << \"Initial: \";\n    dq.display();\n\n    // CREATE: 10..50 (mix pushBack to populate 10..50, trigger resize 4->8)\n    for (int x : {10, 20, 30, 40, 50}) {\n        dq.pushBack(x);\n    }\n    std::cout << \"After pushBack(10..50): \";\n    dq.display();\n\n    // Demonstrate pushFront wrapping around head\n    dq.pushFront(5);\n    std::cout << \"After pushFront(5): \";\n    dq.display();\n\n    // READ: O(1) ends + O(1) random access + O(n) search\n    std::cout << \"front() -> \" << dq.front() << \", back() -> \" << dq.back()\n              << \", at(3) -> \" << dq.at(3) << \"\\n\";\n    std::cout << \"search(30) -> index \" << dq.search(30) << \"\\n\";\n\n    // UPDATE\n    dq.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    dq.display();\n\n    // DELETE (middle, front, back)\n    dq.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    dq.display();\n\n    std::cout << \"popFront() -> \" << dq.popFront() << \"\\n\";\n    std::cout << \"popBack() -> \" << dq.popBack() << \"\\n\";\n    std::cout << \"Final: \";\n    dq.display();\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nAfter pushBack(10..50): [front] 10 <-> 20 <-> 30 <-> 40 <-> 50 [back] (size=5, cap=8)\nAfter pushFront(5): [front] 5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50 [back] (size=6, cap=8)\nfront() -> 5, back() -> 50, at(3) -> 30\nsearch(30) -> index 3\nAfter updateValue(30, 35): [front] 5 <-> 10 <-> 20 <-> 35 <-> 40 <-> 50 [back] (size=6, cap=8)\nAfter deleteValue(20): [front] 5 <-> 10 <-> 35 <-> 40 <-> 50 [back] (size=5, cap=8)\npopFront() -> 5\npopBack() -> 50\nFinal: [front] 10 <-> 35 <-> 40 [back] (size=3, cap=8)",
    "codeSections": [
      {
        "title": "Circular Dynamic Buffer with grow()",
        "explanation": "When `count == cap`, `grow()` doubles capacity and copies logical elements starting at index `0`, resetting `head = 0` so modular math remains trivial."
      },
      {
        "title": "Safe Negative Wrap-Around",
        "explanation": "`pushFront` uses `(head - 1 + cap) % cap` so stepping left from index `0` lands cleanly at `cap - 1`."
      },
      {
        "title": "Unified Stack + Queue + Indexing API",
        "explanation": "Demonstrates `pushFront`, `pushBack`, `popFront`, `popBack`, `at(i)`, `search`, `updateValue`, and `deleteValue` all in one clean class."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<T>",
    "stlNote": "Defined in `<deque>`, `std::deque<T>` is the default backing container for both `std::stack` and `std::queue`. It exposes random-access iterators, `push_front`/`push_back`, `pop_front`/`pop_back`, `[]`/`at()`, `insert()`, and `erase()`.",
    "stlCode": "#include <iostream>\n#include <deque>\n#include <algorithm>\n\nvoid printDeque(const std::deque<int>& dq) {\n    if (dq.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    std::cout << \"[front] \";\n    for (std::size_t i = 0; i < dq.size(); ++i) {\n        std::cout << dq[i];\n        if (i + 1 < dq.size()) std::cout << \" <-> \";\n    }\n    std::cout << \" [back] (size=\" << dq.size() << \")\\n\";\n}\n\nint main() {\n    std::deque<int> dq;\n\n    // CREATE\n    for (int x : {10, 20, 30, 40, 50}) {\n        dq.push_back(x);\n    }\n    std::cout << \"After push_back(10..50): \";\n    printDeque(dq);\n\n    dq.push_front(5);\n    std::cout << \"After push_front(5): \";\n    printDeque(dq);\n\n    // READ: O(1) random access & ends + O(n) find\n    std::cout << \"front() -> \" << dq.front() << \", back() -> \" << dq.back()\n              << \", dq[3] -> \" << dq[3] << \"\\n\";\n    auto it = std::find(dq.begin(), dq.end(), 30);\n    if (it != dq.end()) {\n        std::cout << \"find(30) -> index \" << (it - dq.begin()) << \"\\n\";\n    }\n\n    // UPDATE: O(1) at iterator/index\n    if (it != dq.end()) *it = 35;\n    std::cout << \"After update(30 -> 35): \";\n    printDeque(dq);\n\n    // DELETE: middle O(n), ends O(1)\n    auto delIt = std::find(dq.begin(), dq.end(), 20);\n    if (delIt != dq.end()) dq.erase(delIt);\n    std::cout << \"After erase(20): \";\n    printDeque(dq);\n\n    dq.pop_front();\n    dq.pop_back();\n    std::cout << \"After pop_front() & pop_back(): \";\n    printDeque(dq);\n\n    return 0;\n}\n",
    "stlOutput": "After push_back(10..50): [front] 10 <-> 20 <-> 30 <-> 40 <-> 50 [back] (size=5)\nAfter push_front(5): [front] 5 <-> 10 <-> 20 <-> 30 <-> 40 <-> 50 [back] (size=6)\nfront() -> 5, back() -> 50, dq[3] -> 30\nfind(30) -> index 3\nAfter update(30 -> 35): [front] 5 <-> 10 <-> 20 <-> 35 <-> 40 <-> 50 [back] (size=6)\nAfter erase(20): [front] 5 <-> 10 <-> 35 <-> 40 <-> 50 [back] (size=5)\nAfter pop_front() & pop_back(): [front] 10 <-> 35 <-> 40 [back] (size=3)",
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
