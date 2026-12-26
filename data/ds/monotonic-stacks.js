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
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <stdexcept>\n#include <vector>\n\n// Monotonic Stack built from scratch over a dynamic buffer.\n// Supports both INCREASING (bottom <= ... <= top) and DECREASING (bottom >= ... >= top).\nclass MonotonicStack {\nprivate:\n    std::vector<int> data;\n    bool increasing;\n\n    bool violates(int topVal, int incoming) const {\n        if (increasing) return topVal >= incoming; // strict increasing bottom->top\n        return topVal <= incoming;                 // strict decreasing bottom->top\n    }\n\npublic:\n    explicit MonotonicStack(bool isIncreasing = true) : increasing(isIncreasing) {}\n\n    bool empty() const { return data.empty(); }\n    std::size_t size() const { return data.size(); }\n\n    // CREATE: push value while popping any elements that violate monotonicity\n    int push(int val) {\n        int popped = 0;\n        while (!data.empty() && violates(data.back(), val)) {\n            data.pop_back();\n            ++popped;\n        }\n        data.push_back(val);\n        return popped;\n    }\n\n    // READ: peek top element\n    int top() const {\n        if (data.empty()) throw std::underflow_error(\"MonotonicStack is empty\");\n        return data.back();\n    }\n\n    // READ: search for a value (O(n) linear scan, or binary search because sorted!)\n    int search(int val) const {\n        if (increasing) {\n            std::vector<int>::const_iterator it = std::lower_bound(data.begin(), data.end(), val);\n            if (it != data.end() && *it == val) return static_cast<int>(it - data.begin());\n        } else {\n            for (std::size_t i = 0; i < data.size(); ++i) {\n                if (data[i] == val) return static_cast<int>(i);\n            }\n        }\n        return -1;\n    }\n\n    // UPDATE: replace oldVal with newVal and restore monotonic invariant by rebuilding\n    bool update(int oldVal, int newVal) {\n        int idx = search(oldVal);\n        if (idx == -1) return false;\n        std::vector<int> snapshot = data;\n        snapshot[idx] = newVal;\n        data.clear();\n        for (std::size_t i = 0; i < snapshot.size(); ++i) {\n            push(snapshot[i]);\n        }\n        return true;\n    }\n\n    // DELETE: pop top element\n    bool pop() {\n        if (data.empty()) return false;\n        data.pop_back();\n        return true;\n    }\n\n    // DELETE (workaround): remove arbitrary value by keeping remaining monotonic order\n    bool deleteValue(int val) {\n        int idx = search(val);\n        if (idx == -1) return false;\n        data.erase(data.begin() + idx);\n        return true; // Removing an element never breaks sorted monotonicity!\n    }\n\n    void display(const char* label) const {\n        std::cout << \"  \" << label << \" [bottom -> top]: {\";\n        for (std::size_t i = 0; i < data.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << data[i];\n        }\n        std::cout << \"}\\n\";\n    }\n};\n\n// Classic application: Next Greater Element to the right in O(n) using a Decreasing Stack\nstd::vector<int> nextGreaterElement(const std::vector<int>& arr) {\n    std::vector<int> ans(arr.size(), -1);\n    std::vector<int> idxStack; // stores indices with strictly decreasing values\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        while (!idxStack.empty() && arr[idxStack.back()] < arr[i]) {\n            ans[idxStack.back()] = arr[i];\n            idxStack.pop_back();\n        }\n        idxStack.push_back(static_cast<int>(i));\n    }\n    return ans;\n}\n\nint main() {\n    MonotonicStack ms(true); // Strictly increasing bottom -> top\n    std::cout << \"=== Monotonic Stack CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): empty=\" << (ms.empty() ? \"true\" : \"false\") << \"\\n\";\n\n    // Step 2: Insert 10, 20, 30, 40, 50\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) ms.push(vals[i]);\n    std::cout << \"\\nStep 2 (After pushing 10..50 into Increasing Stack):\\n\";\n    ms.display(\"Stack\");\n\n    // Step 3: Read / Top / Binary Search\n    std::cout << \"\\nStep 3 (Read/Search):\\n\";\n    std::cout << \"  top(): \" << ms.top() << \"\\n\";\n    std::cout << \"  search(30): index \" << ms.search(30) << \"\\n\";\n\n    // Step 4: Update 30 -> 35 (preserves strict increasing order)\n    ms.update(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    ms.display(\"Stack\");\n\n    // Step 5: Delete 20\n    ms.deleteValue(20);\n    std::cout << \"\\nStep 5 (After Delete 20):\\n\";\n    ms.display(\"Stack\");\n\n    // Step 6: Push 25 (triggers pops of 50, 40, 35 to maintain monotonicity!)\n    int popped = ms.push(25);\n    std::cout << \"\\nStep 6 (Push 25 -> popped \" << popped << \" elements to keep invariant):\\n\";\n    ms.display(\"Stack\");\n\n    // Classic NGE Demo\n    std::vector<int> nums = {4, 5, 2, 10, 8};\n    std::vector<int> nge = nextGreaterElement(nums);\n    std::cout << \"\\nClassic Next Greater Element Demo:\\n  Input: \";\n    for (std::size_t i = 0; i < nums.size(); ++i) std::cout << nums[i] << \" \";\n    std::cout << \"\\n  NGE:   \";\n    for (std::size_t i = 0; i < nge.size(); ++i) std::cout << nge[i] << \" \";\n    std::cout << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== Monotonic Stack CRUD Demo ===\nStep 1 (Empty): empty=true\n\nStep 2 (After pushing 10..50 into Increasing Stack):\n  Stack [bottom -> top]: {10, 20, 30, 40, 50}\n\nStep 3 (Read/Search):\n  top(): 50\n  search(30): index 2\n\nStep 4 (After Update 30 -> 35):\n  Stack [bottom -> top]: {10, 20, 35, 40, 50}\n\nStep 5 (After Delete 20):\n  Stack [bottom -> top]: {10, 35, 40, 50}\n\nStep 6 (Push 25 -> popped 3 elements to keep invariant):\n  Stack [bottom -> top]: {10, 25}\n\nClassic Next Greater Element Demo:\n  Input: 4 5 2 10 8 \n  NGE:   5 10 10 -1 -1",
    "codeSections": [
      {
        "title": "push(val) & violates()",
        "explanation": "Maintains strict increasing (`top >= val`) or strict decreasing (`top <= val`) order by popping violating tops before inserting `val`."
      },
      {
        "title": "search / update / deleteValue",
        "explanation": "Uses binary search on increasing stacks, replays pushes on `update` to preserve the invariant, and erases cleanly on `deleteValue`."
      },
      {
        "title": "nextGreaterElement(arr)",
        "explanation": "Stores **indices** in a decreasing monotonic stack; when `arr[i]` exceeds `arr[top]`, `arr[i]` is the exact Next Greater Element for `top`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::stack<int>",
    "stlNote": "C++17 STL does not ship a dedicated monotonic stack class, so engineers pair `std::stack<int>` with a 2-line `while` loop right before `st.push(...)`.",
    "stlCode": "#include <iostream>\n#include <stack>\n#include <vector>\n\nstd::vector<int> nextGreaterElementSTL(const std::vector<int>& arr) {\n    std::vector<int> ans(arr.size(), -1);\n    std::stack<int> st; // stores indices; values strictly decreasing bottom -> top\n    for (std::size_t i = 0; i < arr.size(); ++i) {\n        while (!st.empty() && arr[st.top()] < arr[i]) {\n            ans[st.top()] = arr[i];\n            st.pop();\n        }\n        st.push(static_cast<int>(i));\n    }\n    return ans;\n}\n\nint main() {\n    std::stack<int> incStack;\n    int vals[] = {10, 20, 30, 40, 50, 25};\n    for (int i = 0; i < 6; ++i) {\n        while (!incStack.empty() && incStack.top() >= vals[i]) {\n            incStack.pop();\n        }\n        incStack.push(vals[i]);\n    }\n    std::cout << \"STL std::stack Increasing top after pushing 10,20,30,40,50,25: \"\n              << incStack.top() << \" (size=\" << incStack.size() << \")\\n\";\n\n    std::vector<int> nums = {2, 1, 2, 4, 3};\n    std::vector<int> nge = nextGreaterElementSTL(nums);\n    std::cout << \"NGE({2,1,2,4,3}): \";\n    for (std::size_t i = 0; i < nge.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << nge[i];\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "STL std::stack Increasing top after pushing 10,20,30,40,50,25: 25 (size=3)\nNGE({2,1,2,4,3}): 4, 2, 4, -1, -1",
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
