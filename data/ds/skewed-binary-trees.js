window.DSA_REGISTER_DS({
  "id": "skewed-binary-trees",
  "num": 30,
  "category": "C",
  "title": "Skewed Binary Trees",
  "shortDesc": "A degenerate binary tree where every node has at most one child (all left or all right), collapsing into a linked list with O(n) height and worst-case O(n) operations.",
  "parentRelationship": "Degenerate structural extreme of Binary Trees (opposite of Perfect/Balanced Binary Trees). Frequently arises accidentally in an unbalanced BST fed sorted or reverse-sorted keys.",
  "tags": [
    "Trees",
    "Degenerate",
    "Worst-Case O(n)",
    "BST Pitfall",
    "Rebalancing"
  ],
  "intro": {
    "what": "A **Skewed Binary Tree** is a binary tree in which every internal node has **only one child**. If every child is a left child, it is a **Left-Skewed Binary Tree**; if every child is a right child, it is a **Right-Skewed Binary Tree**.",
    "purpose": "Primarily studied to understand and diagnose the **worst-case behavior** of binary trees and unbalanced BSTs—and occasionally used intentionally when flattening a tree (e.g., LeetCode 114, Morris-style right-skewed chains).",
    "whyDeveloped": "Understanding skew explains *why* self-balancing trees (AVL, Red-Black, Treap, Splay) were invented and why tree algorithms must analyze height `h` instead of assuming `h = O(log n)`.",
    "problemSolved": "Knowing how skew forms lets engineers recognize `O(n)` performance cliffs, prevent stack overflows during deep recursion, and apply rebalancing (`O(n)` DSW or sorted-array rebuild) or self-balancing trees.",
    "whereUsed": [
      "Worst-case test suites and adversarial benchmarks for BSTs",
      "Flattened tree representations (e.g., converting BST to sorted right-skewed list)",
      "Complexity analysis proving tree recursion can consume `O(n)` stack space",
      "Teaching why AVL / Red-Black rotations are necessary"
    ],
    "whenToUse": [
      "Intentionally flattening a tree into a linked-list-like spine (`flatten` algorithms)",
      "Writing regression tests that verify a tree stays balanced under sorted input",
      "Analyzing worst-case complexity of unbalanced tree algorithms"
    ],
    "whenToAvoid": [
      "General dynamic searching, insertion, or deletion (always prefer a balanced BST or hash table)",
      "Deep trees using naive recursion (risk of stack overflow at large `n`)",
      "Latency-sensitive production workloads"
    ]
  },
  "internalWorking": {
    "overview": "Because every node contains at most one non-null child pointer, the tree forms a single linear chain of length `n`. With `node-count` height convention, `height == n` (or `n - 1` under edge-count convention). Operations that normally take `O(log n)` now walk node-by-node in `O(n)` time, while still paying the memory overhead of two pointers per node.",
    "memoryLayout": "Non-contiguous heap nodes identical to a standard binary tree node (`val`, `left`, `right`), except one pointer field (`left` in right-skewed, `right` in left-skewed) is permanently `nullptr`—wasting 8 bytes per node on 64-bit platforms.",
    "organization": "A single chain starting at `root`: `n0 -> n1 -> n2 -> ... -> n(k-1) -> nullptr`. Every node has degree `<= 1` (at most 1 child).",
    "accessMechanism": "Strictly sequential pointer chasing from `root`. There is no halving of the search space, so finding the tail node requires inspecting all `n` nodes.",
    "properties": [
      "**Maximum height:** `n` nodes produce height `n` (counting nodes) or `n - 1` (counting edges).",
      "**Two variants:** Left-skewed (only `left` pointers used) and Right-skewed (only `right` pointers used).",
      "**Wasted pointer space:** Exactly 50% of all child pointers (plus all `n` null leaves = `n + 1` null links) are unused.",
      "**Linear degradation:** Search, insert, update, and delete all degrade to `O(n)`.",
      "**Easy recovery:** Collecting inorder keys and rebuilding from midpoints restores `O(log n)` height in `O(n)` time."
    ],
    "allocation": "Heap-allocated nodes created via `new Node(val)` and freed recursively in `~SkewedBinaryTree()`. For very large skewed trees (`n > 50,000`), iterative destruction is safer than recursion to prevent stack overflow.",
    "pointersRefs": "In a right-skewed tree, `curr->right` acts as the linked-list `next` pointer while `curr->left` stays `nullptr`. In a left-skewed tree, roles reverse.",
    "diagram": "Right-Skewed (sorted insert 10..50):     Left-Skewed (reverse 50..10):\n  10                                                50\n    \\                                              /\n     20                                          40\n       \\                                        /\n        30                                    30\n          \\                                  /\n           40                              20\n             \\                            /\n              50                        10\n\nHeight = 5 (for n=5)   <--- worst-case O(n)\nAfter Rebalance ->\n          30\n        /    \\\n      10      40         Height = 3 (for n=5)  <--- O(log n)\n        \\       \\\n         20      50"
  },
  "crud": {
    "create": {
      "summary": "Walk the single chain to the tail and attach the new node on the skewed side (`right` or `left`), taking `O(n)` per append (`O(n^2)` total to build `n` nodes without a tail pointer).",
      "details": [
        "`create()` clears existing nodes and inserts each element along the skewed spine.",
        "Maintaining a `tail` pointer would lower append to `O(1)`, illustrating that a skewed tree is structurally equivalent to a singly linked list."
      ]
    },
    "read": {
      "summary": "Linear scan along the chain comparing every node until the target is found or `nullptr` is reached.",
      "details": [
        "`search(target)` returns the exact comparison count so you can observe `O(n)` worst-case cost directly.",
        "`isSkewed()` verifies that no node has both `left` and `right` children."
      ]
    },
    "update": {
      "summary": "Find `oldVal` in `O(n)` and overwrite `curr->val = newVal` (note: in an ordered BST, overwriting could violate sorting; here we demonstrate direct spine modification).",
      "details": [
        "Returns `false` if `oldVal` is absent.",
        "After updating, `demonstrateRebalance()` sorts values if needed before building a balanced BST."
      ]
    },
    "deleteOp": {
      "summary": "Locate the node with `prev` and `curr` pointers and splice it out identically to singly linked list deletion in `O(n)` time.",
      "details": [
        "Deleting `root` updates `root = next`.",
        "Deleting a middle or tail node links `prev->right` (or `prev->left`) past `curr` and frees `curr`."
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initial empty right-skewed tree",
        "state": "root = nullptr, height = 0, skewed = true"
      },
      {
        "step": "2",
        "operation": "create({10, 20, 30, 40, 50})",
        "state": "10 ->(R) 20 ->(R) 30 ->(R) 40 ->(R) 50 | height = 5"
      },
      {
        "step": "3",
        "operation": "search(50), search(99)",
        "state": "search(50) = 5 comparisons (O(n)!); search(99) = -1 (Not Found)"
      },
      {
        "step": "4",
        "operation": "update(30, 35)",
        "state": "10 ->(R) 20 ->(R) 35 ->(R) 40 ->(R) 50 | height = 5"
      },
      {
        "step": "5",
        "operation": "remove(20)",
        "state": "10 ->(R) 35 ->(R) 40 ->(R) 50 | height = 4 (splice 10->35)"
      },
      {
        "step": "6",
        "operation": "Rebalance comparison (15 nodes)",
        "state": "Skewed height = 15 (15 checks) vs Balanced BST height = 4 (4 checks)"
      }
    ],
    "specialCases": {
      "summary": "Skewed binary trees expose recursion limits, wasted memory, and `O(n)` performance cliffs that balanced trees avoid.",
      "limitations": [
        {
          "title": "Stack Overflow on Deep Recursion",
          "explanation": "Recursive traversals or destructors on a skewed tree of depth 100,000+ can exhaust the default thread call stack.",
          "workaround": "Use iterative loops (`while (curr)`) for traversal, search, and cleanup on potentially skewed trees.",
          "complexity": "O(n) time, O(1) space"
        },
        {
          "title": "O(n) Worst-Case Search & Build",
          "explanation": "Inserting sorted keys into an unbalanced BST produces a skewed tree and `O(n^2)` total build time.",
          "workaround": "Use a self-balancing tree (AVL / Red-Black) or shuffle inputs before plain BST insertion, or rebuild via midpoint recursion.",
          "complexity": "O(n) rebuild / O(n log n) balanced"
        },
        {
          "title": "50% Wasted Child Pointer Space",
          "explanation": "Every node allocates both `left` and `right` pointers even though only one is ever populated.",
          "workaround": "If you actually want a linear chain, use `std::forward_list` or `std::vector` instead of a binary tree node.",
          "complexity": "2x pointer overhead"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* newNode(int val) {\n    Node* temp = new Node;\n    temp->data = val;\n    temp->left = nullptr;\n    temp->right = nullptr;\n    return temp;\n}\n\nNode* insertRightSkew(Node* root, int val) {\n    if (root == nullptr) return newNode(val);\n    Node* cur = root;\n    while (cur->right != nullptr) cur = cur->right;\n    cur->right = newNode(val);\n    return root;\n}\n\nint height(Node* root) {\n    if (root == nullptr) return 0;\n    int lh = height(root->left);\n    int rh = height(root->right);\n    return 1 + (lh > rh ? lh : rh);\n}\n\nbool search(Node* root, int val) {\n    if (root == nullptr) return false;\n    if (root->data == val) return true;\n    if (val < root->data) return search(root->left, val);\n    return search(root->right, val);\n}\n\nvoid storeInorder(Node* root, int arr[], int &idx) {\n    if (root == nullptr) return;\n    storeInorder(root->left, arr, idx);\n    arr[idx++] = root->data;\n    storeInorder(root->right, arr, idx);\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nNode* buildBalanced(int arr[], int start, int end) {\n    if (start > end) return nullptr;\n    int mid = (start + end) / 2;\n    Node* root = newNode(arr[mid]);\n    root->left = buildBalanced(arr, start, mid - 1);\n    root->right = buildBalanced(arr, mid + 1, end);\n    return root;\n}\n\nint main() {\n    int vals[] = {10, 20, 30, 40, 50};\n    int n = 5;\n\n    // 1. Build a right-skewed BST (height = n)\n    Node* skewed = nullptr;\n    for (int i = 0; i < n; i++) {\n        skewed = insertRightSkew(skewed, vals[i]);\n    }\n    cout << \"Skewed root: \" << skewed->data << \" | height: \" << height(skewed) << endl;\n    cout << \"Skewed inorder: \";\n    inorder(skewed);\n    cout << endl;\n    cout << \"Search 50 in skewed: \" << (search(skewed, 50) ? \"Found\" : \"Not Found\") << endl;\n\n    // 2. Convert skewed tree into a balanced BST\n    int arr[100];\n    int idx = 0;\n    storeInorder(skewed, arr, idx);\n    Node* balanced = buildBalanced(arr, 0, idx - 1);\n\n    cout << \"Balanced root: \" << balanced->data << \" | height: \" << height(balanced) << endl;\n    cout << \"Balanced inorder: \";\n    inorder(balanced);\n    cout << endl;\n    return 0;\n}\n",
    "scratchOutput": "Skewed root: 10 | height: 5\nSkewed inorder: 10 20 30 40 50 \nSearch 50 in skewed: Found\nBalanced root: 30 | height: 3\nBalanced inorder: 10 20 30 40 50 \n",
    "codeSections": [
      {
        "title": "Building a Right-Skewed Tree",
        "explanation": "`insertRightSkew()` attaches every new sorted value to the rightmost leaf, creating a linked-list-like chain of height `n`."
      },
      {
        "title": "Height & Worst-Case Search",
        "explanation": "`height()` confirms the skewed tree has height `5` for `5` nodes, so searching for `50` visits every node (`O(n)`)."
      },
      {
        "title": "Inorder Extraction",
        "explanation": "`storeInorder()` copies the tree keys into `arr[]` in sorted ascending order."
      },
      {
        "title": "Conversion to Balanced BST",
        "explanation": "`buildBalanced()` picks the middle element repeatedly, shrinking the height from `5` down to `3`."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "No STL container is intentionally a skewed binary tree—in fact, `std::set` and `std::map` exist specifically to *prevent* skewing via Red-Black balancing. If you want a linear chain with no unused pointer, use `std::forward_list` or `std::vector`.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Create a right-skewed binary tree from sorted numbers, show its worst-case height, and convert it into a balanced BST with minimal height.",
      "approach": [
        "Insert `{10, 20, 30, 40, 50}` only along `right` pointers to form a right-skewed chain.",
        "Measure its height with `height()` and notice it equals `n` (degraded linked list).",
        "Collect all node values in sorted order using `storeInorder()`.",
        "Pass that sorted array to `buildBalanced(arr, 0, idx - 1)` to build a balanced BST."
      ],
      "explanation": [
        {
          "line": "while (cur->right != nullptr) cur = cur->right;",
          "note": "Walks straight down the right chain, mimicking what happens when sorted keys enter a plain BST."
        },
        {
          "line": "return 1 + (lh > rh ? lh : rh);",
          "note": "Tree height is 1 plus the taller of the left and right subtrees."
        },
        {
          "line": "storeInorder(skewed, arr, idx);",
          "note": "Saves the keys in sorted order into `arr[]` and tracks total count in `idx`."
        },
        {
          "line": "int mid = (start + end) / 2;",
          "note": "Places the median at the root so both subtrees have almost equal size."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10..50 right-skewed",
          "detail": "Chain is `10 -> 20 -> 30 -> 40 -> 50`. Root = `10`, height = `5`."
        },
        {
          "step": "Search 50",
          "detail": "Walks all 5 nodes from `10` to `50` -> `Found`."
        },
        {
          "step": "storeInorder",
          "detail": "Fills `arr = {10, 20, 30, 40, 50}`, `idx = 5`."
        },
        {
          "step": "buildBalanced",
          "detail": "Root becomes `30`; left subtree has `10,20`, right has `40,50`. Height drops from `5` to `3`."
        }
      ],
      "timeComplexity": "Building the right-skewed tree takes **O(n^2)** (walking to the end each time), `search` on a skewed tree is **O(n)**, and converting via `storeInorder` + `buildBalanced` takes **O(n)** time. Searching the balanced BST improves to **O(log n)**."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n)",
        "avg": "O(n^2)",
        "worst": "O(n^2)",
        "space": "O(n)",
        "why": "Without a tail pointer each of n appends walks the chain; O(n) if a tail pointer is maintained."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "O(1) only if inserting at the root; appending to the tail walks all n nodes."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Root match is O(1); finding the deepest node checks every element."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "No random access; sequential pointer traversal required."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Requires locating the target along the linear spine first."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Root removal is O(1); arbitrary node requires linear predecessor scan."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(1) / O(n)",
        "why": "Visits n nodes; O(1) space iteratively, O(n) call stack recursively."
      }
    ],
    "note": "Rebalancing a skewed tree of `n` nodes into an optimal height-balanced BST takes `O(n)` time when already sorted (or `O(n log n)` if unsorted)."
  },
  "practicalUses": {
    "realWorld": [
      "Modeling worst-case degradation in indexing systems lacking rebalancing",
      "Debugging stack-overflow crashes caused by recursive tree algorithms on sorted inputs"
    ],
    "programming": [
      "Adversarial unit tests verifying BST implementations resist sorted-input degeneration",
      "Flattening ASTs or DOM-like trees into sequential right-skewed lists"
    ],
    "competitive": [
      "Worst-case input construction to hack naive BST submissions",
      "In-place flattening and BST-to-balanced-BST transformation problems"
    ],
    "interviews": [
      "Explaining why BST worst-case time complexity is `O(n)` rather than `O(log n)`",
      "Converting a skewed BST to a balanced BST (LeetCode 1382)",
      "Flattening a binary tree to a right-skewed linked list (LeetCode 114)"
    ],
    "algorithms": [
      "Midpoint divide-and-conquer rebalancing",
      "DSW (Day-Stout-Warren) in-place tree balancing algorithm",
      "Morris traversal / tree flattening into right-skewed chains"
    ],
    "problems": [
      "Flatten Binary Tree to Linked List (LeetCode 114)",
      "Increasing Order Search Tree (LeetCode 897)",
      "Balance a Binary Search Tree (LeetCode 1382)",
      "Maximum Depth of Binary Tree (LeetCode 104)"
    ]
  }
});
