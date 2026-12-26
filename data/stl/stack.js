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
  "code": "#include <iostream>\n#include <stack>\nusing namespace std;\n\nint main() {\n    // 1. Declare a LIFO stack\n    stack<int> st;\n\n    // 2. Create (push onto top)\n    st.push(10);\n    st.push(20);\n    st.push(30);\n\n    // 3. Read top and size\n    cout << \"Top: \" << st.top() << \", Size: \" << st.size() << \"\\n\";\n\n    // 4. Update top element\n    st.top() = 35;\n    cout << \"Updated top: \" << st.top() << \"\\n\";\n\n    // 5. Delete top element (pop)\n    st.pop(); // removes 35\n\n    // 6. Search and traverse (pop from a copy, LIFO order)\n    stack<int> temp = st;\n    bool found = false;\n    cout << \"Stack (top to bottom): \";\n    while (!temp.empty()) {\n        if (temp.top() == 10) found = true;\n        cout << temp.top() << \" \";\n        temp.pop();\n    }\n    cout << \"\\nFound 10: \" << (found ? \"yes\" : \"no\") << \"\\n\";\n\n    return 0;\n}\n",
  "output": "Top: 30, Size: 3\nUpdated top: 35\nStack (top to bottom): 20 10 \nFound 10: yes",
  "codeGuide": {
    "problem": "Demonstrate Last-In, First-Out (LIFO) push, read, update, pop, search, and traversal using `std::stack`.",
    "approach": [
      "Push `10`, `20`, and `30` onto the stack so `30` is on top.",
      "Read `top()` and `size()`, modify `top()` to `35`, then pop it.",
      "Copy `st` into `temp` and pop until empty to search for `10` and print elements top-to-bottom."
    ],
    "explanation": [
      {
        "line": "stack<int> st; st.push(10);",
        "note": "Declares an empty stack and pushes values onto the top."
      },
      {
        "line": "st.top() = 35;",
        "note": "Only the top element can be accessed or modified directly."
      },
      {
        "line": "st.pop();",
        "note": "Removes the top element (`35`) without returning it."
      },
      {
        "line": "stack<int> temp = st;",
        "note": "Stacks have no iterators, so copying lets us inspect all elements without emptying `st`."
      },
      {
        "line": "while (!temp.empty()) { ... temp.pop(); }",
        "note": "Reads and removes elements in LIFO order (`20`, then `10`)."
      }
    ],
    "dryRun": [
      {
        "step": "1. Create",
        "detail": "Push `10, 20, 30` -> top is `30`, size is `3`."
      },
      {
        "step": "2. Update",
        "detail": "`st.top() = 35` -> stack is `[10, 20, 35]`."
      },
      {
        "step": "3. Delete",
        "detail": "`st.pop()` removes `35` -> stack is `[10, 20]`."
      },
      {
        "step": "4. Traverse",
        "detail": "Prints `20 10`, and `10` is found."
      }
    ],
    "timeComplexity": "`push`, `pop`, `top`, `size`, and `empty` are all **O(1)**. Traversing or searching requires **O(N)**."
  },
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
