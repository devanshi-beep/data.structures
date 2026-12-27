window.DSA_REGISTER_DS({
  "id": "deques",
  "num": 13,
  "category": "A",
  "title": "Deques",
  "shortDesc": "A double-ended queue supporting O(1) insertion and deletion at both the front and the back.",
  "intro": {
    "what": "A **Deque** (Double-Ended Queue) generalizes both stacks and queues by allowing elements to be pushed and popped from **either the front or the rear**.",
    "howItWorks": "A deque can be built with a circular array (decrementing `front` modulo `CAP` for `pushFront` and incrementing `rear` for `pushBack`) or with a doubly linked list. C++'s `std::deque` uses a sequence of fixed-size chunks, offering `O(1)` push/pop at both ends plus `O(1)` random access by index.",
    "characteristics": [
      "`pushFront`, `pushBack`, `popFront`, and `popBack` all run in `O(1)` time.",
      "Subsumes both Stack (use one end) and Queue (push back, pop front).",
      "Circular array backing requires care with negative modulo: `(i - 1 + CAP) % CAP`.",
      "Ideal for sliding-window algorithms that expire old items from the front and dominate from the back."
    ],
    "whenUsed": "Use deques for palindrome checking, work-stealing thread schedulers, sliding-window maximum/minimum or first-negative problems, 0-1 BFS on weighted graphs, and undo/redo history with bounded size."
  },
  "algorithms": [
    {
      "name": "Circular Array Deque (Push/Pop Both Ends)",
      "explanation": "Keep `front = 0`, `rear = 0`, and `count = 0` inside an array of size `CAP`. `pushFront` moves `front = (front - 1 + CAP) % CAP` then writes `arr[front]`. `pushBack` writes `arr[rear]` then moves `rear = (rear + 1) % CAP`. `popFront` advances `front` and `popBack` retreats `rear`.",
      "pseudocode": "pushFront(val):\n  if count == CAP: return false\n  front = (front - 1 + CAP) % CAP\n  arr[front] = val; count++\n\npushBack(val):\n  if count == CAP: return false\n  arr[rear] = val\n  rear = (rear + 1) % CAP; count++\n\npopFront(): front = (front + 1) % CAP; count--\npopBack():  rear = (rear - 1 + CAP) % CAP; count--",
      "timeComplexity": "O(1) per operation",
      "spaceComplexity": "O(CAP)"
    },
    {
      "name": "Palindrome Check with Deque",
      "explanation": "Push every character (optionally lowercased alphanumeric characters) into a deque. While more than one character remains, compare `front()` and `back()`. If they differ, return `false`; otherwise pop both ends. If the loop finishes, the string is a palindrome.",
      "pseudocode": "isPalindrome(s):\n  dq = deque\n  for ch in s: dq.pushBack(ch)\n  while dq.size() > 1:\n    if dq.front() != dq.back(): return false\n    dq.popFront(); dq.popBack()\n  return true",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "First Negative in Window (basic)",
      "explanation": "Store **indices** of negative elements in a deque as the window of size `k` slides across the array. First pop any front index that fell outside the window (`dq.front() <= i - k`). If `a[i] < 0`, push `i` to the back. Once `i >= k - 1`, the first negative in the window is `a[dq.front()]` (or `0` if empty).",
      "pseudocode": "firstNegative(a, k):\n  dq = empty deque of indices\n  for i = 0 to n - 1:\n    if !dq.empty() and dq.front() <= i - k: dq.popFront()\n    if a[i] < 0: dq.pushBack(i)\n    if i >= k - 1:\n      print(dq.empty() ? 0 : a[dq.front()])",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(k)"
    }
  ],
  "implementations": [
    {
      "name": "Circular Array Deque (Push/Pop Both Ends)",
      "code": "#include <iostream>\nusing namespace std;\n\nclass ArrayDeque {\n    static const int CAP = 6;\n    int arr[CAP];\n    int frontIdx = 0, rearIdx = 0, count = 0;\npublic:\n    bool empty() const { return count == 0; }\n    bool full() const { return count == CAP; }\n\n    void pushFront(int val) {\n        if (full()) return;\n        frontIdx = (frontIdx - 1 + CAP) % CAP;\n        arr[frontIdx] = val;\n        ++count;\n    }\n\n    void pushBack(int val) {\n        if (full()) return;\n        arr[rearIdx] = val;\n        rearIdx = (rearIdx + 1) % CAP;\n        ++count;\n    }\n\n    int popFront() {\n        int val = arr[frontIdx];\n        frontIdx = (frontIdx + 1) % CAP;\n        --count;\n        return val;\n    }\n\n    int popBack() {\n        rearIdx = (rearIdx - 1 + CAP) % CAP;\n        --count;\n        return arr[rearIdx];\n    }\n};\n\nint main() {\n    ArrayDeque dq;\n    dq.pushBack(20);\n    dq.pushFront(10);\n    dq.pushBack(30);\n    dq.pushFront(5);\n    cout << \"popFront: \" << dq.popFront() << \"\\n\";\n    cout << \"popBack:  \" << dq.popBack() << \"\\n\";\n    cout << \"Remaining: \";\n    while (!dq.empty()) cout << dq.popFront() << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "popFront: 5\npopBack:  30\nRemaining: 10 20 "
    },
    {
      "name": "Palindrome Check with Deque",
      "code": "#include <cctype>\n#include <deque>\n#include <iostream>\n#include <string>\nusing namespace std;\n\nbool isPalindrome(const string& s) {\n    deque<char> dq;\n    for (char ch : s) {\n        if (isalnum(static_cast<unsigned char>(ch))) {\n            dq.push_back(static_cast<char>(tolower(static_cast<unsigned char>(ch))));\n        }\n    }\n    while (dq.size() > 1) {\n        if (dq.front() != dq.back()) return false;\n        dq.pop_front();\n        dq.pop_back();\n    }\n    return true;\n}\n\nint main() {\n    string tests[] = {\"racecar\", \"A man, a plan, a canal: Panama\", \"hello\"};\n    for (const string& s : tests) {\n        cout << s << \" -> \" << (isPalindrome(s) ? \"Yes\" : \"No\") << \"\\n\";\n    }\n    return 0;\n}",
      "output": "racecar -> Yes\nA man, a plan, a canal: Panama -> Yes\nhello -> No"
    },
    {
      "name": "First Negative in Window (basic)",
      "code": "#include <deque>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nvector<int> firstNegativeInWindow(const vector<int>& a, int k) {\n    deque<int> dq;\n    vector<int> ans;\n    for (int i = 0; i < static_cast<int>(a.size()); ++i) {\n        if (!dq.empty() && dq.front() <= i - k) {\n            dq.pop_front();\n        }\n        if (a[i] < 0) dq.push_back(i);\n        if (i >= k - 1) {\n            ans.push_back(dq.empty() ? 0 : a[dq.front()]);\n        }\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> a = {12, -1, -7, 8, -15, 30, 16, 28};\n    int k = 3;\n    vector<int> res = firstNegativeInWindow(a, k);\n    cout << \"First negatives (k=\" << k << \"): \";\n    for (int x : res) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}",
      "output": "First negatives (k=3): -1 -1 -7 -15 -15 0 "
    }
  ],
  "problems": [
    {
      "name": "Design Circular Deque",
      "description": "Implement a fixed-capacity deque supporting insert and delete at both front and rear in `O(1)` time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/design-circular-deque/"
    },
    {
      "name": "Valid Palindrome",
      "description": "Check if a string reads the same forward and backward after keeping only lowercase alphanumeric characters.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/valid-palindrome/"
    },
    {
      "name": "First negative integer in every window of size k",
      "description": "Report the first negative number inside each contiguous subarray of length `k`, or `0` if none exists.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/first-negative-integer-in-every-window-of-size-k3345/1"
    },
    {
      "name": "Sliding Window Maximum",
      "description": "Maintain a monotonic decreasing deque of indices to find the maximum of every window of size `k` in `O(n)`.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/sliding-window-maximum/"
    }
  ]
});
