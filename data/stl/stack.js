window.DSA_REGISTER_STL({
  "id": "stl-stack",
  "title": "std::stack",
  "header": "<stack>",
  "underlying": "Container Adapter (default: std::deque<T>)",
  "shortDesc": "A LIFO (Last-In, First-Out) container adapter restricting access strictly to the top element.",
  "overview": "`std::stack<T, Container = std::deque<T>>` is a **container adapter**, not a standalone container. It wraps any sequence container providing `back()`, `push_back()`, and `pop_back()`—by default `std::deque<T>`, though `std::vector<T>` (often faster due to cache locality) and `std::list<T>` are also valid. By intentionally hiding indexing and iterators, it enforces pure LIFO discipline. Initialization patterns include empty (`std::stack<int> st;`), specifying a backing container (`std::stack<int, std::vector<int>> st;`), or constructing from an existing container (`std::deque<int> d = {1, 2, 3}; std::stack<int> st(d);`).",
  "scratchVsStl": "Writing a fixed-array stack is simple, but handling dynamic growth, overflow checks, and move semantics safely requires boilerplate. `std::stack` gives instant LIFO safety in one line—and lets you swap the underlying engine to `std::vector<int>` for maximum speed. If you ever need to iterate or inspect elements below `top()`, simply use `std::vector<T>` directly with `push_back`/`pop_back`/`back`.",
  "crud": {
    "create": "O(1) amortized via `push(val)` or `emplace(args...)` to place an element onto the top of the stack.",
    "read": "O(1) access to the top element only via `top()`. Check count with `size()` and emptiness with `empty()`. Always guard `top()` with `!st.empty()`. No direct search—searching requires popping into a temporary stack in O(N).",
    "update": "O(1) in-place update of the top element only via `st.top() = newVal`. Modifying deeper elements requires popping and pushing back.",
    "deleteOp": "O(1) removal of the top element via `pop()` (returns **`void`**, NOT the removed value—always read `top()` before calling `pop()`). No `clear()` member exists; reset with `st = std::stack<int>();` or a pop loop."
  },
  "iterators": "**None.** Container adapters deliberately expose **no iterators** (`begin`/`end` do not exist) to enforce strict LIFO semantics. Pointers/references to `top()` behave according to the underlying container (stable for `deque`/`list`, invalidated on reallocation for `vector`).",
  "traversal": "Destructive traversal only: `while (!st.empty()) { process(st.top()); st.pop(); }`. To preserve the stack, copy it first (`auto copy = st;`) or push popped items to a temporary stack and restore them.",
  "code": "#include <iostream>\n#include <stack>\n#include <vector>\n#include <deque>\n#include <string>\n\nbool isBalanced(const std::string& expr) {\n    std::stack<char> st;\n    for (char ch : expr) {\n        if (ch == '(' || ch == '[' || ch == '{') {\n            st.push(ch);\n        } else if (ch == ')' || ch == ']' || ch == '}') {\n            if (st.empty()) return false;\n            char top = st.top();\n            st.pop();\n            if ((ch == ')' && top != '(') ||\n                (ch == ']' && top != '[') ||\n                (ch == '}' && top != '{')) {\n                return false;\n            }\n        }\n    }\n    return st.empty();\n}\n\nint main() {\n    // Declaration and initialization\n    std::stack<int> st;\n    std::stack<int, std::vector<int>> vecStack; // faster contiguous backing\n    std::deque<int> seed = {10, 20};\n    std::stack<int> fromDeque(seed); // 20 is on top\n    std::cout << \"fromDeque top=\" << fromDeque.top() << \"\\n\";\n\n    // CREATE\n    st.push(10);\n    st.push(20);\n    st.emplace(30);\n    vecStack.push(100);\n    std::cout << \"After create: size=\" << st.size() << \", top=\" << st.top() << \"\\n\";\n\n    // READ\n    std::cout << \"empty=\" << (st.empty() ? \"true\" : \"false\")\n              << \", top=\" << st.top() << \", vecStack.top()=\" << vecStack.top() << \"\\n\";\n\n    // UPDATE top element in place\n    st.top() = 35;\n    std::cout << \"After update top: \" << st.top() << \"\\n\";\n\n    // SEARCH (non-destructive via copy)\n    int target = 20;\n    bool found = false;\n    std::stack<int> tmp = st;\n    while (!tmp.empty()) {\n        if (tmp.top() == target) { found = true; break; }\n        tmp.pop();\n    }\n    std::cout << \"Search \" << target << \": \" << (found ? \"found\" : \"not found\") << \"\\n\";\n\n    // DELETE: pop() returns void, always read top() first\n    int popped = st.top();\n    st.pop();\n    std::cout << \"Popped \" << popped << \", new top=\" << st.top() << \"\\n\";\n\n    // TRAVERSAL (destructive drain of remaining items)\n    std::cout << \"Drain remaining (LIFO): \";\n    while (!st.empty()) {\n        std::cout << st.top() << \" \";\n        st.pop();\n    }\n    std::cout << \"(size=\" << st.size() << \")\\n\";\n\n    // Classic interview use: balanced parentheses\n    std::cout << \"'({[]})' balanced: \" << (isBalanced(\"({[]})\") ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"'([)]' balanced: \" << (isBalanced(\"([)]\") ? \"true\" : \"false\") << \"\\n\";\n\n    return 0;\n}\n",
  "output": "fromDeque top=20\nAfter create: size=3, top=30\nempty=false, top=30, vecStack.top()=100\nAfter update top: 35\nSearch 20: found\nPopped 35, new top=20\nDrain remaining (LIFO): 20 10 (size=0)\n'({[]})' balanced: true\n'([)]' balanced: false",
  "methods": [
    {
      "name": "push(x)",
      "purpose": "Copies/moves `x` onto the top of the stack.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "emplace(args...)",
      "purpose": "Constructs an element directly on top of the stack.",
      "complexity": "Amortized O(1)"
    },
    {
      "name": "pop()",
      "purpose": "Removes the top element (returns `void`).",
      "complexity": "O(1)"
    },
    {
      "name": "top()",
      "purpose": "Returns reference to the top element (UB if empty).",
      "complexity": "O(1)"
    },
    {
      "name": "empty()",
      "purpose": "Returns `true` if stack has no elements.",
      "complexity": "O(1)"
    },
    {
      "name": "size()",
      "purpose": "Returns number of elements currently stored.",
      "complexity": "O(1)"
    },
    {
      "name": "swap(other)",
      "purpose": "Swaps contents with another stack of same type and container.",
      "complexity": "O(1)"
    }
  ],
  "complexities": [
    {
      "op": "`push` / `emplace`",
      "time": "Amortized O(1)",
      "note": "Delegates to underlying container's `push_back`."
    },
    {
      "op": "`pop`",
      "time": "O(1)",
      "note": "Delegates to `pop_back`."
    },
    {
      "op": "`top` / `empty` / `size`",
      "time": "O(1)",
      "note": "Direct delegate calls."
    },
    {
      "op": "Search / Traversal",
      "time": "O(N)",
      "note": "Requires popping elements (no iterators)."
    }
  ],
  "interviewUses": [
    "Valid parentheses, expression parsing (infix to postfix), and calculator evaluation.",
    "Monotonic stack for Next Greater Element, Daily Temperatures, and Largest Rectangle in Histogram.",
    "Iterative DFS traversal and simulating recursion stacks to prevent stack overflow.",
    "Undo/Redo history and directory path simplification."
  ]
});
