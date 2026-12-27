window.DSA_REGISTER_DS({
  "id": "sliding-window-deques",
  "num": 50,
  "category": "E",
  "title": "Deques for Sliding Window",
  "shortDesc": "Leveraging a double-ended queue's O(1) front and back operations to track window extrema, signs, and bounds in O(n) time.",
  "intro": {
    "what": "Using a **deque** (`std::deque`) for sliding window problems turns naive `O(n · k)` re-scans into strict single-pass `O(n)` solutions. Because a deque supports `O(1)` insertion and removal at **both** ends, it can simultaneously expire old elements from the front and prune irrelevant candidates from the back.",
    "howItWorks": "As the right pointer `i` advances across the array, the deque stores only **candidate indices** that are still inside the active window `[i - k + 1, i]` and remain useful for the current or future queries (such as potential maximums, minimums, or negative values). Front checks evict indices `<= i - k`, while back operations maintain monotonic or order invariants. Each index enters and exits the deque at most once.",
    "characteristics": [
      "Provides **O(1)** `push_back`, `pop_back`, `push_front`, and `pop_front`",
      "Reduces fixed- or variable-window queries from **O(n · k)** or **O(n log k)** to **O(n)**",
      "Handles multiple simultaneous properties by pairing two deques (e.g., min deque + max deque)",
      "Stores indices rather than raw values so expiration checks are exact even with duplicates",
      "Space complexity is bounded by **O(k)** (or **O(n)** in the worst case)"
    ],
    "whenUsed": "Use sliding-window deques whenever you need real-time window summaries in linear time — such as Sliding Window Maximum, First Negative Integer in Every Window, Sum of Min and Max of All Subarrays of Size `k`, bounded-range DP optimizations, and variable-window max-min difference checks."
  },
  "algorithms": [
    {
      "name": "Sliding Window Maximum",
      "explanation": "Uses a decreasing deque of indices to track candidate maxima across every window of size `k`. Expired indices are dropped from the front, smaller or equal trailing indices are popped from the back, and `nums[dq.front()]` always gives the current window maximum.",
      "pseudocode": "dq = []; ans = []\nfor i from 0 to n-1:\n    if dq not empty and dq.front() <= i - k: dq.popFront()\n    while dq not empty and nums[dq.back()] <= nums[i]: dq.popBack()\n    dq.pushBack(i)\n    if i >= k - 1: ans.append(nums[dq.front()])\nreturn ans",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    },
    {
      "name": "First Negative Integer in Every Window",
      "explanation": "Stores indices of **only negative elements** inside a deque in arrival order. As the window slides forward, expired front indices are popped, any new negative value is pushed to the back, and the front element (or `0` if empty) is immediately the first negative integer in that window.",
      "pseudocode": "dq = []; ans = []\nfor i from 0 to n-1:\n    if dq not empty and dq.front() <= i - k: dq.popFront()\n    if nums[i] < 0: dq.pushBack(i)\n    if i >= k - 1:\n        ans.append(dq empty ? 0 : nums[dq.front()])\nreturn ans",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    },
    {
      "name": "Sum of Subarray Min and Max",
      "explanation": "Pairs an increasing deque (`minDq`) and a decreasing deque (`maxDq`) simultaneously over the same window of size `k`. Once each window completes, `nums[minDq.front()] + nums[maxDq.front()]` is added to the running total in `O(1)`.",
      "pseudocode": "minDq = []; maxDq = []; total = 0\nfor i from 0 to n-1:\n    evict front indices <= i - k from minDq and maxDq\n    pop back >= nums[i] from minDq; push i\n    pop back <= nums[i] from maxDq; push i\n    if i >= k - 1:\n        total += nums[minDq.front()] + nums[maxDq.front()]\nreturn total",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    }
  ],
  "implementations": [
    {
      "name": "Sliding Window Maximum",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> maxSlidingWindow(const vector<int>& nums, int k) {\n    int n = static_cast<int>(nums.size());\n    deque<int> dq;\n    vector<int> ans;\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();\n        dq.push_back(i);\n        if (i >= k - 1) ans.push_back(nums[dq.front()]);\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> nums = {2, 7, 3, 1, 5, 2, 6, 2};\n    vector<int> res = maxSlidingWindow(nums, 4);\n    cout << \"Window Max (k=4):\";\n    for (int x : res) cout << ' ' << x;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Window Max (k=4): 7 7 5 6 6"
    },
    {
      "name": "First Negative Integer in Every Window",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> firstNegativeInWindow(const vector<int>& nums, int k) {\n    int n = static_cast<int>(nums.size());\n    deque<int> dq;\n    vector<int> ans;\n    for (int i = 0; i < n; ++i) {\n        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n        if (nums[i] < 0) dq.push_back(i);\n        if (i >= k - 1) {\n            ans.push_back(dq.empty() ? 0 : nums[dq.front()]);\n        }\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> nums = {12, -1, -7, 8, -15, 30, 16, 28};\n    vector<int> res = firstNegativeInWindow(nums, 3);\n    cout << \"First Negative (k=3):\";\n    for (int x : res) cout << ' ' << x;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "First Negative (k=3): -1 -1 -7 -15 -15 0"
    },
    {
      "name": "Sum of Subarray Min and Max",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nlong long sumOfMinAndMax(const vector<int>& nums, int k) {\n    int n = static_cast<int>(nums.size());\n    deque<int> minDq, maxDq;\n    long long total = 0;\n    for (int i = 0; i < n; ++i) {\n        if (!minDq.empty() && minDq.front() <= i - k) minDq.pop_front();\n        if (!maxDq.empty() && maxDq.front() <= i - k) maxDq.pop_front();\n        while (!minDq.empty() && nums[minDq.back()] >= nums[i]) minDq.pop_back();\n        while (!maxDq.empty() && nums[maxDq.back()] <= nums[i]) maxDq.pop_back();\n        minDq.push_back(i);\n        maxDq.push_back(i);\n        if (i >= k - 1) {\n            total += nums[minDq.front()] + nums[maxDq.front()];\n        }\n    }\n    return total;\n}\n\nint main() {\n    vector<int> nums = {2, 5, -1, 7, -3, -1, -2};\n    cout << \"Sum of min+max (k=4): \" << sumOfMinAndMax(nums, 4) << '\\n';\n    return 0;\n}\n",
      "output": "Sum of min+max (k=4): 18"
    }
  ],
  "problems": [
    {
      "name": "Sliding Window Maximum",
      "description": "Find the largest element in every contiguous window of length `k` moving across the array in O(n) time.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/sliding-window-maximum/"
    },
    {
      "name": "Constrained Subsequence Sum",
      "description": "Maximize the sum of a non-empty subsequence where adjacent chosen indices differ by at most `k`, using a deque-accelerated DP transition.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/constrained-subsequence-sum/"
    },
    {
      "name": "Jump Game VI",
      "description": "Compute the maximum score to reach the end of an array when each jump spans at most `k` indices using a sliding-window max deque.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/jump-game-vi/"
    },
    {
      "name": "First Negative in Every Window of Size K",
      "description": "For every contiguous window of size `k`, output the first negative integer present or `0` if none exists.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/first-negative-integer-in-every-window-of-size-k3345/1"
    }
  ]
});
