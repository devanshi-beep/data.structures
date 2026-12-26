window.DSA_REGISTER_DS({
  "id": "stacks",
  "num": 10,
  "category": "A",
  "title": "Stacks",
  "shortDesc": "A LIFO (Last-In, First-Out) linear abstract data type where all native insertions, inspections, and removals happen at a single end called the top.",
  "parentRelationship": "A restricted-access linear structure typically built on top of a **Dynamic Array (#2)**, **Deque (#13)** (`std::stack`'s default), or **Singly Linked List (#6)** by exposing only `push`, `pop`, and `top`.",
  "tags": [
    "Linear",
    "LIFO",
    "ADT",
    "Call Stack",
    "O(1) Push/Pop"
  ],
  "intro": {
    "what": "A **Stack** is a linear collection obeying the **Last-In, First-Out (LIFO)** rule: the most recently pushed element is always the first one to be peeked or popped. Think of a vertical stack of plates where you only touch the top plate.",
    "purpose": "To enforce strict nested/reversal access order where the newest unfinished task, state, or token must always be resolved before earlier ones.",
    "whyDeveloped": "Programs naturally nest work — function calls inside function calls, parentheses inside parentheses, undo actions on top of previous edits. Restricting access to one end guarantees `O(1)` operations and prevents accidental corruption of older suspended states.",
    "problemSolved": "Manages backtracking, nested syntax matching, expression parsing/evaluation, and state reversal cleanly in `O(1)` per push/pop.",
    "whereUsed": [
      "CPU/runtime call stack storing stack frames, local variables, and return addresses",
      "Undo history in text editors, Photoshop, and CAD tools",
      "Browser Back button navigation history",
      "Compilers parsing expressions (infix to postfix), matching brackets, and generating code"
    ],
    "whenToUse": [
      "The newest element must always be processed first (LIFO)",
      "You need DFS / iterative backtracking without risking deep recursion stack overflow",
      "You are matching nested pairs (`()`, `{}`, `[]`, HTML/XML tags)",
      "You need to reverse a sequence or evaluate postfix/prefix expressions"
    ],
    "whenToAvoid": [
      "You need oldest-first processing (use a **Queue #11**)",
      "You frequently search, update, or delete arbitrary middle elements",
      "You need random access by index (use a **Vector #5** or **Deque #13**)"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch stack stores elements in a contiguous dynamic array `data` with an integer `topIdx` initialized to `-1`. Pushing increments `topIdx` and writes `data[topIdx]` (doubling capacity when full). Popping reads `data[topIdx]` and decrements `topIdx` — memory isn't even cleared for primitives.",
    "memoryLayout": "Array-backed: contiguous heap buffer (`data[0..topIdx]` active, `data[topIdx+1..cap-1]` unused slack). Linked-list-backed alternative: each node holds `val` and `next`, with `head` serving as `top`.",
    "organization": "Elements are strictly ordered from oldest at index `0` (`bottom`) to newest at index `topIdx` (`top`). Only `data[topIdx]` is legally exposed.",
    "accessMechanism": "Single-end access at `topIdx` only. No iterators, no `operator[]`, and no direct access to interior elements without popping everything above them.",
    "properties": [
      "Strict LIFO invariant: last pushed == first popped",
      "Dynamic array doubling gives `O(1)` amortized `push`, `O(1)` worst-case `pop` and `top`, and great cache locality",
      "Linked-list backing gives `O(1)` worst-case `push` (no resize spikes) at the cost of pointer overhead",
      "Popping an empty stack causes **stack underflow**; pushing past a fixed array's cap causes **stack overflow**",
      "Any interior read/update/delete requires temporarily popping into an auxiliary stack (`O(n)` time and `O(n)` space)"
    ],
    "allocation": "Contiguous array starting at capacity `4`, doubling (`cap *= 2`) whenever `topIdx + 1 == cap`. Total reallocations across `n` pushes is `O(log n)`, keeping amortized push `O(1)`.",
    "pointersRefs": "Raw heap array `int* data` owned by `Stack`, freed in `~Stack()`. Copy constructor and copy assignment are deleted to prevent shallow-copy double-frees.",
    "diagram": "push(10), push(20), push(30), push(40), push(50):\n\n  [bottom]                                   [top]\n  idx:  0     1     2     3     4     5   6   7\n      +----+----+----+----+----+---+---+---+\n      | 10 | 20 | 30 | 40 | 50 |   |   |   |\n      +----+----+----+----+----+---+---+---+\n                             ^               cap = 8\n                           topIdx = 4\n\n  push(x):  data[++topIdx] = x   (O(1) amortized)\n  pop():    return data[topIdx--] (O(1))"
  },
  "crud": {
    "create": {
      "summary": "Only one native insertion exists: `push(val)` adds an element to the top of the stack.",
      "details": [
        "`push(val)` appends at `data[++topIdx]` in `O(1)` amortized time",
        "If `topIdx + 1 == cap`, allocate a `2 * cap` buffer, copy `size()` items, and free the old buffer (`O(n)` worst-case resize)"
      ]
    },
    "read": {
      "summary": "Native read is strictly `top()` (`O(1)`). Reading/searching deeper elements violates direct access and requires a temporary stack.",
      "details": [
        "`top()` inspects `data[topIdx]` without removing it (`O(1)`)",
        "`searchFromTop(target)` pops elements into a temp stack until matched, then pushes everything back to restore exact LIFO order (`O(n)` time, `O(n)` space)"
      ]
    },
    "update": {
      "summary": "Updating the top element directly is `O(1)` (`pop` + `push` or overwrite `top`). Updating an arbitrary interior element is NOT natively supported.",
      "details": [
        "`updateValue(oldVal, newVal)` pops into a temp stack until `oldVal` is found, replaces it with `newVal`, then restores all popped items (`O(n)` time & space)",
        "Preserves the relative order of every other element in the stack"
      ]
    },
    "deleteOp": {
      "summary": "Native delete is strictly `pop()` (`O(1)`). Deleting an interior element requires popping above items into a temporary stack.",
      "details": [
        "`pop()` returns and removes `data[topIdx]` in `O(1)` (throws `std::underflow_error` if empty)",
        "`deleteValue(target)` pops into a temp stack, skips the first matching element, then restores the rest (`O(n)` time & space)"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty Stack",
        "state": "topIdx = -1, cap = 4 -> [empty]"
      },
      {
        "step": "2",
        "operation": "push(10, 20, 30, 40, 50)",
        "state": "[bottom] 10 | 20 | 30 | 40 | 50 [top], cap=8, size=5"
      },
      {
        "step": "3",
        "operation": "top() & searchFromTop(30)",
        "state": "top() = 50, searchFromTop(30) = distance 2 (stack restored)"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "[bottom] 10 | 20 | 35 | 40 | 50 [top], size=5"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "[bottom] 10 | 35 | 40 | 50 [top], size=4"
      },
      {
        "step": "6",
        "operation": "pop()",
        "state": "popped 50 -> [bottom] 10 | 35 | 40 [top], size=3"
      }
    ],
    "specialCases": {
      "summary": "A Stack is intentionally **restricted-access**: it does NOT natively support arbitrary access, search, update, or deletion. Every non-top operation costs `O(n)` time and `O(n)` auxiliary space.",
      "limitations": [
        {
          "title": "No Arbitrary Access or Indexing",
          "explanation": "You cannot jump to `stack[i]` directly; only `top()` is accessible.",
          "workaround": "Pop elements above index `i` into a temporary stack, inspect, then restore — or switch to `std::vector` / `std::deque` if you need random access.",
          "complexity": "O(n) time, O(n) space"
        },
        {
          "title": "No Direct Search, Update, or Delete of Middle Items",
          "explanation": "Modifying or removing `20` or `30` buried beneath `40` and `50` cannot be done through the LIFO interface alone.",
          "workaround": "Use an auxiliary stack (or recursion call stack) to unload elements above the target, update/skip the target, and push the rest back.",
          "complexity": "O(n) time, O(n) space"
        },
        {
          "title": "Stack Underflow & Fixed-Capacity Overflow",
          "explanation": "Calling `pop()` or `top()` on an empty stack triggers undefined behavior in `std::stack` and crashes. Fixed-size stacks overflow when full.",
          "workaround": "Always check `empty()` before `pop()`/`top()`, throw `std::underflow_error` in guarded classes, and double capacity dynamically on array-backed stacks.",
          "complexity": "O(1) check / O(n) grow"
        },
        {
          "title": "std::stack Has No Iterators",
          "explanation": "C++ `std::stack` is a container adapter that deliberately hides `begin()` and `end()` to enforce LIFO discipline.",
          "workaround": "To inspect all items non-destructively in STL, pass a copy by value or use `std::vector` directly with `push_back`/`pop_back`/`back()`.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <string>\nusing namespace std;\n\nconst int MAX = 5;\nint arr[MAX];\nint top = -1;\n\nvoid push(int x) {\n    if (top == MAX - 1) {\n        cout << \"Stack Overflow! Cannot push \" << x << endl;\n        return;\n    }\n    top++;\n    arr[top] = x;\n    cout << \"Pushed: \" << x << endl;\n}\n\nvoid pop() {\n    if (top == -1) {\n        cout << \"Stack Underflow! Stack is empty\" << endl;\n        return;\n    }\n    cout << \"Popped: \" << arr[top] << endl;\n    top--;\n}\n\nvoid peek() {\n    if (top == -1) {\n        cout << \"Stack is empty\" << endl;\n        return;\n    }\n    cout << \"Top element: \" << arr[top] << endl;\n}\n\nvoid display() {\n    if (top == -1) {\n        cout << \"Stack is empty\" << endl;\n        return;\n    }\n    cout << \"Stack (top to bottom): \";\n    for (int i = top; i >= 0; i--)\n        cout << arr[i] << \" \";\n    cout << endl;\n}\n\nbool isBalanced(string s) {\n    char st[100];\n    int t = -1;\n    for (int i = 0; i < (int)s.length(); i++) {\n        char c = s[i];\n        if (c == '(' || c == '{' || c == '[') {\n            st[++t] = c;\n        } else if (c == ')' || c == '}' || c == ']') {\n            if (t == -1) return false;\n            char open = st[t--];\n            if ((c == ')' && open != '(') ||\n                (c == '}' && open != '{') ||\n                (c == ']' && open != '['))\n                return false;\n        }\n    }\n    return t == -1;\n}\n\nint main() {\n    push(10);\n    push(20);\n    push(30);\n    push(40);\n    push(50);\n    push(60);\n    display();\n    peek();\n    pop();\n    pop();\n    display();\n    cout << \"{[()]} balanced? \" << (isBalanced(\"{[()]}\") ? \"Yes\" : \"No\") << endl;\n    cout << \"([)]   balanced? \" << (isBalanced(\"([)]\") ? \"Yes\" : \"No\") << endl;\n    return 0;\n}",
    "scratchOutput": "Pushed: 10\nPushed: 20\nPushed: 30\nPushed: 40\nPushed: 50\nStack Overflow! Cannot push 60\nStack (top to bottom): 50 40 30 20 10 \nTop element: 50\nPopped: 50\nPopped: 40\nStack (top to bottom): 30 20 10 \n{[()]} balanced? Yes\n([)]   balanced? No",
    "codeSections": [
      {
        "title": "Fixed Array & top Index",
        "explanation": "Uses `int arr[MAX]` with `top = -1` to represent an empty stack. `top == MAX - 1` means full."
      },
      {
        "title": "push, pop, peek & display",
        "explanation": "`push()` increments `top` after checking overflow. `pop()` reads `arr[top]` and decrements `top` after checking underflow. `display()` walks from `top` down to `0`."
      },
      {
        "title": "Balanced Parentheses Application",
        "explanation": "`isBalanced()` pushes opening brackets onto a small char stack and checks that every closing bracket matches the most recent opening bracket."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::stack<T>",
    "stlNote": "Defined in `<stack>`, `std::stack<T>` is a **container adapter** wrapping `std::deque<T>` by default (you can substitute `std::vector<T>` or `std::list<T>` as the second template parameter). Notice `pop()` returns `void` in C++ STL for exception safety — always call `top()` before `pop()`!",
    "stlCode": "#include <iostream>\n#include <stack>\n#include <string>\nusing namespace std;\n\nint main() {\n    stack<int> st;\n    st.push(10);\n    st.push(20);\n    st.push(30);\n\n    cout << \"Size: \" << st.size() << endl;\n    cout << \"Top: \" << st.top() << endl;\n\n    cout << \"Popping: \";\n    while (!st.empty()) {\n        cout << st.top() << \" \";\n        st.pop();\n    }\n    cout << endl;\n\n    string s = \"HELLO\";\n    stack<char> cs;\n    for (int i = 0; i < (int)s.length(); i++)\n        cs.push(s[i]);\n\n    cout << \"Reversed: \";\n    while (!cs.empty()) {\n        cout << cs.top();\n        cs.pop();\n    }\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "Size: 3\nTop: 30\nPopping: 30 20 10 \nReversed: OLLEH",
    "stlHighlights": [
      {
        "aspect": "Header & Default Backing",
        "detail": "`#include <stack>`; wraps `std::deque<T>` by default, optionally `std::vector<T>` or `std::list<T>`."
      },
      {
        "aspect": "Why `pop()` Returns `void`",
        "detail": "Separates access (`top()`) from mutation (`pop()`) so copying a return value cannot throw after the element has already been removed."
      },
      {
        "aspect": "No Iterators",
        "detail": "`begin()`/`end()` are intentionally omitted. Use `std::vector` if you need both stack operations and iteration."
      },
      {
        "aspect": "`emplace(args...)`",
        "detail": "Constructs the top element in-place without creating a temporary copy."
      }
    ],
    "codeGuide": {
      "problem": "Implement an array-based Stack (push, pop, peek, display) with overflow/underflow checks, plus a balanced parentheses checker.",
      "approach": [
        "Maintain an array `arr[MAX]` and index `top` initialized to `-1`.",
        "On `push`, check `top == MAX - 1` (overflow), increment `top`, and store `x`.",
        "On `pop`, check `top == -1` (underflow), print `arr[top]`, and decrement `top`.",
        "For balanced parentheses, push opening brackets and match closing brackets against the top of a char stack."
      ],
      "explanation": [
        {
          "line": "if (top == MAX - 1)",
          "note": "Prevents writing past the end of the fixed-size array (stack overflow)."
        },
        {
          "line": "if (top == -1)",
          "note": "Prevents popping or peeking from an empty stack (stack underflow)."
        },
        {
          "line": "for (int i = top; i >= 0; i--)",
          "note": "Prints elements in LIFO order from top to bottom."
        },
        {
          "line": "return t == -1;",
          "note": "The expression is balanced only if no unmatched opening brackets remain."
        }
      ],
      "dryRun": [
        {
          "step": "Push 10, 20, 30, 40, 50",
          "detail": "`top` moves from `-1` to `4`; array holds `[10, 20, 30, 40, 50]`."
        },
        {
          "step": "Push 60",
          "detail": "`top == 4 == MAX - 1`, so overflow is reported."
        },
        {
          "step": "Pop twice",
          "detail": "Removes `50` then `40`; `top` becomes `2`, stack is `30 20 10`."
        },
        {
          "step": "isBalanced checks",
          "detail": "`{[()]}` empties the char stack (`Yes`); `([)]` mismatches `]` with `(` (`No`)."
        }
      ],
      "timeComplexity": "Push, Pop, Peek: O(1), Display: O(n), isBalanced: O(n), Space: O(n)"
    },
    "stlGuide": {
      "problem": "Use C++ STL `std::stack` to perform LIFO operations and reverse a string.",
      "approach": [
        "Include `<stack>` and declare `stack<int> st;`.",
        "Call `push()` to add elements, `top()` to read the top, and `pop()` to remove it.",
        "Push every character of a string onto `stack<char>` and pop them out to print it in reverse."
      ],
      "explanation": [
        {
          "line": "stack<int> st;",
          "note": "Declares an STL stack backed by `std::deque<int>` by default."
        },
        {
          "line": "cout << st.top() << \" \"; st.pop();",
          "note": "In C++ STL, `pop()` returns `void`, so always read `top()` before calling `pop()`."
        },
        {
          "line": "while (!st.empty())",
          "note": "Safe loop guard that prevents reading `top()` on an empty stack."
        }
      ],
      "dryRun": [
        {
          "step": "Push 10, 20, 30",
          "detail": "`size()` is 3 and `top()` is 30."
        },
        {
          "step": "Drain stack",
          "detail": "Prints `30 20 10` in LIFO order."
        },
        {
          "step": "Reverse \"HELLO\"",
          "detail": "Pushes H, E, L, L, O and pops O, L, L, E, H -> `OLLEH`."
        }
      ],
      "timeComplexity": "push, pop, top, size, empty: O(1), String reverse: O(n)"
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
        "why": "Initializes empty buffer (`cap=4`) or linked `top = nullptr`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1)*",
        "worst": "O(n)",
        "space": "O(1)*",
        "why": "`push` is `O(1)` amortized; resizing a full dynamic array copies `n` elements (`O(n)` worst-case). Linked-list stack is `O(1)` worst-case."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Not directly supported; requires popping into a temporary stack and restoring."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "`top()` is `O(1)`, but reaching an arbitrary depth `k` takes `O(k)` pops and restores."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Updating `top` is `O(1)`; updating an interior value pops into a temp stack and restores."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "`pop()` is `O(1)`; deleting an arbitrary interior item takes `O(n)` via a temp stack."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Must pop every element to inspect it and push back to preserve the stack (array helper reads `data[]` in `O(1)` extra space)."
      }
    ],
    "note": "`*` marks amortized complexity for dynamic-array-backed stacks (including `std::stack` backed by `std::vector`). With default `std::deque` backing, `std::stack::push` is `O(1)` without copying old elements."
  },
  "practicalUses": {
    "realWorld": [
      "Function call stack & exception unwinding in virtually every programming language",
      "Undo/Redo stacks in text editors, IDEs, and design tools",
      "Browser Back/Forward history navigation",
      "Syntax checking & code formatting in compilers and linters"
    ],
    "programming": [
      "Converting recursion to iteration (explicit DFS stack)",
      "Evaluating postfix (RPN) and infix arithmetic expressions",
      "Memory management (automatic stack-frame allocation)"
    ],
    "competitive": [
      "Monotonic stacks (#48) for Next Greater Element & Largest Rectangle in Histogram",
      "Balanced parentheses / expression validation",
      "Min Stack / Max Stack augmenting each push with current extremum"
    ],
    "interviews": [
      "Valid Parentheses & Longest Valid Parentheses",
      "Implement Queue using Two Stacks (amortized `O(1)`)",
      "Min Stack in `O(1)` time per operation",
      "Evaluate Reverse Polish Notation"
    ],
    "algorithms": [
      "Depth-First Search (iterative DFS)",
      "Shunting-Yard Algorithm (infix to postfix)",
      "Tarjan's Strongly Connected Components"
    ],
    "problems": [
      "LeetCode 20 — Valid Parentheses",
      "LeetCode 155 — Min Stack",
      "LeetCode 232 — Implement Queue using Stacks",
      "LeetCode 84 — Largest Rectangle in Histogram"
    ]
  }
});
