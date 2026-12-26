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
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAXN = 100;\n\nvoid windowMin(int arr[], int n, int k) {\n    int dq[MAXN];\n    int frontIdx = 0, backIdx = -1;\n\n    cout << \"Window Min (k=\" << k << \"): \";\n    for (int i = 0; i < n; i++) {\n        // Remove index outside current window [i-k+1, i]\n        while (frontIdx <= backIdx && dq[frontIdx] <= i - k) {\n            frontIdx++;\n        }\n        // Keep values increasing from front to back\n        while (frontIdx <= backIdx && arr[dq[backIdx]] >= arr[i]) {\n            backIdx--;\n        }\n        dq[++backIdx] = i;\n\n        if (i >= k - 1) {\n            cout << arr[dq[frontIdx]] << \" \";\n        }\n    }\n    cout << endl;\n}\n\nvoid windowMax(int arr[], int n, int k) {\n    int dq[MAXN];\n    int frontIdx = 0, backIdx = -1;\n\n    cout << \"Window Max (k=\" << k << \"): \";\n    for (int i = 0; i < n; i++) {\n        while (frontIdx <= backIdx && dq[frontIdx] <= i - k) {\n            frontIdx++;\n        }\n        // Keep values decreasing from front to back\n        while (frontIdx <= backIdx && arr[dq[backIdx]] <= arr[i]) {\n            backIdx--;\n        }\n        dq[++backIdx] = i;\n\n        if (i >= k - 1) {\n            cout << arr[dq[frontIdx]] << \" \";\n        }\n    }\n    cout << endl;\n}\n\nint main() {\n    int arr[] = {10, 5, 2, 7, 8, 7};\n    int n = 6, k = 3;\n\n    windowMin(arr, n, k);\n    windowMax(arr, n, k);\n    return 0;\n}",
    "scratchOutput": "Window Min (k=3): 2 2 2 7 \nWindow Max (k=3): 10 7 8 8 ",
    "codeSections": [
      {
        "title": "Array Deque (dq[], frontIdx, backIdx)",
        "explanation": "Implements a lightweight double-ended queue storing array indices with zero dynamic memory."
      },
      {
        "title": "windowMin(arr, n, k)",
        "explanation": "Maintains increasing values so the front index always points to the current window minimum."
      },
      {
        "title": "windowMax(arr, n, k)",
        "explanation": "Flips the back comparison to `<=` to maintain decreasing values and output each window maximum."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<int>",
    "stlNote": "C++17 STL has no built-in monotonic queue, so `std::deque<std::size_t>` storing **array indices** is the canonical competitive programming idiom.",
    "stlCode": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> slidingWindowMin(vector<int> arr, int k) {\n    int n = (int)arr.size();\n    vector<int> ans;\n    deque<int> dq; // indices with increasing values\n\n    for (int i = 0; i < n; i++) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && arr[dq.back()] >= arr[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) ans.push_back(arr[dq.front()]);\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> arr = {10, 5, 2, 7, 8, 7};\n    vector<int> mins = slidingWindowMin(arr, 3);\n\n    cout << \"Window Min (k=3): \";\n    for (int i = 0; i < (int)mins.size(); i++) {\n        cout << mins[i] << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Window Min (k=3): 2 2 2 7 ",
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
    ],
    "codeGuide": {
      "problem": "Find both the minimum and maximum of every contiguous subarray (window) of size `k` in O(n) time.",
      "approach": [
        "Simulate a deque with array `dq[]` and two pointers `frontIdx = 0`, `backIdx = -1`.",
        "Store array indices so we can easily detect when the front index leaves window `[i - k + 1, i]`.",
        "For window min, pop larger/equal indices from the back; for window max, pop smaller/equal indices.",
        "Once `i >= k - 1`, print `arr[dq[frontIdx]]` as the current window answer."
      ],
      "explanation": [
        {
          "line": "while (frontIdx <= backIdx && dq[frontIdx] <= i - k) frontIdx++;",
          "note": "Removes expired indices that fell out of the left side of the window."
        },
        {
          "line": "while (frontIdx <= backIdx && arr[dq[backIdx]] >= arr[i]) backIdx--;",
          "note": "Smaller newer value dominates older larger values for all future windows."
        },
        {
          "line": "dq[++backIdx] = i;",
          "note": "Adds the current index at the back of the monotonic queue."
        },
        {
          "line": "if (i >= k - 1) cout << arr[dq[frontIdx]] << \" \";",
          "note": "Starts printing once the first full window of size `k` is formed."
        }
      ],
      "dryRun": [
        {
          "step": "i=0 (10), i=1 (5), i=2 (2)",
          "detail": "Each smaller value clears the back for min: dq=[2]. Window [10,5,2] min = 2."
        },
        {
          "step": "i=3 (7)",
          "detail": "7 > 2, so push 3: dq=[2,3]. Window [5,2,7] min = 2."
        },
        {
          "step": "i=4 (8)",
          "detail": "8 > 7, so push 4: dq=[2,3,4]. Window [2,7,8] min = 2."
        },
        {
          "step": "i=5 (7)",
          "detail": "Index 2 expires (`2 <= 2`). 7 >= 8 pops 4. dq=[3,5]. Window [7,8,7] min = 7."
        }
      ],
      "timeComplexity": "O(n) time (each index is pushed and popped at most once) and O(n) space."
    },
    "stlGuide": {
      "problem": "Compute sliding window minimums using C++ STL `std::deque<int>`.",
      "approach": [
        "Use `deque<int> dq` to hold candidate indices in increasing order of value.",
        "Pop the front if `dq.front() <= i - k` (out of window).",
        "Pop the back while `arr[dq.back()] >= arr[i]`.",
        "Push `i`, and record `arr[dq.front()]` once `i >= k - 1`."
      ],
      "explanation": [
        {
          "line": "if (!dq.empty() && dq.front() <= i - k) dq.pop_front();",
          "note": "Expires at most one out-of-window index per step."
        },
        {
          "line": "while (!dq.empty() && arr[dq.back()] >= arr[i]) dq.pop_back();",
          "note": "Maintains strictly increasing values inside `dq`."
        },
        {
          "line": "dq.push_back(i);",
          "note": "Inserts current index as a candidate minimum."
        },
        {
          "line": "if (i >= k - 1) ans.push_back(arr[dq.front()]);",
          "note": "Front always holds the smallest element in the current window."
        }
      ],
      "dryRun": [
        {
          "step": "i=0..2 ({10,5,2})",
          "detail": "dq becomes [2] -> output 2."
        },
        {
          "step": "i=3 (7)",
          "detail": "dq becomes [2, 3] -> output 2."
        },
        {
          "step": "i=4 (8)",
          "detail": "dq becomes [2, 3, 4] -> output 2."
        },
        {
          "step": "i=5 (7)",
          "detail": "2 expires, 4 popped -> dq=[3, 5] -> output 7."
        }
      ],
      "timeComplexity": "O(n) time and O(k) deque space."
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
