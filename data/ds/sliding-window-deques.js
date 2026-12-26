window.DSA_REGISTER_DS({
  "id": "sliding-window-deques",
  "num": 50,
  "category": "E",
  "title": "Deques for Sliding Window Problems",
  "shortDesc": "Using a double-ended queue's O(1) front/back operations to maintain dynamic window extrema and bounds in strict O(n) time.",
  "parentRelationship": "Problem-solving application pattern built directly on a **Deque** (#13) and **Monotonic Queue** (#49).",
  "tags": [
    "Deque",
    "Sliding Window",
    "O(n)",
    "Two Pointers",
    "Streaming"
  ],
  "intro": {
    "what": "Using a **Double-Ended Queue (Deque)** for sliding window problems pairs two-pointer window boundaries (`left`, `right`) with a deque of **candidate indices**. The front expires old indices leaving the window, while the back prunes dominated indices entering the window.",
    "purpose": "To evaluate sliding window aggregates (maximum, minimum, max-min difference, prefix extrema) in **strict `O(n)`** time and **`O(k)`** space regardless of window size `k`.",
    "whyDeveloped": "A simple `sum` sliding window adds `nums[right]` and subtracts `nums[left]`, because addition is invertible. Operations like `max` and `min` are **not invertible** — when the maximum leaves the window, subtraction cannot find the second-largest element. A deque solves that cleanly.",
    "problemSolved": "Answers rolling max/min over streams, bounded-range subarrays, and fixed/variable sliding windows where values enter on the right and exit on the left.",
    "whereUsed": [
      "Real-time audio/video signal envelope extraction (rolling peak/trough)",
      "Time-series anomaly detection (max − min spread in the last `k` seconds)",
      "Image processing (1D/2D morphological dilation and erosion filters)",
      "Rate limiters and sliding-log latency monitors"
    ],
    "whenToUse": [
      "Window moves strictly left-to-right (fixed size `k` or variable two-pointer window)",
      "Aggregate is **non-invertible** (`min`, `max`) so simple subtraction fails",
      "Large `n` and `k` where `O(n log k)` feels too slow or wastes heap overhead"
    ],
    "whenToAvoid": [
      "Window aggregate IS invertible (like `sum` or `XOR`) — a single integer variable suffices in `O(1)` space",
      "You need the **median** or percentiles inside the window (use two multisets / **Ordered Set** #51)",
      "Non-contiguous subarrays or random out-of-order range queries"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch `CustomDeque` uses a **doubly linked list** (`head`, `tail`, `prev`, `next`) so `pushFront`, `pushBack`, `popFront`, and `popBack` are all strict `O(1)` worst-case operations with zero array shifting. When solving sliding window max/min, the deque stores **array indices** rather than values.",
    "memoryLayout": "Each node holds `{val, prev*, next*}` on the heap, linked bidirectionally from `head` (oldest surviving index) to `tail` (newest index). In STL, `std::deque` instead uses fixed-size chunked blocks for far better CPU cache locality.",
    "organization": "Every window step `i` executes three steps: **(1) Expire** `front` if `front + k <= i`, **(2) Prune** `back` while `arr[back] <= arr[i]` (for max) or `>= arr[i]` (for min), **(3) Push** `i` at back and read `arr[front]` once `i + 1 >= k`.",
    "accessMechanism": "Both window ends (`front()` and `back()`) are dereferenced in `O(1)`. Window validity is tested with simple arithmetic (`idxDq.front() + k <= i`) instead of searching.",
    "properties": [
      "Strict **`O(1)`** `pushFront`, `pushBack`, `popFront`, and `popBack`",
      "Indices stored in the deque are always **strictly increasing** (`front < ... < back`)",
      "Corresponding values are always **strictly decreasing** (for max) or **strictly increasing** (for min)",
      "Total runtime across the entire array of length `n` is **`O(n)`** — even when `k = n / 2`",
      "Can be extended to **2D sliding window max/min** by running 1D passes on rows then columns"
    ],
    "allocation": "Custom linked deque allocates one node per push and frees it on pop (destructor cleans up all remaining nodes to prevent leaks). Peak live nodes ≤ `k`.",
    "pointersRefs": "Doubly linked `prev`/`next` pointers allow `O(1)` removal at either end and `O(1)` relinking during `deleteValue`. Copy constructor and assignment are deleted to prevent accidental double-free.",
    "diagram": "  Stream: [1, 3, -1, -3, 5, 3, 6, 7],  k = 3\n\n  i=0 (1):  dq=[0(1)]\n  i=1 (3):  pop 0, push 1 -> dq=[1(3)]\n  i=2 (-1): push 2        -> dq=[1(3), 2(-1)]      => MAX = 3\n  i=3 (-3): push 3        -> dq=[1(3), 2(-1), 3(-3)]=> MAX = 3\n  i=4 (5):  expire 1, pop 3,2, push 4 -> dq=[4(5)]  => MAX = 5\n  i=5 (3):  push 5        -> dq=[4(5), 5(3)]       => MAX = 5\n  i=6 (6):  pop 5,4, push 6 -> dq=[6(6)]            => MAX = 6\n  i=7 (7):  pop 6, push 7 -> dq=[7(7)]              => MAX = 7"
  },
  "crud": {
    "create": {
      "summary": "`pushFront(val)` and `pushBack(val)` link a new doubly-linked node at either end in strict `O(1)`.",
      "details": [
        "When empty, both `head` and `tail` point to the single new node",
        "Updates `prev`/`next` pointers and increments `sz`"
      ]
    },
    "read": {
      "summary": "`front()` and `back()` read in `O(1)`; `search(val)` walks from `head` to `tail` in `O(n)`.",
      "details": [
        "Throws `std::underflow_error` if called on an empty deque",
        "Sliding window solvers read `arr[idxDq.front()]` as the current window max/min"
      ]
    },
    "update": {
      "summary": "`update(oldVal, newVal)` modifies the first matching node in place (`O(n)` search, `O(1)` write).",
      "details": [
        "Note: if the deque is holding a monotonic invariant for an active sliding window, mutating an underlying array element requires recomputing the window from the mutated position forward"
      ]
    },
    "deleteOp": {
      "summary": "`popFront()` and `popBack()` unlink and free end nodes in `O(1)`; `deleteValue(val)` unlinks any matching node in `O(n)`.",
      "details": [
        "Carefully resets `head` or `tail` to `nullptr` when removing the final node",
        "Destructor calls `clear()` to ensure zero memory leaks"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty CustomDeque()",
        "state": "head=null, tail=null, size=0"
      },
      {
        "step": "2",
        "operation": "pushBack(10, 20, 30, 40, 50)",
        "state": "Deque: [10, 20, 30, 40, 50]"
      },
      {
        "step": "3",
        "operation": "front(); back(); search(30)",
        "state": "front=10, back=50, search(30)=index 2"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "Deque: [10, 20, 35, 40, 50]"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "Deque: [10, 35, 40, 50]"
      },
      {
        "step": "6",
        "operation": "popFront(); pushBack(60)",
        "state": "Deque: [35, 40, 50, 60] | Window slid right!"
      }
    ],
    "specialCases": {
      "summary": "Always verify boundary conditions (`k == 0`, `k > n`, `front + k <= i` unsigned safety) in sliding window code.",
      "limitations": [
        {
          "title": "Unsigned Underflow in `i - k`",
          "explanation": "Writing `dq.front() <= i - k` when `i` and `k` are `std::size_t` underflows to `1.8 × 10^19` when `i < k`!",
          "workaround": "Always write `dq.front() + k <= i` instead of `dq.front() <= i - k`.",
          "complexity": "O(1)"
        },
        {
          "title": "Linked Deque Has Worse Cache Locality Than Chunked `std::deque`",
          "explanation": "Per-node heap allocations scatter nodes across RAM, increasing cache misses on huge streams.",
          "workaround": "Use `std::deque<int>` (or a pre-allocated circular array ring buffer of size `n`) in latency-critical code.",
          "complexity": "O(n) with lower constant factor"
        },
        {
          "title": "Empty / Oversized Window (`k == 0` or `k > n`)",
          "explanation": "Naive loops can throw or return garbage if `k` is invalid.",
          "workaround": "Guard at entry with `if (k == 0 || k > arr.size()) return {};`.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n#include <vector>\n\n// Custom doubly-linked deque implemented from scratch for sliding window problems.\nclass CustomDeque {\nprivate:\n    struct Node {\n        int val;\n        Node* prev;\n        Node* next;\n        explicit Node(int v) : val(v), prev(nullptr), next(nullptr) {}\n    };\n    Node* head;\n    Node* tail;\n    std::size_t sz;\n\npublic:\n    CustomDeque() : head(nullptr), tail(nullptr), sz(0) {}\n    ~CustomDeque() { clear(); }\n\n    // Prevent shallow copy double-free\n    CustomDeque(const CustomDeque&) = delete;\n    CustomDeque& operator=(const CustomDeque&) = delete;\n\n    bool empty() const { return sz == 0; }\n    std::size_t size() const { return sz; }\n\n    void clear() {\n        while (!empty()) popFront();\n    }\n\n    // CREATE: push front / back in O(1)\n    void pushFront(int val) {\n        Node* n = new Node(val);\n        if (!head) {\n            head = tail = n;\n        } else {\n            n->next = head;\n            head->prev = n;\n            head = n;\n        }\n        ++sz;\n    }\n\n    void pushBack(int val) {\n        Node* n = new Node(val);\n        if (!tail) {\n            head = tail = n;\n        } else {\n            tail->next = n;\n            n->prev = tail;\n            tail = n;\n        }\n        ++sz;\n    }\n\n    // READ: front / back / search\n    int front() const {\n        if (!head) throw std::underflow_error(\"Deque is empty\");\n        return head->val;\n    }\n\n    int back() const {\n        if (!tail) throw std::underflow_error(\"Deque is empty\");\n        return tail->val;\n    }\n\n    int search(int val) const {\n        int idx = 0;\n        for (Node* cur = head; cur != nullptr; cur = cur->next, ++idx) {\n            if (cur->val == val) return idx;\n        }\n        return -1;\n    }\n\n    // UPDATE: update first occurrence oldVal -> newVal\n    bool update(int oldVal, int newVal) {\n        for (Node* cur = head; cur != nullptr; cur = cur->next) {\n            if (cur->val == oldVal) {\n                cur->val = newVal;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    // DELETE: pop front / back in O(1)\n    bool popFront() {\n        if (!head) return false;\n        Node* tmp = head;\n        head = head->next;\n        if (head) head->prev = nullptr;\n        else tail = nullptr;\n        delete tmp;\n        --sz;\n        return true;\n    }\n\n    bool popBack() {\n        if (!tail) return false;\n        Node* tmp = tail;\n        tail = tail->prev;\n        if (tail) tail->next = nullptr;\n        else head = nullptr;\n        delete tmp;\n        --sz;\n        return true;\n    }\n\n    // DELETE: remove first occurrence of a value in O(n)\n    bool deleteValue(int val) {\n        for (Node* cur = head; cur != nullptr; cur = cur->next) {\n            if (cur->val == val) {\n                if (cur->prev) cur->prev->next = cur->next;\n                else head = cur->next;\n                if (cur->next) cur->next->prev = cur->prev;\n                else tail = cur->prev;\n                delete cur;\n                --sz;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    void display(const char* label) const {\n        std::cout << \"  \" << label << \": [\";\n        for (Node* cur = head; cur != nullptr; cur = cur->next) {\n            if (cur != head) std::cout << \", \";\n            std::cout << cur->val;\n        }\n        std::cout << \"]\\n\";\n    }\n};\n\n// Sliding Window Maximum & Minimum using our custom deque of indices in O(n)\nstd::vector<int> slidingWindowMax(const std::vector<int>& arr, std::size_t k) {\n    std::vector<int> out;\n    if (k == 0 || k > arr.size()) return out;\n    CustomDeque idxDq;\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        while (!idxDq.empty() && static_cast<std::size_t>(idxDq.front()) + k <= i) {\n            idxDq.popFront();\n        }\n        while (!idxDq.empty() && arr[idxDq.back()] <= arr[i]) {\n            idxDq.popBack();\n        }\n        idxDq.pushBack(static_cast<int>(i));\n        if (i + 1 >= k) {\n            out.push_back(arr[idxDq.front()]);\n        }\n    }\n    return out;\n}\n\nstd::vector<int> slidingWindowMin(const std::vector<int>& arr, std::size_t k) {\n    std::vector<int> out;\n    if (k == 0 || k > arr.size()) return out;\n    CustomDeque idxDq;\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        while (!idxDq.empty() && static_cast<std::size_t>(idxDq.front()) + k <= i) {\n            idxDq.popFront();\n        }\n        while (!idxDq.empty() && arr[idxDq.back()] >= arr[i]) {\n            idxDq.popBack();\n        }\n        idxDq.pushBack(static_cast<int>(i));\n        if (i + 1 >= k) {\n            out.push_back(arr[idxDq.front()]);\n        }\n    }\n    return out;\n}\n\nvoid printVec(const char* label, const std::vector<int>& v) {\n    std::cout << \"  \" << label << \": [\";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << v[i];\n    }\n    std::cout << \"]\\n\";\n}\n\nint main() {\n    CustomDeque dq;\n    std::cout << \"=== Custom Deque & Sliding Window CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): empty=\" << (dq.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    // Step 2: Insert 10, 20, 30, 40, 50\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) dq.pushBack(vals[i]);\n    std::cout << \"\\nStep 2 (After pushBack 10..50):\\n\";\n    dq.display(\"Deque\");\n\n    // Step 3: Read front, back, search\n    std::cout << \"\\nStep 3 (Read/Search):\\n\";\n    std::cout << \"  front=\" << dq.front() << \", back=\" << dq.back()\n              << \", search(30)=index \" << dq.search(30) << \"\\n\";\n\n    // Step 4: Update 30 -> 35\n    dq.update(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    dq.display(\"Deque\");\n\n    // Step 5: Delete 20\n    dq.deleteValue(20);\n    std::cout << \"\\nStep 5 (After Delete 20):\\n\";\n    dq.display(\"Deque\");\n\n    // Step 6: Slide window forward (popFront + pushBack(60))\n    dq.popFront();\n    dq.pushBack(60);\n    std::cout << \"\\nStep 6 (Slide Window: popFront + pushBack(60)):\\n\";\n    dq.display(\"Deque\");\n\n    // Sliding Window Max/Min demonstration\n    std::vector<int> stream = {1, 3, -1, -3, 5, 3, 6, 7};\n    std::cout << \"\\nSliding Window Demo (k=3):\\n\";\n    printVec(\"Stream\", stream);\n    printVec(\"Max   \", slidingWindowMax(stream, 3));\n    printVec(\"Min   \", slidingWindowMin(stream, 3));\n    return 0;\n}\n",
    "scratchOutput": "=== Custom Deque & Sliding Window CRUD Demo ===\nStep 1 (Empty): empty=true\n\nStep 2 (After pushBack 10..50):\n  Deque: [10, 20, 30, 40, 50]\n\nStep 3 (Read/Search):\n  front=10, back=50, search(30)=index 2\n\nStep 4 (After Update 30 -> 35):\n  Deque: [10, 20, 35, 40, 50]\n\nStep 5 (After Delete 20):\n  Deque: [10, 35, 40, 50]\n\nStep 6 (Slide Window: popFront + pushBack(60)):\n  Deque: [35, 40, 50, 60]\n\nSliding Window Demo (k=3):\n  Stream: [1, 3, -1, -3, 5, 3, 6, 7]\n  Max   : [3, 3, 5, 5, 6, 7]\n  Min   : [-1, -3, -3, -3, 3, 3]",
    "codeSections": [
      {
        "title": "CustomDeque (Doubly Linked)",
        "explanation": "Implements full CRUD (`pushFront`, `pushBack`, `front`, `back`, `search`, `update`, `popFront`, `popBack`, `deleteValue`) with safe memory cleanup and non-copyable Rule-of-Three guards."
      },
      {
        "title": "slidingWindowMax(arr, k)",
        "explanation": "Stores indices inside `CustomDeque`; expires out-of-window front indices using overflow-safe `front() + k <= i` and pops smaller/equal back indices."
      },
      {
        "title": "slidingWindowMin(arr, k)",
        "explanation": "Flips only the back comparison (`>=` instead of `<=`) to extract every window minimum in `O(n)`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<int>",
    "stlNote": "Prefer C++17's `std::deque<std::size_t>` in production and contests for contiguous block cache locality and zero manual memory management.",
    "stlCode": "#include <deque>\n#include <iostream>\n#include <vector>\n\nstd::vector<int> maxSlidingWindow(const std::vector<int>& nums, std::size_t k) {\n    std::vector<int> res;\n    std::deque<std::size_t> dq;\n    for (std::size_t i = 0; i < nums.size(); ++i) {\n        if (!dq.empty() && dq.front() + k <= i) dq.pop_front();\n        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i + 1 >= k) res.push_back(nums[dq.front()]);\n    }\n    return res;\n}\n\nint main() {\n    std::vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};\n    std::vector<int> ans = maxSlidingWindow(nums, 3);\n    std::cout << \"std::deque Sliding Window Max (k=3): [\";\n    for (std::size_t i = 0; i < ans.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << ans[i];\n    }\n    std::cout << \"]\\n\";\n    return 0;\n}\n",
    "stlOutput": "std::deque Sliding Window Max (k=3): [3, 3, 5, 5, 6, 7]",
    "stlHighlights": [
      {
        "aspect": "Chunked array blocks",
        "detail": "`std::deque` stores chunks of contiguous elements, avoiding one `new`/`delete` per element."
      },
      {
        "aspect": "Random access iterators",
        "detail": "Unlike linked lists, `std::deque` supports `O(1)` indexing `dq[i]` if you ever need to binary-search inside the monotonic deque!"
      },
      {
        "aspect": "Minimal code",
        "detail": "The entire sliding window maximum function fits in ~11 clean lines of C++17."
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
        "why": "Initializes `head = tail = nullptr, sz = 0`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`pushFront` and `pushBack` allocate one node and update two pointers."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Doubly linked traversal from `head` to `tail`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Direct dereference of `head->val` (`front`) or `tail->val` (`back`)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Linear scan to locate `oldVal`, then O(1) field overwrite."
      },
      {
        "op": "Deletion",
        "best": "O(1) ends",
        "avg": "O(1) ends / O(n) mid",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "`popFront`/`popBack` unlink in strict O(1); `deleteValue` searches first."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Single pass following `next` pointers; full sliding window max/min is strict `O(n)`."
      }
    ],
    "note": "In sliding window max/min across `n` elements with window width `k`, peak deque size is at most `k`, giving **`O(n)`** time and **`O(k)`** auxiliary space."
  },
  "practicalUses": {
    "realWorld": [
      "1D and 2D morphological image filters (fast box max/min blur)",
      "Financial tick charts tracking rolling 1-minute high/low spreads",
      "Server observability pipelines flagging burst latency peaks over sliding windows"
    ],
    "programming": [
      "Implementing reusable rolling-window metrics aggregators",
      "Replacing slower `std::multiset` sliding windows in high-throughput C++ services"
    ],
    "competitive": [
      "Fixed-size window max/min queries in `O(n)`",
      "Variable-size two-pointer windows constrained by `max - min <= limit`",
      "2D submatrix min/max queries (apply row deque, then column deque)"
    ],
    "interviews": [
      "Sliding Window Maximum (LeetCode 239)",
      "First negative integer in every window of size `k`",
      "Why storing **indices** beats storing values in sliding-window deques"
    ],
    "algorithms": [
      "Sliding Window Extremum (1D & 2D)",
      "Variable-Window Two-Pointer + Dual Deque",
      "Monotonic Deque Optimization for Bounded-Step DP"
    ],
    "problems": [
      "LeetCode 239 — Sliding Window Maximum",
      "LeetCode 1438 — Longest Continuous Subarray With Absolute Diff ≤ Limit",
      "LeetCode 1499 — Max Value of Equation",
      "LeetCode 2398 — Maximum Number of Robots Within Budget",
      "LeetCode 2762 — Continuous Subarrays"
    ]
  }
});
