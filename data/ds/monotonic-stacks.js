window.DSA_REGISTER_DS({
  "id": "monotonic-stacks",
  "num": 48,
  "category": "E",
  "title": "Monotonic Stacks",
  "shortDesc": "A stack that keeps elements in strictly increasing or decreasing order, solving Next Greater/Smaller queries in O(n).",
  "intro": {
    "what": "A monotonic stack is a standard LIFO stack augmented with an ordering invariant: elements stored inside the stack remain strictly (or non-strictly) **increasing** or **decreasing** from bottom to top. Whenever a new element breaks this invariant, conflicting elements are popped first.",
    "howItWorks": "Elements (or their array indices) are pushed onto the stack one by one during a single linear pass. Before pushing `nums[i]`, any top elements that violate monotonicity are popped — and the moment an element is popped, `nums[i]` is revealed as its exact **next greater** or **next smaller** neighbor. Because every index is pushed once and popped at most once, the entire pass runs in strict amortized `O(n)` time.",
    "characteristics": [
      "Maintains a sorted invariant (increasing or decreasing) across all active stack entries",
      "Stores **indices** instead of values when distance, span, or width calculations are needed",
      "Each element is pushed exactly once and popped at most once → **O(n)** total time",
      "Eliminates nested `O(n²)` forward/backward scans for nearest-boundary problems",
      "Requires **O(n)** auxiliary stack space in the worst case"
    ],
    "whenUsed": "Use a monotonic stack whenever you need the nearest greater or smaller element to the left or right of every position — such as Next Greater Element, Daily Temperatures, Stock Span, Trapping Rain Water, and Largest Rectangle in Histogram."
  },
  "algorithms": [
    {
      "name": "Next Greater Element",
      "explanation": "Scans the array left to right while maintaining a decreasing stack of unresolved indices. Whenever the current element `a[i]` exceeds `a[st.top()]`, it resolves the top index's next greater element to `a[i]` and pops it before pushing `i`.",
      "pseudocode": "ans[0..n-1] = -1; stack = []\nfor i from 0 to n-1:\n    while stack not empty and a[i] > a[stack.top()]:\n        ans[stack.pop()] = a[i]\n    stack.push(i)\nreturn ans",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Stock Span Problem",
      "explanation": "For each day `i`, counts how many consecutive days ending at `i` (including `i`) had a stock price `≤ price[i]`. A decreasing stack stores indices of previous strictly higher prices; popping all `≤ price[i]` entries exposes the nearest higher day on the left, giving `span[i] = i - prevGreater`.",
      "pseudocode": "stack = []\nfor i from 0 to n-1:\n    while stack not empty and price[stack.top()] <= price[i]:\n        stack.pop()\n    span[i] = (stack empty) ? (i + 1) : (i - stack.top())\n    stack.push(i)\nreturn span",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Largest Rectangle in Histogram",
      "explanation": "Maintains an increasing stack of bar indices. When a shorter bar arrives (or at a sentinel height `0` at index `n`), each popped bar knows its exact right boundary (`i`) and left boundary (new `st.top()`), letting us compute its maximal rectangle area in `O(1)`.",
      "pseudocode": "stack = []; best = 0\nfor i from 0 to n:\n    curr = (i == n) ? 0 : h[i]\n    while stack not empty and curr < h[stack.top()]:\n        height = h[stack.pop()]\n        width = (stack empty) ? i : (i - stack.top() - 1)\n        best = max(best, height * width)\n    stack.push(i)\nreturn best",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Next Greater Element",
      "code": "#include <iostream>\n#include <stack>\n#include <vector>\nusing namespace std;\n\nvector<int> nextGreaterElement(const vector<int>& a) {\n    int n = static_cast<int>(a.size());\n    vector<int> ans(n, -1);\n    stack<int> st;\n    for (int i = 0; i < n; ++i) {\n        while (!st.empty() && a[i] > a[st.top()]) {\n            ans[st.top()] = a[i];\n            st.pop();\n        }\n        st.push(i);\n    }\n    return ans;\n}\n\nint main() {\n    vector<int> a = {4, 5, 2, 10, 8};\n    vector<int> res = nextGreaterElement(a);\n    cout << \"NGE:\";\n    for (int x : res) cout << ' ' << x;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "NGE: 5 10 10 -1 -1"
    },
    {
      "name": "Stock Span Problem",
      "code": "#include <iostream>\n#include <stack>\n#include <vector>\nusing namespace std;\n\nvector<int> stockSpan(const vector<int>& price) {\n    int n = static_cast<int>(price.size());\n    vector<int> span(n);\n    stack<int> st;\n    for (int i = 0; i < n; ++i) {\n        while (!st.empty() && price[st.top()] <= price[i]) {\n            st.pop();\n        }\n        span[i] = st.empty() ? (i + 1) : (i - st.top());\n        st.push(i);\n    }\n    return span;\n}\n\nint main() {\n    vector<int> price = {100, 80, 60, 70, 60, 75, 85};\n    vector<int> span = stockSpan(price);\n    cout << \"Span:\";\n    for (int s : span) cout << ' ' << s;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Span: 1 1 1 2 1 4 6"
    },
    {
      "name": "Largest Rectangle in Histogram",
      "code": "#include <algorithm>\n#include <iostream>\n#include <stack>\n#include <vector>\nusing namespace std;\n\nint largestRectangle(const vector<int>& h) {\n    int n = static_cast<int>(h.size());\n    stack<int> st;\n    int best = 0;\n    for (int i = 0; i <= n; ++i) {\n        int curr = (i == n) ? 0 : h[i];\n        while (!st.empty() && curr < h[st.top()]) {\n            int height = h[st.top()];\n            st.pop();\n            int width = st.empty() ? i : (i - st.top() - 1);\n            best = max(best, height * width);\n        }\n        st.push(i);\n    }\n    return best;\n}\n\nint main() {\n    vector<int> heights = {2, 1, 5, 6, 2, 3};\n    cout << \"Max rectangle area: \" << largestRectangle(heights) << '\\n';\n    return 0;\n}\n",
      "output": "Max rectangle area: 10"
    }
  ],
  "problems": [
    {
      "name": "Daily Temperatures",
      "description": "Given daily temperatures, return for each day how many days you must wait until a warmer temperature occurs.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/daily-temperatures/"
    },
    {
      "name": "Largest Rectangle in Histogram",
      "description": "Given bar heights in a histogram, compute the area of the largest rectangle that can be formed inside it.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/largest-rectangle-in-histogram/"
    },
    {
      "name": "Next Greater Element",
      "description": "For every element in an array, find the first element to its right that is strictly greater, or `-1` if none exists.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/next-larger-element-1587115620/1"
    },
    {
      "name": "Stock Span Problem",
      "description": "Calculate the span of a stock's price for each day as the count of consecutive prior days with price less than or equal to today.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/stock-span-problem-1587115621/1"
    }
  ]
});
