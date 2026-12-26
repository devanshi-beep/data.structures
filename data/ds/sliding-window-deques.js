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
    "scratchCode": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> slidingWindowMax(int arr[], int n, int k) {\n    deque<int> dq; // stores indices, values decreasing front -> back\n    vector<int> res;\n\n    for (int i = 0; i < n; i++) {\n        // 1. Remove expired index from front\n        if (!dq.empty() && dq.front() <= i - k) {\n            dq.pop_front();\n        }\n        // 2. Remove smaller or equal values from back\n        while (!dq.empty() && arr[dq.back()] <= arr[i]) {\n            dq.pop_back();\n        }\n        // 3. Push current index\n        dq.push_back(i);\n        // 4. Record window max once size reaches k\n        if (i >= k - 1) {\n            res.push_back(arr[dq.front()]);\n        }\n    }\n    return res;\n}\n\nint main() {\n    int arr[] = {1, 3, -1, -3, 5, 3, 6, 7};\n    int n = 8, k = 3;\n\n    vector<int> ans = slidingWindowMax(arr, n, k);\n\n    cout << \"Array (k=\" << k << \"): \";\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << \"\\nWindow Max: \";\n    for (int i = 0; i < (int)ans.size(); i++) cout << ans[i] << \" \";\n    cout << endl;\n    return 0;\n}",
    "scratchOutput": "Array (k=3): 1 3 -1 -3 5 3 6 7 \nWindow Max: 3 3 5 5 6 7 ",
    "codeSections": [
      {
        "title": "deque<int> dq",
        "explanation": "Stores array indices whose values are kept strictly decreasing from front to back."
      },
      {
        "title": "Expire front index",
        "explanation": "Checks `dq.front() <= i - k` and pops any index that slid out of the window."
      },
      {
        "title": "Maintain decreasing back",
        "explanation": "Pops all back indices with values `<= arr[i]` because they can never beat `arr[i]` in future windows."
      },
      {
        "title": "Record window max",
        "explanation": "When `i >= k - 1`, `arr[dq.front()]` is the maximum of the current window."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::deque<int>",
    "stlNote": "Prefer C++17's `std::deque<std::size_t>` in production and contests for contiguous block cache locality and zero manual memory management.",
    "stlCode": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> maxSlidingWindow(vector<int> nums, int k) {\n    deque<int> dq;\n    vector<int> res;\n    int n = (int)nums.size();\n\n    for (int i = 0; i < n; i++) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) res.push_back(nums[dq.front()]);\n    }\n    return res;\n}\n\nint main() {\n    vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};\n    vector<int> ans = maxSlidingWindow(nums, 3);\n\n    cout << \"Sliding Window Max (k=3): \";\n    for (int i = 0; i < (int)ans.size(); i++) cout << ans[i] << \" \";\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Sliding Window Max (k=3): 3 3 5 5 6 7 ",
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
    ],
    "codeGuide": {
      "problem": "Given an array of `n` integers and window size `k`, return the maximum element in every sliding window of length `k`.",
      "approach": [
        "Maintain a `deque<int> dq` of indices whose values decrease from front to back.",
        "At each step `i`, pop the front if it is outside `[i - k + 1, i]`.",
        "Pop the back while `arr[dq.back()] <= arr[i]`.",
        "Push `i`, and once `i >= k - 1`, append `arr[dq.front()]` to the result."
      ],
      "explanation": [
        {
          "line": "if (!dq.empty() && dq.front() <= i - k) dq.pop_front();",
          "note": "Removes an index once it is more than `k-1` steps behind `i`."
        },
        {
          "line": "while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();",
          "note": "Discards elements that are both older and smaller/equal than `arr[i]`."
        },
        {
          "line": "dq.push_back(i);",
          "note": "Inserts the new index into the deque."
        },
        {
          "line": "if (i >= k - 1) res.push_back(arr[dq.front()]);",
          "note": "Front of the deque is guaranteed to be the window maximum."
        }
      ],
      "dryRun": [
        {
          "step": "i=0 (1), i=1 (3), i=2 (-1)",
          "detail": "dq=[1, 2] (values 3, -1). Window max = 3."
        },
        {
          "step": "i=3 (-3)",
          "detail": "dq=[1, 2, 3]. Window [3,-1,-3] max = 3."
        },
        {
          "step": "i=4 (5)",
          "detail": "1 expires; 5 pops 2 and 3. dq=[4] -> max = 5."
        },
        {
          "step": "i=5 (3), i=6 (6), i=7 (7)",
          "detail": "Windows [-3,5,3] -> 5, [5,3,6] -> 6, [3,6,7] -> 7."
        }
      ],
      "timeComplexity": "O(n) time (each index enters and leaves `dq` at most once) and O(k) deque space."
    },
    "stlGuide": {
      "problem": "Solve Sliding Window Maximum concisely using STL `std::deque<int>`.",
      "approach": [
        "Use `deque<int>` storing indices in decreasing value order.",
        "Remove expired front index when `dq.front() <= i - k`.",
        "Pop back indices with `nums[dq.back()] <= nums[i]`.",
        "Push `i` and save `nums[dq.front()]` once the window has size `k`."
      ],
      "explanation": [
        {
          "line": "deque<int> dq;",
          "note": "STL deque gives O(1) push/pop at both front and back."
        },
        {
          "line": "if (!dq.empty() && dq.front() <= i - k)",
          "note": "Ensures only indices inside the current window remain."
        },
        {
          "line": "while (!dq.empty() && nums[dq.back()] <= nums[i])",
          "note": "Removes smaller elements that can never be the max."
        },
        {
          "line": "res.push_back(nums[dq.front()]);",
          "note": "Appends the maximum for the current window."
        }
      ],
      "dryRun": [
        {
          "step": "i=0..2",
          "detail": "Window [1,3,-1]: dq=[1,2], max=3."
        },
        {
          "step": "i=3",
          "detail": "Window [3,-1,-3]: dq=[1,2,3], max=3."
        },
        {
          "step": "i=4",
          "detail": "Window [-1,-3,5]: dq=[4], max=5."
        },
        {
          "step": "i=5..7",
          "detail": "Windows produce 5, 6, 7."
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
