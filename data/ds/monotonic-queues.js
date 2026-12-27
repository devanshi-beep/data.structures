window.DSA_REGISTER_DS({
  "id": "monotonic-queues",
  "num": 49,
  "category": "E",
  "title": "Monotonic Queues",
  "shortDesc": "A queue backed by a monotonic deque so sliding-window minimum or maximum queries run in amortized O(1).",
  "intro": {
    "what": "A monotonic queue is a FIFO-like structure built on a double-ended queue (`deque`) that keeps its elements strictly sorted (either increasing or decreasing) from front to back. This guarantees that the current window's minimum or maximum is always immediately readable at `dq.front()` in `O(1)` time.",
    "howItWorks": "As a window advances right, newly arriving elements pop dominated candidates from the **back** of the deque (`>=` for min-queue, `<=` for max-queue) because those older, worse values can never become optimal again. Expired elements that slide out the left side are popped from the **front** by comparing their stored index against the window start `i - k + 1`.",
    "characteristics": [
      "Always exposes the current window's extremum at the **front** in **O(1)** time",
      "Supports amortized **O(1)** push and pop because each index enters and leaves once",
      "Dominated values are discarded eagerly from the back to preserve monotonicity",
      "Stores **indices** (or `(value, index)` pairs) to detect window expiration cleanly",
      "Uses **O(k)** auxiliary space for a fixed window of size `k`"
    ],
    "whenUsed": "Use a monotonic queue whenever you need the rolling minimum or maximum over a moving window or FIFO stream — such as Sliding Window Minimum/Maximum, prefix-sum shortest subarray problems, rate-limiting metrics, and DP transitions optimizing over a bounded range of previous states."
  },
  "algorithms": [
    {
      "name": "Sliding Window Minimum",
      "explanation": "Maintains an **increasing** deque of indices across every contiguous window of length `k`. Out-of-window indices are evicted from the front, while any back element `>= nums[i]` is popped before pushing `i`. Once `i >= k - 1`, `nums[dq.front()]` is the window minimum.",
      "pseudocode": "deque = []; result = []\nfor i from 0 to n-1:\n    if deque not empty and deque.front() <= i - k:\n        deque.popFront()\n    while deque not empty and nums[deque.back()] >= nums[i]:\n        deque.popBack()\n    deque.pushBack(i)\n    if i >= k - 1:\n        result.append(nums[deque.front()])\nreturn result",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    },
    {
      "name": "Sliding Window Maximum",
      "explanation": "Maintains a **decreasing** deque of indices across every contiguous window of length `k`. Front eviction drops expired indices and back popping removes all elements `<= nums[i]`, guaranteeing the largest element inside `[i - k + 1, i]` sits at `dq.front()`.",
      "pseudocode": "deque = []; result = []\nfor i from 0 to n-1:\n    if deque not empty and deque.front() <= i - k:\n        deque.popFront()\n    while deque not empty and nums[deque.back()] <= nums[i]:\n        deque.popBack()\n    deque.pushBack(i)\n    if i >= k - 1:\n        result.append(nums[deque.front()])\nreturn result",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    }
  ],
  "implementations": [
    {
      "name": "Sliding Window Minimum",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> slidingWindowMin(const vector<int>& nums, int k) {\n    int n = static_cast<int>(nums.size());\n    deque<int> dq;\n    vector<int> ans;\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && nums[dq.back()] >= nums[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) ans.push_back(nums[dq.front()]);\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> nums = {4, 2, 12, 3, 5, 1, 7};\n    vector<int> res = slidingWindowMin(nums, 3);\n    cout << \"Window Min (k=3):\";\n    for (int x : res) cout << ' ' << x;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Window Min (k=3): 2 2 3 1 1"
    },
    {
      "name": "Sliding Window Maximum",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> slidingWindowMax(const vector<int>& nums, int k) {\n    int n = static_cast<int>(nums.size());\n    deque<int> dq;\n    vector<int> ans;\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) ans.push_back(nums[dq.front()]);\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};\n    vector<int> res = slidingWindowMax(nums, 3);\n    cout << \"Window Max (k=3):\";\n    for (int x : res) cout << ' ' << x;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Window Max (k=3): 3 3 5 5 6 7"
    }
  ],
  "problems": [
    {
      "name": "Sliding Window Maximum",
      "description": "Return the maximum value inside every contiguous subarray of size `k` as the window slides from left to right.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/sliding-window-maximum/"
    },
    {
      "name": "Shortest Subarray with Sum at Least K",
      "description": "Find the shortest non-empty subarray with sum at least `k` (with negative numbers allowed) using prefix sums and an increasing monotonic deque.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/"
    },
    {
      "name": "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit",
      "description": "Track both rolling max and rolling min with two monotonic deques to find the longest subarray whose max - min does not exceed `limit`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/"
    },
    {
      "name": "K Sized Subarray Maximum",
      "description": "Given an integer array and window size `k`, output the maximum element of every contiguous subarray of size `k`.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/maximum-of-all-subarrays-of-size-k3101/1"
    }
  ]
});
