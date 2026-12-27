window.DSA_REGISTER_DS({
  "id": "ordered-sets",
  "num": 51,
  "category": "E",
  "title": "Ordered Sets",
  "shortDesc": "A balanced BST (often augmented with subtree sizes) storing unique sorted keys with O(log n) search, rank, and order statistics.",
  "intro": {
    "what": "An ordered set stores unique keys in **strictly sorted order**, supporting fast lookup, insertion, deletion, and range/bound queries (`lower_bound`, `upper_bound`). When augmented with subtree sizes (an **Order-Statistic Tree**, like GCC's PBDS `ordered_set`), it also answers `kthSmallest(k)` and `countLessThan(x)` in `O(log n)` time.",
    "howItWorks": "Internally, an ordered set is implemented as a self-balancing Binary Search Tree such as an AVL tree or Red-Black tree (`std::set` in C++). Every node stores a key plus left/right child pointers (and height/color metadata). Adding a `size` field updated on every insert and rotation lets rank queries skip entire subtrees in `O(1)` per tree level.",
    "characteristics": [
      "Stores **unique keys** maintained in strict ascending sorted order",
      "Lookup, insert, delete, `lower_bound`, and `upper_bound` all take **O(log n)** worst-case time",
      "Subtree-size augmentation adds **k-th smallest** and **count < x** queries in **O(log n)**",
      "In-order traversal yields all elements sorted in **O(n)** time",
      "Uses **O(n)** space with per-node pointers and slightly higher constant factor than `unordered_set`"
    ],
    "whenUsed": "Use an ordered set whenever you need dynamic uniqueness **plus** sorted order — such as predecessor/successor lookups, interval scheduling (`My Calendar`), sliding-window rank tracking, inversion counts, and dynamic leaderboards requiring `k`-th smallest/largest queries."
  },
  "algorithms": [
    {
      "name": "Kth Smallest Element (Order-Statistic BST)",
      "explanation": "Augments each AVL tree node with `sz` (total nodes in its subtree). To find the `k`-th smallest element (1-indexed), compute `leftSz = size(node->left)`: if `k == leftSz + 1`, return the current key; if `k <= leftSz`, descend left; otherwise subtract `leftSz + 1` and descend right.",
      "pseudocode": "kthSmallest(node, k):\n    leftSz = size(node.left)\n    if k == leftSz + 1: return node.key\n    if k <= leftSz: return kthSmallest(node.left, k)\n    return kthSmallest(node.right, k - leftSz - 1)",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Count Elements Less Than X",
      "explanation": "Walks from the root of the order-statistic AVL tree toward `x` without scanning matching elements. Whenever `node->key < x`, the entire left subtree plus the current node are strictly smaller than `x`, so we add `size(node->left) + 1` and step right; otherwise we step left.",
      "pseudocode": "countLessThan(node, x):\n    if node == null: return 0\n    if x <= node.key:\n        return countLessThan(node.left, x)\n    return size(node.left) + 1 + countLessThan(node.right, x)",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Lower/Upper Bound Search (std::set)",
      "explanation": "Uses C++'s standard Red-Black-tree-backed `std::set` to answer sorted boundary queries in `O(log n)`. `lower_bound(x)` returns the first iterator with value `>= x`, while `upper_bound(x)` returns the first iterator with value `> x`, enabling instant predecessor/successor and range-endpoint lookups.",
      "pseudocode": "itLow = s.lower_bound(x)   // first >= x\nitUp  = s.upper_bound(x)   // first > x\nif itLow != s.begin():\n    pred = prev(itLow)     // largest < x\nprint range [itLow, itUp)",
      "timeComplexity": "O(log n)",
      "spaceComplexity": "O(n)"
    }
  ],
  "implementations": [
    {
      "name": "Kth Smallest Element (Order-Statistic BST)",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, h, sz;\n    Node *left, *right;\n    explicit Node(int k) : key(k), h(1), sz(1), left(nullptr), right(nullptr) {}\n};\n\nint ht(Node* t) { return t ? t->h : 0; }\nint sz(Node* t) { return t ? t->sz : 0; }\nvoid pull(Node* t) {\n    t->h = 1 + max(ht(t->left), ht(t->right));\n    t->sz = 1 + sz(t->left) + sz(t->right);\n}\nNode* rotR(Node* y) {\n    Node* x = y->left; y->left = x->right; x->right = y;\n    pull(y); pull(x); return x;\n}\nNode* rotL(Node* x) {\n    Node* y = x->right; x->right = y->left; y->left = x;\n    pull(x); pull(y); return y;\n}\nNode* insertNode(Node* t, int k) {\n    if (!t) return new Node(k);\n    if (k < t->key) t->left = insertNode(t->left, k);\n    else if (k > t->key) t->right = insertNode(t->right, k);\n    else return t;\n    pull(t);\n    int bf = ht(t->left) - ht(t->right);\n    if (bf > 1 && k < t->left->key) return rotR(t);\n    if (bf < -1 && k > t->right->key) return rotL(t);\n    if (bf > 1) { t->left = rotL(t->left); return rotR(t); }\n    if (bf < -1) { t->right = rotR(t->right); return rotL(t); }\n    return t;\n}\nint kthSmallest(Node* t, int k) {\n    int leftSz = sz(t->left);\n    if (k == leftSz + 1) return t->key;\n    return (k <= leftSz) ? kthSmallest(t->left, k) : kthSmallest(t->right, k - leftSz - 1);\n}\n\nint main() {\n    Node* root = nullptr;\n    vector<int> vals = {40, 10, 30, 20, 50, 15};\n    for (int v : vals) root = insertNode(root, v);\n    cout << \"1st smallest: \" << kthSmallest(root, 1) << '\\n';\n    cout << \"3rd smallest: \" << kthSmallest(root, 3) << '\\n';\n    cout << \"6th smallest: \" << kthSmallest(root, 6) << '\\n';\n    return 0;\n}\n",
      "output": "1st smallest: 10\n3rd smallest: 20\n6th smallest: 50"
    },
    {
      "name": "Count Elements Less Than X",
      "code": "#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nstruct Node {\n    int key, h, sz;\n    Node *left, *right;\n    explicit Node(int k) : key(k), h(1), sz(1), left(nullptr), right(nullptr) {}\n};\n\nint ht(Node* t) { return t ? t->h : 0; }\nint sz(Node* t) { return t ? t->sz : 0; }\nvoid pull(Node* t) {\n    t->h = 1 + max(ht(t->left), ht(t->right));\n    t->sz = 1 + sz(t->left) + sz(t->right);\n}\nNode* rotR(Node* y) {\n    Node* x = y->left; y->left = x->right; x->right = y;\n    pull(y); pull(x); return x;\n}\nNode* rotL(Node* x) {\n    Node* y = x->right; x->right = y->left; y->left = x;\n    pull(x); pull(y); return y;\n}\nNode* insertNode(Node* t, int k) {\n    if (!t) return new Node(k);\n    if (k < t->key) t->left = insertNode(t->left, k);\n    else if (k > t->key) t->right = insertNode(t->right, k);\n    else return t;\n    pull(t);\n    int bf = ht(t->left) - ht(t->right);\n    if (bf > 1 && k < t->left->key) return rotR(t);\n    if (bf < -1 && k > t->right->key) return rotL(t);\n    if (bf > 1) { t->left = rotL(t->left); return rotR(t); }\n    if (bf < -1) { t->right = rotR(t->right); return rotL(t); }\n    return t;\n}\nint countLessThan(Node* t, int x) {\n    if (!t) return 0;\n    if (x <= t->key) return countLessThan(t->left, x);\n    return sz(t->left) + 1 + countLessThan(t->right, x);\n}\n\nint main() {\n    Node* root = nullptr;\n    vector<int> vals = {40, 10, 30, 20, 50, 15};\n    for (int v : vals) root = insertNode(root, v);\n    cout << \"count < 10: \" << countLessThan(root, 10) << '\\n';\n    cout << \"count < 25: \" << countLessThan(root, 25) << '\\n';\n    cout << \"count < 60: \" << countLessThan(root, 60) << '\\n';\n    return 0;\n}\n",
      "output": "count < 10: 0\ncount < 25: 3\ncount < 60: 6"
    },
    {
      "name": "Lower/Upper Bound Search (std::set)",
      "code": "#include <iostream>\n#include <iterator>\n#include <set>\nusing namespace std;\n\nint main() {\n    set<int> s = {10, 20, 30, 40, 50};\n    int target = 30;\n\n    set<int>::iterator lo = s.lower_bound(target);\n    set<int>::iterator hi = s.upper_bound(target);\n\n    cout << \"lower_bound(30): \" << *lo << '\\n';\n    cout << \"upper_bound(30): \" << *hi << '\\n';\n    cout << \"predecessor(30): \" << *prev(lo) << '\\n';\n\n    cout << \"in [15, 45]:\";\n    for (auto it = s.lower_bound(15); it != s.upper_bound(45); ++it) {\n        cout << ' ' << *it;\n    }\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "lower_bound(30): 30\nupper_bound(30): 40\npredecessor(30): 20\nin [15, 45]: 20 30 40"
    }
  ],
  "problems": [
    {
      "name": "Count of Smaller Numbers After Self",
      "description": "For each element in an array, count how many smaller elements appear to its right using an order-statistic tree or coordinate-compressed Fenwick tree.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/count-of-smaller-numbers-after-self/"
    },
    {
      "name": "Contains Duplicate III",
      "description": "Maintain a sliding ordered set of size `indexDiff` and use `lower_bound` to detect whether two nearby elements differ by at most `valueDiff`.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/contains-duplicate-iii/"
    },
    {
      "name": "My Calendar I",
      "description": "Store non-overlapping bookings in an ordered set/map and check predecessor and successor intervals in O(log n) per booking.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/my-calendar-i/"
    },
    {
      "name": "Count Smaller Elements",
      "description": "Given an integer array, return for every index the number of strictly smaller elements located to its right.",
      "difficulty": "Hard",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/count-smaller-elements2214/1"
    }
  ]
});
