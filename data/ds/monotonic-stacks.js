window.DSA_REGISTER_DS({
  "id": "monotonic-stacks",
  "num": 48,
  "category": "E",
  "title": "Monotonic Stacks",
  "shortDesc": "A stack that maintains elements in strictly increasing or decreasing order, solving Next Greater/Smaller problems in O(n).",
  "parentRelationship": "Specialized invariant-enforcing wrapper around a **Stack** (#10) / **Dynamic Array** (#2). Companion to **Monotonic Queues** (#49).",
  "tags": [
    "Stack",
    "Monotonic",
    "Amortized O(1)",
    "Next Greater Element",
    "Histogram"
  ],
  "intro": {
    "what": "A Monotonic Stack is a LIFO stack whose elements from bottom to top always remain strictly sorted — either **monotonically increasing** (`bottom < ... < top`) or **monotonically decreasing** (`bottom > ... > top`). On every push, elements violating the order are popped before inserting the new value.",
    "purpose": "To discard dominated candidates permanently so each element's nearest greater or smaller neighbor can be found in **amortized O(1)** per element (`O(n)` total).",
    "whyDeveloped": "Naive Next Greater Element, Daily Temperatures, and Largest Rectangle in Histogram require `O(n²)` nested loops. Observing that once a taller bar arrives, shorter earlier bars can never be the answer again lets a monotonic stack eliminate redundant comparisons.",
    "problemSolved": "Finds the Next Greater, Previous Greater, Next Smaller, or Previous Smaller element for every index in an array in a single linear pass.",
    "whereUsed": [
      "Stock span and daily temperature trend analysis",
      "Largest rectangle in histogram / maximal rectangle in binary matrices",
      "Trapping rain water (horizontal layer accumulation)",
      "Expression visibility and skyline/building-view problems"
    ],
    "whenToUse": [
      "You need the **nearest** greater/smaller element to the left or right for every item",
      "You want span widths bounded by smaller/larger barriers",
      "An element becomes permanently obsolete once a better candidate appears"
    ],
    "whenToAvoid": [
      "You need to keep **all** historical values in original insertion order (use a plain Stack)",
      "Queries require sliding-window expiration from the **front** (use a Monotonic Queue #49)",
      "Arbitrary random-access range queries (use Segment Tree / Sparse Table)"
    ]
  },
  "internalWorking": {
    "overview": "Backed by a contiguous `std::vector<int>`, the stack enforces its ordering invariant during `push(val)` via a `while` loop that pops every top element violating monotonicity. Because each element is pushed once and popped **at most once**, the total cost of `n` pushes is strictly `O(n)`.",
    "memoryLayout": "Elements sit contiguously from index `0` (bottom) to `size - 1` (top). Since values stay strictly sorted, an increasing stack even supports `O(log n)` binary search via `std::lower_bound`.",
    "organization": "In a **strictly increasing** stack, the bottom holds the smallest surviving candidate and the top holds the largest. In a **strictly decreasing** stack (used for Next Greater Element), popping reveals the exact first greater element arriving on the right.",
    "accessMechanism": "Normal access reads `top()` in `O(1)`. During NGE problems, the stack commonly stores **indices** rather than raw values so both distances (`i - st.top()`) and values (`arr[st.top()]`) are accessible.",
    "properties": [
      "Maintains strict monotonic order from bottom to top after every operation",
      "Every element is pushed **once** and popped **at most once** → amortized **`O(1)`** push",
      "Strictly increasing stack finds **Previous/Next Smaller**; strictly decreasing stack finds **Previous/Next Greater**",
      "Deleting an element never breaks monotonicity; pushing can cascade up to `O(n)` pops in a single step",
      "Use `<` vs `<=` carefully to handle duplicate values without double-counting subarrays"
    ],
    "allocation": "Contiguous heap buffer via `std::vector<int>` (doubling growth). Peak space is `O(n)`.",
    "pointersRefs": "Zero per-node pointers; integer indices work best in competitive programming when tracking original positions.",
    "diagram": "  Increasing Stack (bottom -> top):\n    Push 10, 20, 30, 40, 50  =>  [10, 20, 30, 40, 50]\n    Push 25:\n      50 >= 25 -> pop 50\n      40 >= 25 -> pop 40\n      35 >= 25 -> pop 35  (after 30->35 & delete 20)\n      10 <  25 -> stop! push 25\n    Result: [10, 25]\n\n  NGE on {4, 5, 2, 10, 8} (decreasing index stack):\n    5 pops 4  => NGE[4]=5\n    10 pops 2, 5 => NGE[2]=10, NGE[5]=10\n    Result: [5, 10, 10, -1, -1]"
  },
  "crud": {
    "create": {
      "summary": "`push(val)` pops all violating elements from the top before appending `val` to restore monotonicity.",
      "details": [
        "Increasing mode pops while `data.back() >= val`",
        "Decreasing mode pops while `data.back() <= val`",
        "Returns the count of evicted elements; amortized `O(1)` across a sequence of pushes"
      ]
    },
    "read": {
      "summary": "Read `top()` in `O(1)` and search surviving elements (`O(log n)` binary search when increasing).",
      "details": [
        "`top()` throws `std::underflow_error` if empty",
        "`search(val)` uses `std::lower_bound` on increasing stacks for `O(log n)` lookup",
        "`nextGreaterElement(arr)` demonstrates the canonical `O(n)` read-pattern returning the NGE array"
      ]
    },
    "update": {
      "summary": "Modifying an interior element can violate monotonicity, so our implementation replaces it in a snapshot and replays pushes to restore the invariant.",
      "details": [
        "`update(oldVal, newVal)` finds `oldVal`, replaces it in a copy, clears `data`, and re-pushes each element in order",
        "Preserves exact monotonic validity even when `newVal` is much smaller or larger than neighbors",
        "Note: previously evicted elements are permanently gone and cannot reappear"
      ]
    },
    "deleteOp": {
      "summary": "`pop()` removes the top in `O(1)`; removing an interior value preserves sorted order automatically.",
      "details": [
        "`pop()` discards the top element in `O(1)`",
        "`deleteValue(val)` locates and erases the value — removing an item from a sorted sequence never breaks monotonicity"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize MonotonicStack(increasing=true)",
        "state": "Stack [bottom->top]: {}"
      },
      {
        "step": "2",
        "operation": "push(10), push(20), push(30), push(40), push(50)",
        "state": "Stack: {10, 20, 30, 40, 50}"
      },
      {
        "step": "3",
        "operation": "top(); search(30)",
        "state": "top()=50, search(30)=index 2"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "Stack: {10, 20, 35, 40, 50}"
      },
      {
        "step": "5",
        "operation": "deleteValue(20)",
        "state": "Stack: {10, 35, 40, 50}"
      },
      {
        "step": "6",
        "operation": "push(25)",
        "state": "Popped 50, 40, 35 (3 items) -> Stack: {10, 25}"
      }
    ],
    "specialCases": {
      "summary": "Monotonic stacks are destructive by design: evicted elements are discarded to preserve `O(n)` total runtime.",
      "limitations": [
        {
          "title": "Single Push Can Cost O(n) Worst-Case",
          "explanation": "Pushing a new minimum into a size-`n` increasing stack pops all `n` elements at once.",
          "workaround": "For overall loops, total pops across all pushes cannot exceed total pushes, so amortized cost stays `O(1)`. Never rely on hard real-time `O(1)` per single push.",
          "complexity": "O(1) amortized / O(n) worst"
        },
        {
          "title": "Evicted Elements Cannot Be Recovered on Update/Delete",
          "explanation": "If you update or delete a dominant element, values it previously evicted are already discarded.",
          "workaround": "Maintain the raw source array alongside the stack if full arbitrary updates/deletes are needed.",
          "complexity": "O(n) rebuild"
        },
        {
          "title": "Duplicate Handling (`<` vs `<=`)",
          "explanation": "In sum-of-subarray-minimums style problems, using strict `<` on both left and right passes double-counts equal elements.",
          "workaround": "Use strict `<` on one side (e.g., Previous Less) and non-strict `<=` on the other (Next Less) so every duplicate claims a unique range.",
          "complexity": "O(n)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nconst int MAXN = 100;\nint st[MAXN];\nint topIdx = -1;\n\nbool isEmpty() {\n    return topIdx == -1;\n}\n\nvoid pushVal(int x) {\n    st[++topIdx] = x;\n}\n\nint popVal() {\n    return st[topIdx--];\n}\n\nint peekVal() {\n    return st[topIdx];\n}\n\nvoid pushIncreasing(int x) {\n    while (!isEmpty() && peekVal() >= x) {\n        popVal();\n    }\n    pushVal(x);\n}\n\nvoid nextGreaterElement(int arr[], int n, int nge[]) {\n    int idxSt[MAXN];\n    int top = -1;\n\n    for (int i = 0; i < n; i++) nge[i] = -1;\n\n    for (int i = 0; i < n; i++) {\n        while (top != -1 && arr[idxSt[top]] < arr[i]) {\n            nge[idxSt[top]] = arr[i];\n            top--;\n        }\n        idxSt[++top] = i;\n    }\n}\n\nint main() {\n    int seq[] = {10, 20, 30, 40, 25};\n    for (int i = 0; i < 5; i++) pushIncreasing(seq[i]);\n\n    cout << \"Increasing Monotonic Stack: \";\n    for (int i = 0; i <= topIdx; i++) cout << st[i] << \" \";\n    cout << endl;\n\n    int arr[] = {4, 5, 2, 10, 8};\n    int n = 5;\n    int nge[MAXN];\n    nextGreaterElement(arr, n, nge);\n\n    cout << \"Array: \";\n    for (int i = 0; i < n; i++) cout << arr[i] << \" \";\n    cout << \"\\nNGE  : \";\n    for (int i = 0; i < n; i++) cout << nge[i] << \" \";\n    cout << endl;\n    return 0;\n}",
    "scratchOutput": "Increasing Monotonic Stack: 10 20 25 \nArray: 4 5 2 10 8 \nNGE  : 5 10 10 -1 -1 ",
    "codeSections": [
      {
        "title": "Array Stack Helpers",
        "explanation": "Simple fixed-array stack (`st[]`, `topIdx`) with `isEmpty`, `pushVal`, `popVal`, and `peekVal`."
      },
      {
        "title": "pushIncreasing(x)",
        "explanation": "Pops all elements `>= x` before pushing so the stack stays strictly increasing from bottom to top."
      },
      {
        "title": "nextGreaterElement(arr, n, nge)",
        "explanation": "Stores indices in a decreasing stack; whenever `arr[i]` is larger than the top index's value, it records `arr[i]` as the NGE."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::stack<int>",
    "stlNote": "C++17 STL does not ship a dedicated monotonic stack class, so engineers pair `std::stack<int>` with a 2-line `while` loop right before `st.push(...)`.",
    "stlCode": "#include <iostream>\n#include <stack>\n#include <vector>\nusing namespace std;\n\nvector<int> nextGreaterElement(vector<int> arr) {\n    int n = (int)arr.size();\n    vector<int> nge(n, -1);\n    stack<int> st; // stores indices\n\n    for (int i = 0; i < n; i++) {\n        while (!st.empty() && arr[st.top()] < arr[i]) {\n            nge[st.top()] = arr[i];\n            st.pop();\n        }\n        st.push(i);\n    }\n    return nge;\n}\n\nint main() {\n    vector<int> arr = {2, 1, 2, 4, 3};\n    vector<int> nge = nextGreaterElement(arr);\n\n    cout << \"NGE({2,1,2,4,3}): \";\n    for (int i = 0; i < (int)nge.size(); i++) {\n        cout << nge[i] << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
    "stlOutput": "NGE({2,1,2,4,3}): 4 2 4 -1 -1 ",
    "stlHighlights": [
      {
        "aspect": "Underlying container",
        "detail": "`std::stack<int>` defaults to `std::deque<int>`; passing `std::vector<int>` as the second template argument improves cache locality."
      },
      {
        "aspect": "No iteration/search",
        "detail": "`std::stack` hides iterators and random access — only `top()`, `push()`, `pop()`, `empty()`, and `size()` are exposed."
      },
      {
        "aspect": "Popping return value",
        "detail": "`st.pop()` returns `void`; always read `st.top()` first before calling `st.pop()`."
      }
    ],
    "codeGuide": {
      "problem": "Maintain a stack in sorted (monotonic) order and solve the classic Next Greater Element problem in linear time.",
      "approach": [
        "Use a simple array stack with `topIdx` initialized to `-1`.",
        "For an increasing stack, pop while `top >= x` before pushing `x`.",
        "For Next Greater Element, initialize `nge[i] = -1` and store waiting indices on a decreasing stack.",
        "When a larger `arr[i]` arrives, pop smaller waiting indices and set their answer to `arr[i]`."
      ],
      "explanation": [
        {
          "line": "while (!isEmpty() && peekVal() >= x) popVal();",
          "note": "Removes larger/equal elements so the increasing invariant holds."
        },
        {
          "line": "while (top != -1 && arr[idxSt[top]] < arr[i])",
          "note": "Found the first greater element to the right for `idxSt[top]`."
        },
        {
          "line": "nge[idxSt[top]] = arr[i]; top--;",
          "note": "Records the answer and removes the resolved index."
        },
        {
          "line": "idxSt[++top] = i;",
          "note": "Index `i` now waits for its own next greater element."
        }
      ],
      "dryRun": [
        {
          "step": "i=0 (val 4)",
          "detail": "Stack empty -> push index 0 (4). Stack: [0]."
        },
        {
          "step": "i=1 (val 5)",
          "detail": "5 > 4 -> nge[0] = 5, pop 0. Push 1 (5). Stack: [1]."
        },
        {
          "step": "i=2 (val 2)",
          "detail": "2 < 5 -> push 2 (2). Stack: [1, 2]."
        },
        {
          "step": "i=3 (val 10)",
          "detail": "10 > 2 (nge[2]=10), 10 > 5 (nge[1]=10). Push 3 (10). Stack: [3]."
        },
        {
          "step": "i=4 (val 8)",
          "detail": "8 < 10 -> push 4 (8). End: nge = [5, 10, 10, -1, -1]."
        }
      ],
      "timeComplexity": "O(n) total time (each element is pushed and popped at most once) and O(n) space."
    },
    "stlGuide": {
      "problem": "Find the Next Greater Element to the right for every element in a vector using STL `std::stack<int>`.",
      "approach": [
        "Create `nge(n, -1)` and an empty `stack<int> st` to hold array indices.",
        "Scan `i` from `0` to `n - 1`.",
        "While `st` is not empty and `arr[st.top()] < arr[i]`, assign `nge[st.top()] = arr[i]` and pop.",
        "Push index `i` onto `st`."
      ],
      "explanation": [
        {
          "line": "vector<int> nge(n, -1);",
          "note": "Unresolved elements automatically keep `-1`."
        },
        {
          "line": "stack<int> st;",
          "note": "Stores indices so we can both compare values and fill `nge[idx]`."
        },
        {
          "line": "while (!st.empty() && arr[st.top()] < arr[i])",
          "note": "Resolves all smaller waiting elements in one pass."
        },
        {
          "line": "st.push(i);",
          "note": "Every index enters the stack exactly once."
        }
      ],
      "dryRun": [
        {
          "step": "i=0 (2), i=1 (1)",
          "detail": "Push 0, then 1 (since 1 < 2). Stack indices: [0, 1]."
        },
        {
          "step": "i=2 (2)",
          "detail": "2 > arr[1](1) -> nge[1]=2, pop 1. 2 is not > arr[0](2). Push 2. Stack: [0, 2]."
        },
        {
          "step": "i=3 (4)",
          "detail": "4 > arr[2](2) -> nge[2]=4, 4 > arr[0](2) -> nge[0]=4. Push 3."
        },
        {
          "step": "i=4 (3)",
          "detail": "3 < 4 -> push 4. Result: [4, 2, 4, -1, -1]."
        }
      ],
      "timeComplexity": "O(n) time and O(n) space."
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
        "why": "Initializes an empty underlying `std::vector<int>`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) amortized",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Each element is pushed once and popped at most once across `n` insertions; one push can trigger up to `n` pops."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Increasing stack supports binary search; decreasing mode scans linearly in the demo."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`top()` reads the last element of the vector directly."
      },
      {
        "op": "Updating",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(n)",
        "why": "Replacing an interior value replays pushes to guarantee the monotonic invariant holds."
      },
      {
        "op": "Deletion",
        "best": "O(1) pop",
        "avg": "O(1) pop / O(n) by val",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Top `pop()` is O(1); deleting an arbitrary value shifts vector elements left."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Scanning all surviving candidates bottom-to-top takes linear time."
      }
    ],
    "note": "In classic interview problems (NGE, Histogram, Rain Water), only `push`, `pop`, and `top` are used — yielding strict **`O(n)`** total runtime and **`O(n)`** space."
  },
  "practicalUses": {
    "realWorld": [
      "Stock trading dashboards computing span of consecutive days with lower prices",
      "Weather apps showing 'days until next warmer temperature'",
      "UI/layout engines computing skyline visibility and occlusion"
    ],
    "programming": [
      "Finding enclosing scopes/boundaries with minimum or maximum priority",
      "Lexicographically smallest subsequence extraction (remove K digits)",
      "Cartesian tree construction in O(n) linear time"
    ],
    "competitive": [
      "Largest Rectangle in Histogram & Maximal Rectangle in 2D grid",
      "Sum of Subarray Minimums / Ranges via contribution technique",
      "Circular array Next Greater Element (iterate `2*n` with `i % n`)"
    ],
    "interviews": [
      "Daily Temperatures, Next Greater Element I/II, Stock Span",
      "Largest Rectangle in Histogram (hard classic)",
      "Explaining why nested `while` inside `for` is still `O(n)` amortized"
    ],
    "algorithms": [
      "Next Greater / Smaller Element (NGE / NSE)",
      "Previous Greater / Smaller Element (PGE / PSE)",
      "Linear-Time Cartesian Tree Construction",
      "Contribution Technique for Subarray Min/Max Sums"
    ],
    "problems": [
      "LeetCode 496 — Next Greater Element I",
      "LeetCode 739 — Daily Temperatures",
      "LeetCode 84 — Largest Rectangle in Histogram",
      "LeetCode 42 — Trapping Rain Water",
      "LeetCode 907 — Sum of Subarray Minimums"
    ]
  }
});
