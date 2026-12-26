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
    "scratchCode": "#include <iostream>\n\n// Frequency-counted BST MultiSet (stores each distinct value once with freq)\nclass CustomMultiSet {\nprivate:\n    struct Node {\n        int key;\n        int freq;\n        Node* left;\n        Node* right;\n        Node(int k, int f = 1) : key(k), freq(f), left(nullptr), right(nullptr) {}\n    };\n\n    Node* root;\n    size_t totalCount;\n    size_t distinctCount;\n\n    static void destroy(Node* node) {\n        if (node == nullptr) return;\n        destroy(node->left);\n        destroy(node->right);\n        delete node;\n    }\n\n    static Node* findNode(Node* node, int key) {\n        while (node != nullptr) {\n            if (key < node->key) node = node->left;\n            else if (key > node->key) node = node->right;\n            else return node;\n        }\n        return nullptr;\n    }\n\n    static Node* insertRec(Node* node, int key, bool& isNew) {\n        if (node == nullptr) {\n            isNew = true;\n            return new Node(key, 1);\n        }\n        if (key < node->key) {\n            node->left = insertRec(node->left, key, isNew);\n        } else if (key > node->key) {\n            node->right = insertRec(node->right, key, isNew);\n        } else {\n            ++(node->freq);\n            isNew = false;\n        }\n        return node;\n    }\n\n    static Node* minNode(Node* node) {\n        while (node != nullptr && node->left != nullptr) node = node->left;\n        return node;\n    }\n\n    static Node* eraseNodeRec(Node* node, int key, int& removedFreq) {\n        if (node == nullptr) return nullptr;\n        if (key < node->key) {\n            node->left = eraseNodeRec(node->left, key, removedFreq);\n        } else if (key > node->key) {\n            node->right = eraseNodeRec(node->right, key, removedFreq);\n        } else {\n            if (removedFreq == 0) removedFreq = node->freq;\n            if (node->left == nullptr) {\n                Node* r = node->right;\n                delete node;\n                return r;\n            }\n            if (node->right == nullptr) {\n                Node* l = node->left;\n                delete node;\n                return l;\n            }\n            Node* succ = minNode(node->right);\n            node->key = succ->key;\n            node->freq = succ->freq;\n            int sentinel = -1; // avoid double counting\n            node->right = eraseNodeRec(node->right, succ->key, sentinel);\n        }\n        return node;\n    }\n\n    static void inOrderPrint(const Node* node) {\n        if (node == nullptr) return;\n        inOrderPrint(node->left);\n        for (int i = 0; i < node->freq; ++i) {\n            std::cout << node->key << \" \";\n        }\n        inOrderPrint(node->right);\n    }\n\npublic:\n    CustomMultiSet() : root(nullptr), totalCount(0), distinctCount(0) {}\n    ~CustomMultiSet() { destroy(root); }\n\n    CustomMultiSet(const CustomMultiSet&) = delete;\n    CustomMultiSet& operator=(const CustomMultiSet&) = delete;\n\n    // CREATE: duplicates increment freq\n    void insert(int key) {\n        bool isNew = false;\n        root = insertRec(root, key, isNew);\n        ++totalCount;\n        if (isNew) ++distinctCount;\n    }\n\n    // READ\n    int count(int key) const {\n        Node* n = findNode(root, key);\n        return n ? n->freq : 0;\n    }\n\n    bool contains(int key) const { return count(key) > 0; }\n\n    // DELETE ONE copy of key\n    bool eraseOne(int key) {\n        Node* n = findNode(root, key);\n        if (n == nullptr) return false;\n        --totalCount;\n        if (n->freq > 1) {\n            --(n->freq);\n        } else {\n            int sentinel = -1;\n            root = eraseNodeRec(root, key, sentinel);\n            --distinctCount;\n        }\n        return true;\n    }\n\n    // DELETE ALL copies of key\n    int eraseAll(int key) {\n        int removed = 0;\n        root = eraseNodeRec(root, key, removed);\n        if (removed > 0) {\n            totalCount -= static_cast<size_t>(removed);\n            --distinctCount;\n        }\n        return removed;\n    }\n\n    // UPDATE ONE occurrence oldVal -> newVal\n    bool updateOne(int oldVal, int newVal) {\n        if (!contains(oldVal)) return false;\n        if (oldVal == newVal) return true;\n        eraseOne(oldVal);\n        insert(newVal);\n        return true;\n    }\n\n    size_t size() const { return totalCount; }\n    size_t distinctSize() const { return distinctCount; }\n\n    void display() const {\n        std::cout << \"{ \";\n        inOrderPrint(root);\n        std::cout << \"} (total=\" << totalCount << \", distinct=\" << distinctCount << \")\\n\";\n    }\n};\n\nint main() {\n    CustomMultiSet ms;\n\n    std::cout << \"=== CREATE (with duplicates of 20) ===\\n\";\n    ms.insert(30);\n    ms.insert(10);\n    ms.insert(20);\n    ms.insert(50);\n    ms.insert(20);\n    ms.insert(40);\n    ms.display();\n\n    std::cout << \"=== READ ===\\n\";\n    std::cout << \"count(20) = \" << ms.count(20)\n              << \", contains(30) = \" << (ms.contains(30) ? \"true\" : \"false\")\n              << \", count(99) = \" << ms.count(99) << \"\\n\";\n\n    std::cout << \"=== UPDATE ONE (30 -> 35) ===\\n\";\n    ms.updateOne(30, 35);\n    ms.display();\n\n    std::cout << \"=== DELETE ONE (20) ===\\n\";\n    ms.eraseOne(20);\n    ms.display();\n\n    std::cout << \"=== DELETE ALL (add 20 twice, then eraseAll(20)) ===\\n\";\n    ms.insert(20);\n    ms.insert(20);\n    ms.display();\n    std::cout << \"eraseAll(20) removed: \" << ms.eraseAll(20) << \"\\n\";\n    ms.display();\n    return 0;\n}",
    "scratchOutput": "=== CREATE (with duplicates of 20) ===\n{ 10 20 20 30 40 50 } (total=6, distinct=5)\n=== READ ===\ncount(20) = 2, contains(30) = true, count(99) = 0\n=== UPDATE ONE (30 -> 35) ===\n{ 10 20 20 35 40 50 } (total=6, distinct=5)\n=== DELETE ONE (20) ===\n{ 10 20 35 40 50 } (total=5, distinct=5)\n=== DELETE ALL (add 20 twice, then eraseAll(20)) ===\n{ 10 20 20 20 35 40 50 } (total=7, distinct=5)\neraseAll(20) removed: 3\n{ 10 35 40 50 } (total=4, distinct=4)",
    "codeSections": [
      {
        "title": "Frequency-Counted Nodes",
        "explanation": "Stores `freq` inside each distinct BST node so `count(key)` is `O(h)` independent of multiplicity, and memory is `O(distinct)`."
      },
      {
        "title": "`totalCount` vs `distinctCount`",
        "explanation": "Maintains both the bag cardinality (`size()`) and unique-element count (`distinctSize()`) in `O(1)`."
      },
      {
        "title": "`eraseOne()` vs `eraseAll()`",
        "explanation": "`eraseOne()` decrements `freq` and only deletes the BST node when `freq` hits `0`. `eraseAll()` removes the entire node and subtracts its full multiplicity."
      },
      {
        "title": "Clean `updateOne()`",
        "explanation": "Performs `eraseOne(oldVal)` followed by `insert(newVal)` so tree order and frequencies remain consistent."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::multiset",
    "stlNote": "`std::multiset<T>` (`<set>`) is a sorted Red-Black Tree allowing duplicates (`O(log n)`). Use `std::unordered_multiset<T>` (`<unordered_set>`) when sorted order is not needed.",
    "stlCode": "#include <iostream>\n#include <set>\n#include <utility>\n\nvoid printMs(const std::multiset<int>& ms, const char* label) {\n    std::cout << label << \"{ \";\n    for (auto it = ms.begin(); it != ms.end(); ++it) {\n        std::cout << *it << \" \";\n    }\n    std::cout << \"}(size=\" << ms.size() << \")\\n\";\n}\n\nint main() {\n    std::multiset<int> ms;\n\n    // CREATE\n    ms.insert(30);\n    ms.insert(10);\n    ms.insert(20);\n    ms.insert(20);\n    ms.insert(40);\n    ms.insert(50);\n    printMs(ms, \"After CREATE: \");\n\n    // READ\n    std::cout << \"count(20) = \" << ms.count(20)\n              << \", min = \" << *ms.begin()\n              << \", max = \" << *ms.rbegin() << \"\\n\";\n    auto lb = ms.lower_bound(25);\n    std::cout << \"lower_bound(25) = \" << (lb != ms.end() ? *lb : -1) << \"\\n\";\n\n    // UPDATE ONE (30 -> 35): erase single iterator + insert (GCC 6.3 compatible)\n    // Note: On GCC 7+, ms.extract(30) can update the node handle in place without reallocating.\n    auto it30 = ms.find(30);\n    if (it30 != ms.end()) {\n        ms.erase(it30);\n        ms.insert(35);\n    }\n    printMs(ms, \"After UPDATE (30->35): \");\n\n    // DELETE ONE copy using iterator (CRITICAL!)\n    auto it = ms.find(20);\n    if (it != ms.end()) ms.erase(it);\n    printMs(ms, \"After erase(find(20)): \");\n\n    // DELETE ALL copies using value\n    ms.insert(20);\n    ms.insert(20);\n    size_t gone = ms.erase(20);\n    std::cout << \"ms.erase(20) deleted ALL \" << gone << \" copies!\\n\";\n    printMs(ms, \"Final: \");\n    return 0;\n}",
    "stlOutput": "After CREATE: { 10 20 20 30 40 50 }(size=6)\ncount(20) = 2, min = 10, max = 50\nlower_bound(25) = 30\nAfter UPDATE (30->35): { 10 20 20 35 40 50 }(size=6)\nAfter erase(find(20)): { 10 20 35 40 50 }(size=5)\nms.erase(20) deleted ALL 3 copies!\nFinal: { 10 35 40 50 }(size=4)",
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
