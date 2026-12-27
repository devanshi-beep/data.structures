window.DSA_REGISTER_DS({
  "id": "stacks",
  "num": 10,
  "category": "A",
  "title": "Stacks",
  "shortDesc": "A linear LIFO (Last-In, First-Out) container where insertions and deletions happen only at the top.",
  "intro": {
    "what": "A **Stack** is a restricted linear data structure following the **Last-In, First-Out (LIFO)** rule: the most recently added item is always the first one removed, like a stack of plates.",
    "howItWorks": "A stack exposes three core operations—`push` (add to top), `pop` (remove from top), and `peek`/`top` (inspect top)—all running in `O(1)`. It can be backed by a contiguous array with a `top` index (starting at `-1`) or by a singly linked list pushing/popping at `head`. C++ provides `std::stack` as a container adapter.",
    "characteristics": [
      "Strict LIFO ordering: only the top element is accessible at any time.",
      "`push`, `pop`, `top`, and `empty` all run in `O(1)` time.",
      "No random access or searching without popping intermediate items.",
      "Array-backed stacks have great cache locality; linked stacks grow without fixed capacity."
    ],
    "whenUsed": "Use stacks for function call frames, undo/redo history, DFS traversal, backtracking, bracket matching, expression parsing (infix to postfix), and monotonic stack problems such as next greater element."
  },
  "algorithms": [
    {
      "name": "Array Stack (Push/Pop/Peek)",
      "explanation": "Use a fixed array `arr[CAP]` and an integer `top = -1`. On `push`, increment `top` and write `arr[++top] = val` after checking overflow (`top == CAP - 1`). On `pop`, check underflow (`top == -1`) and decrement `top`. On `peek`, return `arr[top]`.",
      "pseudocode": "push(val):\n  if top == CAP - 1: overflow\n  arr[++top] = val\n\npop():\n  if top == -1: underflow\n  top = top - 1\n\npeek():\n  if top == -1: return error\n  return arr[top]",
      "timeComplexity": "O(1) per operation",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Balanced Parentheses Check",
      "explanation": "Scan the string left to right. Push every opening bracket `(`, `[`, `{` onto a stack. On a closing bracket, fail if the stack is empty or its top does not match the closing type; otherwise pop. The expression is balanced if the stack is empty at the end.",
      "pseudocode": "isBalanced(s):\n  st = empty stack\n  for ch in s:\n    if ch in '([{': st.push(ch)\n    else if ch in ')]}':\n      if st.empty() or !matches(st.top(), ch): return false\n      st.pop()\n  return st.empty()",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Infix to Postfix",
      "explanation": "Use the shunting-yard idea with an operator stack. Append operands directly to the output. Push `(`. On `)`, pop operators to the output until `(` is removed. On an operator, pop any higher-precedence (or equal-precedence for left-associative operators) operators before pushing it. Finally pop remaining operators.",
      "pseudocode": "infixToPostfix(expr):\n  out = \"\", st = empty stack\n  for ch in expr:\n    if isalnum(ch): out += ch\n    else if ch == '(': st.push(ch)\n    else if ch == ')':\n      while st.top() != '(': out += st.pop()\n      st.pop()\n    else:\n      while !st.empty() and prec(st.top()) >= prec(ch) and ch != '^':\n        out += st.pop()\n      st.push(ch)\n  while !st.empty(): out += st.pop()\n  return out",
      "timeComplexity": "O(n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Array Stack (Push/Pop/Peek)",
      "code": "#include <iostream>\nusing namespace std;\n\nclass ArrayStack {\n    static const int CAP = 5;\n    int arr[CAP];\n    int topIdx = -1;\npublic:\n    bool empty() const { return topIdx == -1; }\n    bool full() const { return topIdx == CAP - 1; }\n\n    void push(int val) {\n        if (full()) { cout << \"Overflow: \" << val << \"\\n\"; return; }\n        arr[++topIdx] = val;\n    }\n\n    void pop() {\n        if (empty()) { cout << \"Underflow\\n\"; return; }\n        --topIdx;\n    }\n\n    int peek() const {\n        return empty() ? -1 : arr[topIdx];\n    }\n};\n\nint main() {\n    ArrayStack st;\n    st.push(10);\n    st.push(20);\n    st.push(30);\n    cout << \"Top: \" << st.peek() << \"\\n\";\n    st.pop();\n    cout << \"After pop, top: \" << st.peek() << \"\\n\";\n    st.push(40);\n    cout << \"Popping all: \";\n    while (!st.empty()) {\n        cout << st.peek() << \" \";\n        st.pop();\n    }\n    cout << \"\\n\";\n    st.pop();\n    return 0;\n}",
      "output": "Top: 30\nAfter pop, top: 20\nPopping all: 40 20 10 \nUnderflow"
    },
    {
      "name": "Balanced Parentheses Check",
      "code": "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nbool matches(char open, char close) {\n    return (open == '(' && close == ')') ||\n           (open == '[' && close == ']') ||\n           (open == '{' && close == '}');\n}\n\nbool isBalanced(const string& s) {\n    stack<char> st;\n    for (char ch : s) {\n        if (ch == '(' || ch == '[' || ch == '{') {\n            st.push(ch);\n        } else if (ch == ')' || ch == ']' || ch == '}') {\n            if (st.empty() || !matches(st.top(), ch)) return false;\n            st.pop();\n        }\n    }\n    return st.empty();\n}\n\nint main() {\n    string tests[] = {\"{[()]}\", \"([)]\", \"((a+b)*c)\", \"())(\"};\n    for (const string& t : tests) {\n        cout << t << \" -> \" << (isBalanced(t) ? \"Balanced\" : \"Unbalanced\") << \"\\n\";\n    }\n    return 0;\n}",
      "output": "{[()]} -> Balanced\n([)] -> Unbalanced\n((a+b)*c) -> Balanced\n())( -> Unbalanced"
    },
    {
      "name": "Infix to Postfix",
      "code": "#include <cctype>\n#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint prec(char op) {\n    if (op == '^') return 3;\n    if (op == '*' || op == '/') return 2;\n    if (op == '+' || op == '-') return 1;\n    return 0;\n}\n\nstring infixToPostfix(const string& expr) {\n    stack<char> st;\n    string out;\n    for (char ch : expr) {\n        if (isalnum(static_cast<unsigned char>(ch))) {\n            out += ch;\n        } else if (ch == '(') {\n            st.push(ch);\n        } else if (ch == ')') {\n            while (!st.empty() && st.top() != '(') {\n                out += st.top();\n                st.pop();\n            }\n            if (!st.empty()) st.pop();\n        } else {\n            while (!st.empty() && st.top() != '(' &&\n                   (prec(st.top()) > prec(ch) ||\n                    (prec(st.top()) == prec(ch) && ch != '^'))) {\n                out += st.top();\n                st.pop();\n            }\n            st.push(ch);\n        }\n    }\n    while (!st.empty()) {\n        out += st.top();\n        st.pop();\n    }\n    return out;\n}\n\nint main() {\n    string expr = \"a+b*(c^d-e)\";\n    cout << \"Infix:   \" << expr << \"\\n\";\n    cout << \"Postfix: \" << infixToPostfix(expr) << \"\\n\";\n    return 0;\n}",
      "output": "Infix:   a+b*(c^d-e)\nPostfix: abcd^e-*+"
    }
  ],
  "problems": [
    {
      "name": "Valid Parentheses",
      "description": "Determine whether a string containing `(`, `)`, `{`, `}`, `[`, `]` closes every bracket in the proper LIFO order.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/valid-parentheses/"
    },
    {
      "name": "Min Stack",
      "description": "Design a stack that supports `push`, `pop`, `top`, and retrieving the current minimum element in `O(1)` time.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/min-stack/"
    },
    {
      "name": "Infix to Postfix",
      "description": "Convert an algebraic infix expression with parentheses and operator precedence into postfix (RPN) notation.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/infix-to-postfix-1587115620/1"
    },
    {
      "name": "Evaluate Reverse Polish Notation",
      "description": "Evaluate an arithmetic expression given as postfix tokens using a stack of integer operands.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/evaluate-reverse-polish-notation/"
    }
  ]
});
