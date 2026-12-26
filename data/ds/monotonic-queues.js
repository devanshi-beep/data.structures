window.DSA_REGISTER_DS({
  "id": "monotonic-queues",
  "num": 49,
  "category": "E",
  "title": "Monotonic Queues",
  "shortDesc": "A queue maintaining a monotonic deque of candidates so sliding-window min or max queries run in amortized O(1).",
  "parentRelationship": "Built on top of a **Deque** (#13) with FIFO expiration semantics; closely related to **Monotonic Stacks** (#48) and **Sliding Window Deques** (#50).",
  "tags": [
    "Queue",
    "Deque",
    "Monotonic",
    "Amortized O(1)",
    "Window Min/Max"
  ],
  "intro": {
    "what": "A Monotonic Queue supports FIFO `push(val)` at the back and `pop()` at the front while additionally answering **`getExtremum()`** (current minimum or maximum in the queue) in **`O(1)`** time. Internally, it maintains a monotonic deque of surviving `(id, value)` candidates.",
    "purpose": "To track the running minimum or maximum of a moving FIFO window without paying `O(log k)` per step for a heap or `std::multiset`.",
    "whyDeveloped": "When sliding a fixed-size window across `n` elements, a max-heap/multiset takes `O(n log k)` and requires lazy deletion. A monotonic queue prunes dominated values from the back and expires old indices from the front in **O(n) total**.",
    "problemSolved": "Answers 'what is the max/min among the elements currently inside my queue?' in constant time as elements arrive and leave in FIFO order.",
    "whereUsed": [
      "Real-time telemetry & IoT rolling min/max alarms",
      "Network congestion control (BBR bandwidth/RTT windowed extrema)",
      "Financial tick-data rolling high/low trackers",
      "Dynamic programming optimizations (bounded knapsack, jump game VI)"
    ],
    "whenToUse": [
      "Elements enter at the back and leave at the front (FIFO / sliding window)",
      "You need the window **min** or **max** in `O(1)` time per step",
      "Optimizing DP transitions of the form `dp[i] = min/max(dp[i-k .. i-1]) + cost[i]`"
    ],
    "whenToAvoid": [
      "You need the window **median** or arbitrary k-th element (use two heaps or an **Ordered Set** #51)",
      "Items expire out of FIFO order (use a heap or balanced BST)",
      "You need to query arbitrary static ranges `[l, r]` (use Sparse Table / Segment Tree)"
    ]
  },
  "internalWorking": {
    "overview": "Each logical push receives a monotonically increasing ID (`nextPushId`), and each logical pop advances `nextPopId`. Inside the backing `std::deque<Entry>`, elements stay strictly sorted: **increasing** for a Min-Queue, **decreasing** for a Max-Queue. Dominated elements are evicted from the back during `push`, and expired elements are dropped from the front during `pop` when `dq.front().id == nextPopId`.",
    "memoryLayout": "`std::deque<Entry>` stores chunks of contiguous `(id, val)` structs. Only non-dominated candidates survive, so actual memory can be far smaller than the logical window size `k` (worst case `O(k)`).",
    "organization": "Front always holds the oldest **extremum** (smallest for min-queue, largest for max-queue). Every subsequent entry behind it is **younger** and strictly worse than the entry before it — ready to take over once the front expires.",
    "accessMechanism": "`getExtremum()` simply returns `dq.front().val` in `O(1)` — zero searching, zero heapifying.",
    "properties": [
      "Supports `push`, `pop`, and `getExtremum` in **amortized `O(1)`** time",
      "Each pushed item enters `dq` once and is removed at most once (either popped from back as dominated or from front as expired)",
      "Stores `(id, val)` pairs so `pop()` knows accurately whether the evicted item is still sitting at `dq.front()`",
      "For **Min-Queue**: pop back while `back >= incoming`; for **Max-Queue**: pop back while `back <= incoming`",
      "Beats `std::multiset` / `std::priority_queue` by removing the `O(log k)` factor entirely"
    ],
    "allocation": "Chunked heap allocation managed by `std::deque`. Peak space is `O(k)` where `k` is the maximum concurrent queue size.",
    "pointersRefs": "`std::deque` maintains a central map of pointers to fixed-size blocks; `push_back` and `pop_front` run in O(1) without shifting.",
    "diagram": "  Min-Queue (increasing front -> back):\n    push(10, id=0): dq = [10(0)]\n    push(20, id=1): dq = [10(0), 20(1)]\n    push(30, id=2): dq = [10(0), 20(1), 30(2)]\n    push(25, id=5): 50,40,35 >= 25 popped! dq = [10(0), 25(5)]\n    pop() (nextPopId=0 matches front id=0): dq = [25(5)] -> new min = 25!"
  },
  "crud": {
    "create": {
      "summary": "`push(val)` pops all worse candidates from the back, then appends `{nextPushId, val}`.",
      "details": [
        "In Min-Queue mode, removes every back entry with `backVal >= val`",
        "In Max-Queue mode, removes every back entry with `backVal <= val`",
        "Increments `nextPushId` to track logical FIFO position"
      ]
    },
    "read": {
      "summary": "`getExtremum()` returns `dq.front().val` in strict `O(1)`.",
      "details": [
        "Throws `std::underflow_error` if logical queue is empty",
        "`containsCandidate(val)` scans surviving entries in `dq` (note: dominated elements are already pruned)"
      ]
    },
    "update": {
      "summary": "Only surviving candidates live inside `dq`; updating one rebuilds the monotonic deque across kept entries.",
      "details": [
        "`updateCandidate(oldVal, newVal)` modifies the entry and replays back-pruning to restore monotonicity",
        "Because dominated values were discarded on earlier pushes, an arbitrary update that weakens the current min/max cannot resurrect discarded history"
      ]
    },
    "deleteOp": {
      "summary": "Logical FIFO `pop()` checks whether the oldest ID matches `dq.front().id` and pops it in `O(1)`.",
      "details": [
        "If the oldest item was already evicted by a better candidate earlier, `pop()` simply advances `nextPopId` in `O(1)`",
        "`deleteCandidate(val)` demonstrates removing a specific surviving candidate from `dq`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize MonotonicQueue(trackMin=true)",
        "state": "dq={}, empty=true"
      },
      {
        "step": "2",
        "operation": "push(10), push(20), push(30), push(40), push(50)",
        "state": "dq={10(0), 20(1), 30(2), 40(3), 50(4)} | min=10"
      },
      {
        "step": "3",
        "operation": "containsCandidate(30); getExtremum()",
        "state": "contains(30)=true, min=10"
      },
      {
        "step": "4",
        "operation": "updateCandidate(30, 35)",
        "state": "dq={10(0), 20(1), 35(2), 40(3), 50(4)}"
      },
      {
        "step": "5",
        "operation": "deleteCandidate(20)",
        "state": "dq={10(0), 35(2), 40(3), 50(4)}"
      },
      {
        "step": "6",
        "operation": "push(25); pop() (evicts id=0)",
        "state": "dq={25(5)} | new min=25"
      }
    ],
    "specialCases": {
      "summary": "Monotonic queues excel at append-only FIFO windows, but trade away memory of dominated elements.",
      "limitations": [
        {
          "title": "Cannot Resurrect Discarded Elements on Update/Delete",
          "explanation": "If element `A=10` dominated and evicted `B=15`, later deleting `A` cannot recover `B` as the new minimum.",
          "workaround": "Keep a separate raw FIFO buffer (or use `std::multiset` / **Two-Stack Queue**) if arbitrary mid-window edits or deletions are required.",
          "complexity": "O(log k) with multiset"
        },
        {
          "title": "Only Tracks Min OR Max (Not Both Simultaneously)",
          "explanation": "A single monotonic deque enforces one direction (increasing or decreasing).",
          "workaround": "Run two monotonic queues side by side — one Min-Queue and one Max-Queue — to answer `max - min <= limit` in amortized `O(1)`!",
          "complexity": "O(1) amortized"
        },
        {
          "title": "ID Overflow on Infinite Streams",
          "explanation": "A 32-bit `int` push counter overflows after ~2.1 billion pushes.",
          "workaround": "Use `long long` / `std::uint64_t` for `nextPushId` and `nextPopId` on long-running streams.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <deque>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\n// Monotonic Queue tracking window MINIMUM (increasing) or MAXIMUM (decreasing)\n// in amortized O(1) per push/pop using (index, value) entries.\nclass MonotonicQueue {\nprivate:\n    struct Entry {\n        int id;\n        int val;\n    };\n    std::deque<Entry> dq;\n    bool isMinQueue; // true: front is minimum (increasing); false: front is maximum (decreasing)\n    int nextPushId;\n    int nextPopId;\n\n    bool shouldPopBack(int backVal, int incoming) const {\n        return isMinQueue ? (backVal >= incoming) : (backVal <= incoming);\n    }\n\npublic:\n    explicit MonotonicQueue(bool trackMin = true)\n        : isMinQueue(trackMin), nextPushId(0), nextPopId(0) {}\n\n    bool empty() const { return nextPopId >= nextPushId; }\n    int size() const { return nextPushId - nextPopId; }\n    std::size_t activeDequeSize() const { return dq.size(); }\n\n    // CREATE: push value to logical queue back, maintaining monotonicity in dq\n    void push(int val) {\n        while (!dq.empty() && shouldPopBack(dq.back().val, val)) {\n            dq.pop_back();\n        }\n        dq.push_back(Entry{nextPushId, val});\n        ++nextPushId;\n    }\n\n    // READ: query current window extremum (min or max) in O(1)\n    int getExtremum() const {\n        if (empty() || dq.empty()) {\n            throw std::underflow_error(\"MonotonicQueue is empty\");\n        }\n        return dq.front().val;\n    }\n\n    // READ: search among surviving monotonic candidates\n    bool containsCandidate(int val) const {\n        for (std::size_t i = 0; i < dq.size(); ++i) {\n            if (dq[i].val == val) return true;\n        }\n        return false;\n    }\n\n    // UPDATE (Workaround): replace a surviving candidate's value and restore invariant\n    // Note: previously discarded dominated elements cannot be resurrected without a full raw buffer!\n    bool updateCandidate(int oldVal, int newVal) {\n        int pos = -1;\n        for (std::size_t i = 0; i < dq.size(); ++i) {\n            if (dq[i].val == oldVal) {\n                pos = static_cast<int>(i);\n                break;\n            }\n        }\n        if (pos == -1) return false;\n        std::vector<Entry> kept(dq.begin(), dq.end());\n        kept[pos].val = newVal;\n        dq.clear();\n        for (std::size_t i = 0; i < kept.size(); ++i) {\n            while (!dq.empty() && shouldPopBack(dq.back().val, kept[i].val)) {\n                dq.pop_back();\n            }\n            dq.push_back(kept[i]);\n        }\n        return true;\n    }\n\n    // DELETE: logically pop oldest element from the queue front in O(1)\n    bool pop() {\n        if (empty()) return false;\n        if (!dq.empty() && dq.front().id == nextPopId) {\n            dq.pop_front();\n        }\n        ++nextPopId;\n        return true;\n    }\n\n    // DELETE (Workaround): remove a specific surviving candidate by value\n    bool deleteCandidate(int val) {\n        for (std::deque<Entry>::iterator it = dq.begin(); it != dq.end(); ++it) {\n            if (it->val == val) {\n                dq.erase(it);\n                return true;\n            }\n        }\n        return false;\n    }\n\n    void display(const char* label) const {\n        std::cout << \"  \" << label << \" [front -> back]: {\";\n        for (std::size_t i = 0; i < dq.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << dq[i].val << \"(id=\" << dq[i].id << \")\";\n        }\n        std::cout << \"}\\n\";\n    }\n};\n\nint main() {\n    MonotonicQueue mq(true); // Increasing deque -> front is window MINIMUM\n    std::cout << \"=== Monotonic Queue (Min-Tracking) CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): empty=\" << (mq.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    // Step 2: Push 10, 20, 30, 40, 50\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) mq.push(vals[i]);\n    std::cout << \"\\nStep 2 (After pushing 10..50):\\n\";\n    mq.display(\"MinQueue\");\n    std::cout << \"  Current min: \" << mq.getExtremum() << \"\\n\";\n\n    // Step 3: Read / Search candidate\n    std::cout << \"\\nStep 3 (Read/Search):\\n\";\n    std::cout << \"  containsCandidate(30): \" << (mq.containsCandidate(30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  front min: \" << mq.getExtremum() << \"\\n\";\n\n    // Step 4: Update 30 -> 35\n    mq.updateCandidate(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    mq.display(\"MinQueue\");\n\n    // Step 5: Delete candidate 20\n    mq.deleteCandidate(20);\n    std::cout << \"\\nStep 5 (After Delete candidate 20):\\n\";\n    mq.display(\"MinQueue\");\n\n    // Step 6: Push 25 (evicts dominated 50, 40, 35) and pop oldest (10)\n    mq.push(25);\n    mq.pop();\n    std::cout << \"\\nStep 6 (After push(25) and pop() oldest=10):\\n\";\n    mq.display(\"MinQueue\");\n    std::cout << \"  New min: \" << mq.getExtremum() << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== Monotonic Queue (Min-Tracking) CRUD Demo ===\nStep 1 (Empty): empty=true\n\nStep 2 (After pushing 10..50):\n  MinQueue [front -> back]: {10(id=0), 20(id=1), 30(id=2), 40(id=3), 50(id=4)}\n  Current min: 10\n\nStep 3 (Read/Search):\n  containsCandidate(30): true\n  front min: 10\n\nStep 4 (After Update 30 -> 35):\n  MinQueue [front -> back]: {10(id=0), 20(id=1), 35(id=2), 40(id=3), 50(id=4)}\n\nStep 5 (After Delete candidate 20):\n  MinQueue [front -> back]: {10(id=0), 35(id=2), 40(id=3), 50(id=4)}\n\nStep 6 (After push(25) and pop() oldest=10):\n  MinQueue [front -> back]: {25(id=5)}\n  New min: 25",
    "codeSections": [
      {
        "title": "Entry{id, val} & nextPushId/nextPopId",
        "explanation": "Tracks logical FIFO arrival order even when dominated elements are physically evicted from the back of the deque."
      },
      {
        "title": "push(val) & pop()",
        "explanation": "`push` prunes worse entries from the back; `pop` removes `dq.front()` only if its `id` matches the expiring `nextPopId`."
      },
      {
        "title": "getExtremum()",
        "explanation": "Returns `dq.front().val` in `O(1)` — minimum when `isMinQueue=true`, maximum when `false`."
      },
      {
        "title": "updateCandidate & deleteCandidate",
        "explanation": "Illustrates honest CRUD limitations and workarounds on surviving deque candidates."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<int>",
    "stlNote": "C++17 STL has no built-in monotonic queue, so `std::deque<std::size_t>` storing **array indices** is the canonical competitive programming idiom.",
    "stlCode": "#include <deque>\n#include <iostream>\n#include <vector>\n\nstd::vector<int> slidingWindowMin(const std::vector<int>& arr, std::size_t k) {\n    std::vector<int> result;\n    std::deque<std::size_t> dq; // indices with increasing values\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        while (!dq.empty() && dq.front() + k <= i) dq.pop_front();\n        while (!dq.empty() && arr[dq.back()] >= arr[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i + 1 >= k) result.push_back(arr[dq.front()]);\n    }\n    return result;\n}\n\nint main() {\n    std::vector<int> nums = {10, 5, 2, 7, 8, 7};\n    std::vector<int> mins = slidingWindowMin(nums, 3);\n    std::cout << \"Sliding Window Min (k=3) on {10,5,2,7,8,7}: \";\n    for (std::size_t i = 0; i < mins.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << mins[i];\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Sliding Window Min (k=3) on {10,5,2,7,8,7}: 2, 2, 2, 7",
    "stlHighlights": [
      {
        "aspect": "Store indices, not values",
        "detail": "Storing indices lets you check window expiration with `dq.front() + k <= i` without an extra counter struct."
      },
      {
        "aspect": "Dual-end O(1) ops",
        "detail": "`std::deque` gives O(1) `pop_front()` (expiring old indices) and O(1) `pop_back()` / `push_back()` (pruning dominated values)."
      },
      {
        "aspect": "Zero log factor",
        "detail": "Reduces sliding window min/max from `O(n log k)` (`std::multiset`) to pure `O(n)`."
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
        "why": "Initializes an empty `std::deque` and ID counters."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amortized",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Each element is pushed once and popped at most once; single push may pop up to `k` dominated items."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Linear scan over surviving candidates in `dq`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`getExtremum()` reads `dq.front()` directly."
      },
      {
        "op": "Updating",
        "best": "O(k)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(k)",
        "why": "Rebuilds monotonic order across surviving candidates."
      },
      {
        "op": "Deletion",
        "best": "O(1) pop",
        "avg": "O(1) pop",
        "worst": "O(k) mid-delete",
        "space": "O(1)",
        "why": "FIFO `pop()` is strict O(1); deleting an arbitrary surviving candidate shifts deque items."
      },
      {
        "op": "Traversal",
        "best": "O(k)",
        "avg": "O(k)",
        "worst": "O(k)",
        "space": "O(1)",
        "why": "Iterates across at most `k` surviving candidates in `dq`."
      }
    ],
    "note": "With a sliding window of size `k` across an array of length `n`, total complexity across all `n` pushes and pops is strictly **`O(n)`** time and **`O(k)`** space."
  },
  "practicalUses": {
    "realWorld": [
      "Monitoring rolling 5-minute peak CPU/latency metrics without storing every spike",
      "Network packet scheduling and TCP congestion window tracking",
      "Stock ticker rolling high/low alert systems"
    ],
    "programming": [
      "Bounded-width rolling extrema calculators in streaming libraries",
      "Speeding up dynamic programming recurrences by eliminating inner window loops"
    ],
    "competitive": [
      "Sliding Window Maximum / Minimum in O(n)",
      "Shortest Subarray with Sum at Least K (monotonic queue on prefix sums!)",
      "DP optimization for Constrained Subsequence Sum & Jump Game VI"
    ],
    "interviews": [
      "Sliding Window Maximum (classic hard/medium interview benchmark)",
      "Longest Continuous Subarray With Absolute Diff ≤ Limit (min-queue + max-queue)",
      "Comparing Monotonic Queue vs Multiset vs Priority Queue (lazy delete)"
    ],
    "algorithms": [
      "Monotonic Queue DP Optimization",
      "Prefix-Sum + Monotonic Deque (negative weights allowed!)",
      "Two-Deque Min/Max Window Tracking"
    ],
    "problems": [
      "LeetCode 239 — Sliding Window Maximum",
      "LeetCode 862 — Shortest Subarray with Sum at Least K",
      "LeetCode 1425 — Constrained Subsequence Sum",
      "LeetCode 1438 — Longest Continuous Subarray With Absolute Diff ≤ Limit",
      "LeetCode 1696 — Jump Game VI"
    ]
  }
});
