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
    "scratchCode": "#include <iostream>\n#include <stdexcept>\n\nclass Stack {\nprivate:\n    int* data;\n    int topIdx;   // -1 when empty\n    int cap;\n\n    void grow() {\n        int newCap = cap * 2;\n        int* next = new int[newCap];\n        for (int i = 0; i <= topIdx; ++i) {\n            next[i] = data[i];\n        }\n        delete[] data;\n        data = next;\n        cap = newCap;\n    }\n\npublic:\n    explicit Stack(int initialCap = 4)\n        : data(nullptr), topIdx(-1), cap(initialCap > 0 ? initialCap : 4) {\n        data = new int[cap];\n    }\n\n    Stack(const Stack&) = delete;\n    Stack& operator=(const Stack&) = delete;\n\n    ~Stack() {\n        delete[] data;\n    }\n\n    bool empty() const { return topIdx == -1; }\n    int size() const { return topIdx + 1; }\n    int capacity() const { return cap; }\n\n    // CREATE: Push onto top - O(1) amortized\n    void push(int val) {\n        if (topIdx + 1 == cap) {\n            grow();\n        }\n        data[++topIdx] = val;\n    }\n\n    // READ: Peek top element - O(1)\n    int top() const {\n        if (empty()) {\n            throw std::underflow_error(\"top(): stack is empty\");\n        }\n        return data[topIdx];\n    }\n\n    // DELETE: Pop top element - O(1)\n    int pop() {\n        if (empty()) {\n            throw std::underflow_error(\"pop(): stack is empty\");\n        }\n        return data[topIdx--];\n    }\n\n    // --- Auxiliary CRUD helpers preserving LIFO discipline (O(n) time & space) ---\n\n    // READ: Distance from top (0 = top), or -1 if not found - O(n)\n    int searchFromTop(int target) {\n        Stack temp(cap);\n        int dist = 0;\n        int found = -1;\n\n        while (!empty()) {\n            int val = pop();\n            temp.push(val);\n            if (val == target && found == -1) {\n                found = dist;\n                break;\n            }\n            ++dist;\n        }\n        while (!temp.empty()) {\n            push(temp.pop());\n        }\n        return found;\n    }\n\n    // UPDATE: Replace top occurrence matching oldVal -> newVal - O(n)\n    bool updateValue(int oldVal, int newVal) {\n        Stack temp(cap);\n        bool updated = false;\n\n        while (!empty()) {\n            int val = pop();\n            if (val == oldVal && !updated) {\n                temp.push(newVal);\n                updated = true;\n                break;\n            }\n            temp.push(val);\n        }\n        while (!temp.empty()) {\n            push(temp.pop());\n        }\n        return updated;\n    }\n\n    // DELETE: Remove first (top-most) occurrence matching val - O(n)\n    bool deleteValue(int target) {\n        Stack temp(cap);\n        bool removed = false;\n\n        while (!empty()) {\n            int val = pop();\n            if (val == target && !removed) {\n                removed = true;\n                break;\n            }\n            temp.push(val);\n        }\n        while (!temp.empty()) {\n            push(temp.pop());\n        }\n        return removed;\n    }\n\n    // READ: Display from bottom to top without losing elements\n    void display() const {\n        if (empty()) {\n            std::cout << \"[empty]\\n\";\n            return;\n        }\n        std::cout << \"[bottom] \";\n        for (int i = 0; i <= topIdx; ++i) {\n            std::cout << data[i];\n            if (i < topIdx) std::cout << \" | \";\n        }\n        std::cout << \" [top=\" << data[topIdx] << \", size=\" << size() << \"]\\n\";\n    }\n};\n\nint main() {\n    Stack st;\n\n    std::cout << \"Initial: \";\n    st.display();\n\n    // CREATE: push 10..50 (triggers dynamic resize from cap=4 -> cap=8)\n    st.push(10);\n    st.push(20);\n    st.push(30);\n    st.push(40);\n    st.push(50);\n    std::cout << \"After push(10..50): \";\n    st.display();\n    std::cout << \"Capacity after resize: \" << st.capacity() << \"\\n\";\n\n    // READ\n    std::cout << \"top() -> \" << st.top() << \"\\n\";\n    std::cout << \"searchFromTop(30) -> distance \" << st.searchFromTop(30) << \"\\n\";\n    std::cout << \"searchFromTop(99) -> \" << st.searchFromTop(99) << \"\\n\";\n\n    // UPDATE (via temporary stack, preserving LIFO order)\n    st.updateValue(30, 35);\n    std::cout << \"After updateValue(30, 35): \";\n    st.display();\n\n    // DELETE (arbitrary element via temporary stack)\n    st.deleteValue(20);\n    std::cout << \"After deleteValue(20): \";\n    st.display();\n\n    // Native O(1) pop\n    int popped = st.pop();\n    std::cout << \"pop() -> \" << popped << \", remaining: \";\n    st.display();\n\n    // Underflow protection check\n    Stack emptySt;\n    try {\n        emptySt.pop();\n    } catch (const std::underflow_error& e) {\n        std::cout << \"Caught underflow: \" << e.what() << \"\\n\";\n    }\n\n    return 0;\n}\n",
    "scratchOutput": "Initial: [empty]\nAfter push(10..50): [bottom] 10 | 20 | 30 | 40 | 50 [top=50, size=5]\nCapacity after resize: 8\ntop() -> 50\nsearchFromTop(30) -> distance 2\nsearchFromTop(99) -> -1\nAfter updateValue(30, 35): [bottom] 10 | 20 | 35 | 40 | 50 [top=50, size=5]\nAfter deleteValue(20): [bottom] 10 | 35 | 40 | 50 [top=50, size=4]\npop() -> 50, remaining: [bottom] 10 | 35 | 40 [top=40, size=3]\nCaught underflow: pop(): stack is empty",
    "codeSections": [
      {
        "title": "Dynamic Array + Doubling grow()",
        "explanation": "Starts with capacity 4 and doubles whenever `topIdx + 1 == cap`, demonstrating exact reallocation behavior (`cap=4 -> 8` on the 5th push)."
      },
      {
        "title": "Guarded pop() & top()",
        "explanation": "Throws `std::underflow_error` on empty access instead of reading out-of-bounds memory like `data[-1]`."
      },
      {
        "title": "Auxiliary-Stack CRUD Helpers",
        "explanation": "`searchFromTop`, `updateValue`, and `deleteValue` honor strict LIFO access by only calling `push()`/`pop()`, unloading to `temp` and restoring exact order."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::stack<T>",
    "stlNote": "Defined in `<stack>`, `std::stack<T>` is a **container adapter** wrapping `std::deque<T>` by default (you can substitute `std::vector<T>` or `std::list<T>` as the second template parameter). Notice `pop()` returns `void` in C++ STL for exception safety — always call `top()` before `pop()`!",
    "stlCode": "#include <iostream>\n#include <stack>\n#include <vector>\n\nvoid printStack(std::stack<int> st) {\n    // Passed by value so the caller's stack is preserved\n    if (st.empty()) {\n        std::cout << \"[empty]\\n\";\n        return;\n    }\n    std::vector<int> items;\n    while (!st.empty()) {\n        items.push_back(st.top());\n        st.pop();\n    }\n    std::cout << \"[bottom] \";\n    for (int i = static_cast<int>(items.size()) - 1; i >= 0; --i) {\n        std::cout << items[i];\n        if (i > 0) std::cout << \" | \";\n    }\n    std::cout << \" [top=\" << items.front() << \", size=\" << items.size() << \"]\\n\";\n}\n\nbool updateStackValue(std::stack<int>& st, int oldVal, int newVal) {\n    std::stack<int> temp;\n    bool updated = false;\n    while (!st.empty()) {\n        int val = st.top();\n        st.pop();\n        if (val == oldVal && !updated) {\n            temp.push(newVal);\n            updated = true;\n            break;\n        }\n        temp.push(val);\n    }\n    while (!temp.empty()) {\n        st.push(temp.top());\n        temp.pop();\n    }\n    return updated;\n}\n\nbool deleteStackValue(std::stack<int>& st, int target) {\n    std::stack<int> temp;\n    bool removed = false;\n    while (!st.empty()) {\n        int val = st.top();\n        st.pop();\n        if (val == target && !removed) {\n            removed = true;\n            break;\n        }\n        temp.push(val);\n    }\n    while (!temp.empty()) {\n        st.push(temp.top());\n        temp.pop();\n    }\n    return removed;\n}\n\nint main() {\n    std::stack<int> st;\n\n    // CREATE\n    for (int x : {10, 20, 30, 40, 50}) {\n        st.push(x);\n    }\n    std::cout << \"After push(10..50): \";\n    printStack(st);\n\n    // READ\n    std::cout << \"top() -> \" << st.top() << \", size() -> \" << st.size() << \"\\n\";\n\n    // UPDATE (using auxiliary stack)\n    updateStackValue(st, 30, 35);\n    std::cout << \"After update(30 -> 35): \";\n    printStack(st);\n\n    // DELETE (arbitrary element using auxiliary stack)\n    deleteStackValue(st, 20);\n    std::cout << \"After delete(20): \";\n    printStack(st);\n\n    // Native O(1) pop\n    st.pop();\n    std::cout << \"After pop(): \";\n    printStack(st);\n\n    // Underlying container note: std::stack<int> defaults to std::deque<int>\n    std::stack<int, std::vector<int>> vecStack;\n    vecStack.emplace(100);\n    vecStack.emplace(200);\n    std::cout << \"vector-backed stack top() -> \" << vecStack.top() << \"\\n\";\n\n    return 0;\n}\n",
    "stlOutput": "After push(10..50): [bottom] 10 | 20 | 30 | 40 | 50 [top=50, size=5]\ntop() -> 50, size() -> 5\nAfter update(30 -> 35): [bottom] 10 | 20 | 35 | 40 | 50 [top=50, size=5]\nAfter delete(20): [bottom] 10 | 35 | 40 | 50 [top=50, size=4]\nAfter pop(): [bottom] 10 | 35 | 40 [top=40, size=3]\nvector-backed stack top() -> 200",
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
    ]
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
