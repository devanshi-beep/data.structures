window.DSA_REGISTER_DS({
  "id": "multisets",
  "num": 21,
  "category": "B",
  "title": "Multisets",
  "shortDesc": "Set-like container that permits duplicate elements (a bag), tracking multiplicity with frequency counts or duplicate nodes, supporting single vs bulk deletion.",
  "parentRelationship": "Duplicate-allowing counterpart to `Hash Sets` (#17) / `Ordered Sets` (#51). In C++17 STL, `std::multiset` (`<set>`) is a **sorted Red-Black Tree** (`O(log n)`), while `std::unordered_multiset` (`<unordered_set>`) is its **hash-based sibling** (`O(1)` average).",
  "tags": [
    "Duplicates Allowed",
    "Bag",
    "Frequency Count",
    "equal_range",
    "C++17"
  ],
  "intro": {
    "what": "A Multiset (also called a **bag**) stores elements where **duplicates are allowed and counted**. Every copy of a value is preserved, so inserting `20` twice yields `size() == 2` and `count(20) == 2`. Sorted multisets (`std::multiset`) also keep all duplicates adjacent in non-decreasing order.",
    "purpose": "To maintain a dynamic collection with duplicates where you frequently insert, delete one occurrence, query minimum/maximum (`*begin()`, `*rbegin()`), or test counts and range bounds.",
    "whyDeveloped": "Regular sets discard duplicates, while sorting an array after every insert/delete is `O(n log n)`. Multisets maintain duplicates dynamically in `O(log n)` (sorted tree) or `O(1)` average (hash table).",
    "problemSolved": "Ideal for sliding-window medians/min/max, dynamic leaderboards with tied scores, and job queues needing arbitrary middle deletions (which `std::priority_queue` cannot do!).",
    "whereUsed": [
      "Sliding window maximum/minimum/median with dynamic removals",
      "Order books and auction systems holding identical bid/ask prices",
      "Inventory/bag accounting systems tracking item multiplicities",
      "Task schedulers supporting cancellation of arbitrary duplicate priorities"
    ],
    "whenToUse": [
      "Duplicates matter and must be kept individually or counted",
      "You need sorted order, min/max, `lower_bound`, AND arbitrary element deletion (`std::multiset`)",
      "You need `O(1)` average duplicate membership/count without ordering (`std::unordered_multiset`)"
    ],
    "whenToAvoid": [
      "Duplicates should be rejected (use `set` or `unordered_set`)",
      "You only ever need to pop the max/min without deleting middle items (`std::priority_queue` has lower overhead)",
      "You need `k`-th smallest element in `O(log n)` (`std::multiset` cannot do random-access order statistics)"
    ]
  },
  "internalWorking": {
    "overview": "Our custom scratch implementation stores each **distinct key** inside a BST node alongside an integer **`freq` (multiplicity)** counter — super compact when duplicates are common! C++17's `std::multiset` instead inserts each duplicate as a separate node inside a **Red-Black Tree**, while `std::unordered_multiset` groups identical keys inside the same hash bucket.",
    "memoryLayout": "Frequency-counted BST: each `Node` holds `{key, freq, left*, right*}`, using `O(distinct)` memory instead of `O(total)`. STL `std::multiset` allocates one Red-Black Tree node per inserted copy.",
    "organization": "Keys are ordered ascending (`left < node < right`). Logical traversal emits `node->key` exactly `node->freq` times. `totalSize` tracks total elements including duplicates; `distinctSize` tracks unique keys.",
    "accessMechanism": "Walk the BST comparing `key` to find its node (`count(k) = node->freq`). Minimum is the leftmost node; maximum is the rightmost node.",
    "properties": [
      "**Duplicates preserved**: `insert(x)` never rejects `x`.",
      "**Critical deletion trap**: `ms.erase(20)` removes **ALL** copies of `20`, whereas `ms.erase(ms.find(20))` removes **ONLY ONE** copy!",
      "**Min & Max in `O(1)` amortized**: `*ms.begin()` and `*ms.rbegin()` work cleanly in `std::multiset`.",
      "**Immutable keys**: Update by removing one copy of `oldVal` and inserting `newVal`."
    ],
    "allocation": "Frequency-counted BST allocates a node only for a newly seen distinct value; repeated values merely increment `freq`.",
    "pointersRefs": "In STL `std::multiset`, all iterators/references to non-erased elements stay valid across insertions and erasures.",
    "diagram": "Frequency-Counted BST MultiSet\n\n             [30 (x1)]\n             /        \\\n       [10 (x1)]    [40 (x1)]\n            \\            \\\n         [20 (x2)]     [50 (x1)]\n\n  totalSize = 6, distinctSize = 5\n  Sorted view: { 10, 20, 20, 30, 40, 50 }\n  eraseOne(20) -> freq becomes 1  |  eraseAll(20) -> node deleted!"
  },
  "crud": {
    "create": {
      "summary": "Insert any value; increment its frequency counter if already present or allocate a new node with `freq = 1`.",
      "details": [
        "`totalSize` always increases by `1`.",
        "`distinctSize` increases by `1` only when the value was not previously in the set.",
        "Never rejects duplicates."
      ]
    },
    "read": {
      "summary": "Check presence (`contains`), multiplicity (`count`), min/max, or sorted range (`equal_range`).",
      "details": [
        "`count(x)` returns exact frequency (`0` if absent).",
        "`contains(x)` is equivalent to `count(x) > 0`.",
        "In `std::multiset`, `lower_bound(x)` / `upper_bound(x)` run in `O(log n)`."
      ]
    },
    "update": {
      "summary": "Replace one occurrence of `oldVal` with `newVal` by decrementing/removing `oldVal` and inserting `newVal`.",
      "details": [
        "Returns `false` if `oldVal` is not present.",
        "Total element count stays unchanged; frequencies adjust cleanly.",
        "In C++17 `std::multiset`, `extract(ms.find(oldVal))` can also relink a single node without reallocation."
      ]
    },
    "deleteOp": {
      "summary": "Distinguish **delete one copy** (`eraseOne`) from **delete all copies** (`eraseAll`).",
      "details": [
        "`eraseOne(x)`: decrement `freq`; delete BST node only when `freq` drops to `0`.",
        "`eraseAll(x)`: delete the entire node and subtract its full `freq` from `totalSize`.",
        "Remember: in STL `std::multiset`, `ms.erase(x)` is **`eraseAll(x)`**!"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Create CustomMultiSet",
        "state": "total=0, distinct=0, {}"
      },
      {
        "step": "2",
        "operation": "insert(10, 20, 20, 30, 40, 50)",
        "state": "total=6, distinct=5 | {10, 20, 20, 30, 40, 50}"
      },
      {
        "step": "3",
        "operation": "count(20) & contains(30)",
        "state": "count(20)=2, contains(30)=true"
      },
      {
        "step": "4",
        "operation": "updateOne(30, 35)",
        "state": "total=6 | {10, 20, 20, 35, 40, 50}"
      },
      {
        "step": "5",
        "operation": "eraseOne(20)",
        "state": "freq(20): 2 -> 1 | total=5 | {10, 20, 35, 40, 50}"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "total=5, distinct=5 | {10, 20, 35, 40, 50}"
      }
    ],
    "specialCases": {
      "summary": "Two infamous C++ `std::multiset` bugs trip up almost every programmer at least once.",
      "limitations": [
        {
          "title": "`ms.erase(x)` Removes ALL Copies of `x`!",
          "explanation": "If `ms` contains `{20, 20, 30}`, calling `ms.erase(20)` leaves `{30}` — a huge bug in sliding-window problems.",
          "workaround": "Always call `auto it = ms.find(x); if (it != ms.end()) ms.erase(it);` to delete exactly ONE copy.",
          "complexity": "O(log n)"
        },
        {
          "title": "`std::multiset::count(x)` Is `O(log n + k)`!",
          "explanation": "If `x` appears `n` times, calling `ms.count(x)` walks every copy and takes `O(n)`.",
          "workaround": "Use `ms.find(x) != ms.end()` for presence checks, or store frequencies in a `map<int, int>` (or our frequency-counted BST) for `O(log d)` count.",
          "complexity": "O(log n + k)"
        },
        {
          "title": "Unbalanced BST Worst Case",
          "explanation": "Our simple scratch BST can skew to height `n` on sorted input.",
          "workaround": "Use a self-balancing tree like `std::multiset` (Red-Black Tree) for guaranteed `O(log n)`.",
          "complexity": "O(n) skewed BST"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int key, freq;\n    Node* next;\n};\n\nNode* head = nullptr;\n\nvoid insert(int key) {\n    Node* temp = head;\n    Node* prev = nullptr;\n    while (temp != nullptr && temp->key < key) {\n        prev = temp;\n        temp = temp->next;\n    }\n    if (temp != nullptr && temp->key == key) {\n        temp->freq++;\n        return;\n    }\n    Node* newNode = new Node{key, 1, temp};\n    if (prev == nullptr) head = newNode;\n    else prev->next = newNode;\n}\n\nint countKey(int key) {\n    for (Node* temp = head; temp != nullptr; temp = temp->next)\n        if (temp->key == key) return temp->freq;\n    return 0;\n}\n\nbool deleteOne(int key) {\n    Node* temp = head;\n    Node* prev = nullptr;\n    while (temp != nullptr && temp->key < key) {\n        prev = temp;\n        temp = temp->next;\n    }\n    if (temp == nullptr || temp->key != key) {\n        cout << key << \" not found\\n\";\n        return false;\n    }\n    if (temp->freq > 1) {\n        temp->freq--;\n    } else {\n        if (prev == nullptr) head = temp->next;\n        else prev->next = temp->next;\n        delete temp;\n    }\n    return true;\n}\n\nvoid deleteAll(int key) {\n    Node* temp = head;\n    Node* prev = nullptr;\n    while (temp != nullptr && temp->key < key) {\n        prev = temp;\n        temp = temp->next;\n    }\n    if (temp == nullptr || temp->key != key) {\n        cout << key << \" not found\\n\";\n        return;\n    }\n    cout << \"Deleted all \" << temp->freq << \" copies of \" << key << \"\\n\";\n    if (prev == nullptr) head = temp->next;\n    else prev->next = temp->next;\n    delete temp;\n}\n\nvoid updateOne(int oldVal, int newVal) {\n    if (deleteOne(oldVal)) insert(newVal);\n}\n\nvoid display() {\n    if (head == nullptr) {\n        cout << \"(empty multiset)\\n\";\n        return;\n    }\n    cout << \"{ \";\n    for (Node* temp = head; temp != nullptr; temp = temp->next)\n        for (int i = 0; i < temp->freq; i++) cout << temp->key << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    insert(30);\n    insert(10);\n    insert(20);\n    insert(20);\n    insert(20);\n    display();\n    cout << \"count(20) = \" << countKey(20) << \", count(99) = \" << countKey(99) << \"\\n\";\n    updateOne(30, 35);\n    deleteOne(20);\n    display();\n    deleteAll(20);\n    deleteOne(99);\n    display();\n    return 0;\n}",
    "scratchOutput": "{ 10 20 20 20 30 }\ncount(20) = 3, count(99) = 0\n{ 10 20 20 35 }\nDeleted all 2 copies of 20\n99 not found\n{ 10 35 }",
    "codeSections": [
      {
        "title": "Frequency-Counted Node",
        "explanation": "Stores each distinct value once in sorted order with `freq` tracking how many duplicate copies exist."
      },
      {
        "title": "Sorted `insert()`",
        "explanation": "Increments `freq` if `key` is already present; otherwise inserts a new node at its sorted position."
      },
      {
        "title": "`deleteOne()` vs `deleteAll()`",
        "explanation": "`deleteOne` decrements `freq` and removes the node only when `freq == 1`; `deleteAll` unlinks the node immediately."
      },
      {
        "title": "`updateOne()` & `display()`",
        "explanation": "`updateOne` replaces one copy via `deleteOne` + `insert`; `display` prints each key `freq` times."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::multiset",
    "stlNote": "`std::multiset<T>` (`<set>`) is a sorted Red-Black Tree allowing duplicates (`O(log n)`). Use `std::unordered_multiset<T>` (`<unordered_set>`) when sorted order is not needed.",
    "stlCode": "#include <iostream>\n#include <set>\nusing namespace std;\n\nvoid printMs(const multiset<int>& ms) {\n    cout << \"{ \";\n    for (int x : ms) cout << x << \" \";\n    cout << \"}\\n\";\n}\n\nint main() {\n    multiset<int> ms;\n    ms.insert(30);\n    ms.insert(10);\n    ms.insert(20);\n    ms.insert(20);\n    ms.insert(20);\n    printMs(ms);\n\n    cout << \"count(20)=\" << ms.count(20) << \", min=\" << *ms.begin()\n         << \", max=\" << *ms.rbegin() << \"\\n\";\n\n    auto it = ms.find(30);\n    if (it != ms.end()) { ms.erase(it); ms.insert(35); }\n    auto one = ms.find(20);\n    if (one != ms.end()) ms.erase(one);\n    printMs(ms);\n\n    cout << \"erase(20) removed: \" << ms.erase(20) << \"\\n\";\n    printMs(ms);\n    return 0;\n}",
    "stlOutput": "{ 10 20 20 20 30 }\ncount(20)=3, min=10, max=30\n{ 10 20 20 35 }\nerase(20) removed: 2\n{ 10 35 }",
    "stlHighlights": [
      {
        "aspect": "CRITICAL: `erase(it)` vs `erase(val)`",
        "detail": "`ms.erase(ms.find(x))` removes **one** copy; `ms.erase(x)` removes **every** copy of `x`."
      },
      {
        "aspect": "Fast Min / Max",
        "detail": "`*ms.begin()` (min) and `*ms.rbegin()` (max) work with arbitrary middle deletions, unlike `std::priority_queue`."
      },
      {
        "aspect": "`count()` Performance",
        "detail": "In `std::multiset`, `count(x)` is `O(log n + k)` where `k` is the multiplicity. Use `find(x) != end()` just to test existence."
      },
      {
        "aspect": "Hash Sibling",
        "detail": "Use `std::unordered_multiset` (`<unordered_set>`) when order is not needed and average `O(1)` insert/erase is desired."
      }
    ],
    "codeGuide": {
      "problem": "Build a simple Multiset (bag) from scratch that keeps duplicate values sorted and supports count, update, single delete, bulk delete, and display.",
      "approach": [
        "Use a sorted singly linked list of `{ key, freq, next }` nodes.",
        "Increment `freq` when inserting a duplicate key.",
        "Support `deleteOne` (decrement or remove) and `deleteAll` (remove node completely)."
      ],
      "explanation": [
        {
          "line": "struct Node { int key, freq; Node* next; };",
          "note": "Groups duplicates into one node using a frequency counter."
        },
        {
          "line": "if (temp != nullptr && temp->key == key) { temp->freq++; return; }",
          "note": "Handles duplicate insertion in place."
        },
        {
          "line": "if (temp->freq > 1) temp->freq--;",
          "note": "Removes only one copy while keeping the remaining duplicates."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 30, 10, 20, 20, 20",
          "detail": "List stores (10:1) -> (20:3) -> (30:1); displays { 10 20 20 20 30 }."
        },
        {
          "step": "2. countKey(20) & countKey(99)",
          "detail": "Returns 3 for 20 and 0 for 99."
        },
        {
          "step": "3. updateOne(30, 35) & deleteOne(20)",
          "detail": "30 becomes 35; freq(20) drops from 3 to 2."
        },
        {
          "step": "4. deleteAll(20) & deleteOne(99)",
          "detail": "Removes both remaining 20s; 99 prints not found; final { 10 35 }."
        }
      ],
      "timeComplexity": "O(d) for insert, count, update, and delete where `d` is distinct keys; O(n) for display. Space: O(d)."
    },
    "stlGuide": {
      "problem": "Demonstrate duplicate-allowing sorted set operations with `std::multiset`, highlighting single vs bulk erase.",
      "approach": [
        "Insert values including three copies of 20.",
        "Use `count`, `*begin()`, and `*rbegin()` to query duplicates and extremes.",
        "Pass an iterator from `find` to `erase` to remove one copy; pass the value to remove all copies."
      ],
      "explanation": [
        {
          "line": "auto one = ms.find(20); if (one != ms.end()) ms.erase(one);",
          "note": "Deletes only one occurrence of 20."
        },
        {
          "line": "ms.erase(20);",
          "note": "Deletes all remaining occurrences of 20 at once."
        },
        {
          "line": "*ms.begin() / *ms.rbegin()",
          "note": "Reads the smallest and largest elements directly."
        }
      ],
      "dryRun": [
        {
          "step": "1. Insert 30, 10, 20, 20, 20",
          "detail": "Sorted multiset: { 10 20 20 20 30 }."
        },
        {
          "step": "2. Replace 30->35 & erase one 20",
          "detail": "Multiset becomes { 10 20 20 35 }."
        },
        {
          "step": "3. ms.erase(20)",
          "detail": "Removes 2 remaining copies; final: { 10 35 }."
        }
      ],
      "timeComplexity": "O(log n) for insert, find, and single-iterator erase; O(log n + k) for `count` and bulk `erase(val)`."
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
        "why": "Initializes empty multiset root."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log d) / O(log n)",
        "worst": "O(log n) RB / O(n) BST",
        "space": "O(1)",
        "why": "Freq-BST takes `O(log d)` where `d` = distinct keys; `std::multiset` takes `O(log n)`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log d) / O(log n)",
        "worst": "O(log n) RB / O(n) BST",
        "space": "O(1)",
        "why": "Presence via `find()`. Note STL `count(x)` takes `O(log n + k)`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n) RB",
        "space": "O(1)",
        "why": "Min `*begin()` / max `*rbegin()` are `O(1)` in STL; key lookup is `O(log n)`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n) RB",
        "space": "O(1)",
        "why": "Remove one copy of `oldVal` and insert `newVal` (or C++17 `extract`)."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n + k) bulk",
        "space": "O(1)",
        "why": "Single `erase(it)` is `O(1)` amort; `erase(val)` deletes all `k` copies."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Emits all `n` elements (including duplicates) in sorted order."
      }
    ],
    "note": "`d` is the number of distinct elements (`d <= n`), and `k` is the multiplicity of the queried element. A balanced frequency-counted multiset uses only `O(d)` space instead of `O(n)`."
  },
  "practicalUses": {
    "realWorld": [
      "Financial order books storing multiple limit orders at the exact same price",
      "Inventory / shopping-cart bags tracking repeated items and counts",
      "Scheduling engines with tied priorities allowing cancellation of arbitrary entries"
    ],
    "programming": [
      "Dynamic sorted collection supporting duplicate insertions and arbitrary removals",
      "Maintaining running min/max alongside deletions (where heaps are awkward)",
      "Finding nearest greater/smaller duplicate via `lower_bound` / `upper_bound`"
    ],
    "competitive": [
      "Sliding Window Median (LeetCode 480) using two `multiset`s or iterator tracking",
      "Sliding Window Maximum when removals are arbitrary",
      "Greedy matching problems (e.g., matching tasks/workers using `lower_bound`)"
    ],
    "interviews": [
      "Trap question: What does `ms.erase(x)` do vs `ms.erase(ms.find(x))`?",
      "Why is `ms.count(x)` risky for existence checks when duplicates are frequent?",
      "Compare `multiset` vs `priority_queue` vs `map<int, int>`"
    ],
    "algorithms": [
      "Two-multiset running median",
      "Greedy interval/resource matching via `lower_bound`",
      "Dynamic frequency tracking"
    ],
    "problems": [
      "Sliding Window Median (LeetCode 480)",
      "Contains Duplicate III (LeetCode 220)",
      "The Skyline Problem (LeetCode 218)",
      "Find Right Interval / Greedy matching with `lower_bound`",
      "Top-K / Kth Largest variants with deletion"
    ]
  }
});
