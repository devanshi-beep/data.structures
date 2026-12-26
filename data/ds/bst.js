window.DSA_REGISTER_DS({
  "id": "bst",
  "num": 23,
  "category": "C",
  "title": "Binary Search Trees (BST)",
  "shortDesc": "Ordered binary tree where every left subtree holds smaller keys and every right subtree holds larger keys, enabling fast search and sorted traversal.",
  "parentRelationship": "Specializes `Binary Trees` (#22) by adding the BST ordering invariant. Direct parent of self-balancing variants `AVL Trees` (#24) and `Red-Black Trees` (#25).",
  "tags": [
    "Ordered",
    "Search Tree",
    "Inorder Sorted",
    "Pointer-Based",
    "No Auto-Balance"
  ],
  "intro": {
    "what": "A **Binary Search Tree (BST)** is a binary tree obeying the strict ordering invariant: for every node `x`, every key in `x->left` is strictly **less than** `x->data`, and every key in `x->right` is strictly **greater than** `x->data` (duplicates are typically ignored or stored via count).",
    "purpose": "Support dynamic sorted collections with fast search, insertion, deletion, min/max lookup, predecessor/successor queries, and sorted iteration.",
    "whyDeveloped": "Sorted arrays allow `O(log n)` binary search but cost `O(n)` to insert or delete; linked lists allow cheap structural edits but cost `O(n)` to search. BSTs combine linked structure with binary-search partitioning.",
    "problemSolved": "Eliminates the `O(n)` shifting cost of sorted arrays while enabling binary-search-style pruning at every step during lookup, achieving `O(log n)` on balanced trees.",
    "whereUsed": [
      "Teaching foundation for balanced trees (`AVL`, `Red-Black`, `Splay`, `Treap`)",
      "Symbol tables and lightweight in-memory sorted indexes",
      "Range queries and predecessor/successor lookups",
      "Dynamic leaderboards when augmented with subtree sizes"
    ],
    "whenToUse": [
      "Data arrives in roughly random order and you need simple dynamic sorted operations",
      "You need sorted traversal (`inorder`), `min`/`max`, or range queries",
      "Prototyping or interview problems explicitly targeting BST invariants"
    ],
    "whenToAvoid": [
      "Input can be sorted or nearly sorted — raw BST degenerates into a `O(n)` linked list (use `AVL` or `Red-Black` / `std::set` instead)",
      "You only need equality lookup without ordering — use `std::unordered_map` / `std::unordered_set`"
    ]
  },
  "internalWorking": {
    "overview": "Every comparison against `cur->data` eliminates one entire subtree from consideration. Unlike an array binary search that computes `mid = (l+r)/2`, a BST stores the partitioning pivots structurally via `left` and `right` pointers.",
    "memoryLayout": "Heap-allocated nodes identical to a general binary tree (`data`, `left`, `right`). Non-contiguous layout leads to more cache misses than a sorted `std::vector`, though pointer updates never shift other elements.",
    "organization": "Values are strictly ordered by key across subtrees: `max(left) < node < min(right)`. As a direct consequence, an **inorder traversal always emits keys in strictly ascending sorted order**.",
    "accessMechanism": "Starting at `root`, walk left if `key < cur->data`, right if `key > cur->data`, or stop when equal or `nullptr`. Search depth equals the distance from `root` to the target.",
    "properties": [
      "Global invariant: not just `left < node < right` locally, but ALL descendants in left are `< node` and ALL in right are `> node`",
      "Inorder traversal produces sorted ascending output",
      "Minimum key is the leftmost node; maximum key is the rightmost node",
      "Worst-case shape (inserting `10, 20, 30, 40, 50` in order) is a skewed chain of height `n - 1`",
      "Inorder successor of a node with a right child is the minimum node in its right subtree"
    ],
    "allocation": "Dynamic heap allocation per node. Deletes free individual nodes immediately without reallocating arrays or shifting siblings.",
    "pointersRefs": "Uses `left` and `right` pointers initialized to `nullptr`. Recursive insert/delete return the updated subtree root pointer so parent links rewire cleanly (e.g. `node->left = deleteHelper(...)`).",
    "diagram": "         [30]           Inorder: 10, 20, 30, 40, 50\n        /    \\          (always sorted!)\n     [20]    [40]\n     /          \\\n  [10]          [50]\n\nAll keys < 30 live in left subtree.\nAll keys > 30 live in right subtree."
  },
  "crud": {
    "create": {
      "summary": "Walk down from `root` following BST comparisons and attach the new key at the resulting `nullptr` leaf slot.",
      "details": [
        "If `key < cur->data`, descend left; if `key > cur->data`, descend right",
        "Duplicate keys are ignored (preserving strict uniqueness)",
        "Inserting in sorted order creates a skewed linked list of height `n - 1`"
      ]
    },
    "read": {
      "summary": "Follow left/right comparisons from `root` for `O(h)` lookup, or traverse inorder for sorted output.",
      "details": [
        "`search(key)` runs iteratively in `O(h)` time and `O(1)` extra space",
        "`findMin()` walks `left` until `nullptr`; `findMax()` walks `right` until `nullptr`",
        "`inorder()` prints every key in sorted ascending order"
      ]
    },
    "update": {
      "summary": "NEVER mutate `node->data` in place when keys change — **delete `oldKey` and insert `newKey`** to preserve BST ordering.",
      "details": [
        "Verify `oldKey` exists and `newKey` does not collide with an existing key",
        "Call `deleteElement(oldKey)` followed by `insert(newKey)`",
        "Wait: mutating a key directly would silently break BST ordering and invalidate future searches!"
      ]
    },
    "deleteOp": {
      "summary": "Remove the node while handling all **3 canonical BST deletion cases**.",
      "details": [
        "**Case 1 (Leaf):** Delete node and return `nullptr` to parent",
        "**Case 2 (1 child):** Bypass node by returning its single non-null child pointer and deleting the node",
        "**Case 3 (2 children):** Find the inorder successor (`findMinNode(node->right)`), copy its value into `node->data`, and recursively delete the successor from `node->right` (guaranteed to be Case 1 or 2)"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "BST bst;",
        "state": "root = nullptr (empty)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 30, 20, 40, 10, 50",
        "state": "Root 30 -> (20->10, 40->50); Inorder: [10, 20, 30, 40, 50]"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(40), findMin(), findMax()",
        "state": "40 -> Found; Min=10, Max=50"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35) [delete 30 + insert 35]",
        "state": "Delete 30 (2 children -> succ 40); insert 35; Inorder: [10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20) [1-child case]",
        "state": "20 bypassed by child 10; Inorder: [10, 35, 40, 50]"
      },
      {
        "step": "6. Final",
        "operation": "insert(32), delete(35), delete(10)",
        "state": "Inorder: [32, 40, 50]; Valid BST = Yes"
      }
    ],
    "specialCases": {
      "summary": "Unbalanced BSTs provide zero worst-case height guarantee, and keys must never be edited in place.",
      "limitations": [
        {
          "title": "Degeneration to Skewed Tree",
          "explanation": "Inserting sorted (`10, 20, 30, 40, 50`) or reverse-sorted keys produces height `n - 1`, degrading search/insert/delete to `O(n)`.",
          "workaround": "Use a self-balancing BST (`AVL` or `Red-Black Tree` / `std::set`) in production code.",
          "complexity": "O(n) worst"
        },
        {
          "title": "In-Place Key Mutation Corrupts Tree",
          "explanation": "Directly changing `node->data` can place a key in the wrong subtree.",
          "workaround": "Always update keys via `deleteElement(oldKey)` followed by `insert(newKey)`.",
          "complexity": "O(h)"
        },
        {
          "title": "Duplicate Keys",
          "explanation": "Strict BST ordering forbids duplicate keys in standard definitions.",
          "workaround": "Ignore duplicates, maintain a `count` field per node, or use a `multiset` convention (`<=` left, `>` right).",
          "complexity": "O(1) policy"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nstruct Node {\n    int data;\n    Node* left;\n    Node* right;\n};\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->left = nullptr;\n    n->right = nullptr;\n    return n;\n}\n\nNode* insert(Node* root, int val) {\n    if (root == nullptr) return createNode(val);\n    if (val < root->data) root->left = insert(root->left, val);\n    else if (val > root->data) root->right = insert(root->right, val);\n    return root;\n}\n\nbool search(Node* root, int key) {\n    if (root == nullptr) return false;\n    if (root->data == key) return true;\n    if (key < root->data) return search(root->left, key);\n    return search(root->right, key);\n}\n\nNode* findMin(Node* root) {\n    while (root != nullptr && root->left != nullptr) {\n        root = root->left;\n    }\n    return root;\n}\n\nNode* findMax(Node* root) {\n    while (root != nullptr && root->right != nullptr) {\n        root = root->right;\n    }\n    return root;\n}\n\nNode* deleteNode(Node* root, int key) {\n    if (root == nullptr) return nullptr;\n\n    if (key < root->data) {\n        root->left = deleteNode(root->left, key);\n    } else if (key > root->data) {\n        root->right = deleteNode(root->right, key);\n    } else {\n        // Case 1: leaf or only right child\n        if (root->left == nullptr) {\n            Node* temp = root->right;\n            delete root;\n            return temp;\n        }\n        // Case 2: only left child\n        if (root->right == nullptr) {\n            Node* temp = root->left;\n            delete root;\n            return temp;\n        }\n        // Case 3: two children (copy inorder successor)\n        Node* succ = findMin(root->right);\n        root->data = succ->data;\n        root->right = deleteNode(root->right, succ->data);\n    }\n    return root;\n}\n\nNode* update(Node* root, int oldVal, int newVal) {\n    if (!search(root, oldVal) || search(root, newVal)) return root;\n    root = deleteNode(root, oldVal);\n    root = insert(root, newVal);\n    return root;\n}\n\nvoid inorder(Node* root) {\n    if (root == nullptr) return;\n    inorder(root->left);\n    cout << root->data << \" \";\n    inorder(root->right);\n}\n\nvoid preorder(Node* root) {\n    if (root == nullptr) return;\n    cout << root->data << \" \";\n    preorder(root->left);\n    preorder(root->right);\n}\n\nvoid levelOrder(Node* root) {\n    if (root == nullptr) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \" \";\n        if (curr->left != nullptr) q.push(curr->left);\n        if (curr->right != nullptr) q.push(curr->right);\n    }\n}\n\nint main() {\n    Node* root = nullptr;\n    int values[] = {30, 20, 40, 10, 50};\n    for (int i = 0; i < 5; i++) {\n        root = insert(root, values[i]);\n    }\n\n    cout << \"Inorder    : \"; inorder(root); cout << \"\\n\";\n    cout << \"Preorder   : \"; preorder(root); cout << \"\\n\";\n    cout << \"Level-order: \"; levelOrder(root); cout << \"\\n\";\n    cout << \"Min = \" << findMin(root)->data << \", Max = \" << findMax(root)->data << \"\\n\";\n    cout << \"Search 40: \" << (search(root, 40) ? \"Found\" : \"Not found\") << \"\\n\";\n    cout << \"Search 25: \" << (search(root, 25) ? \"Found\" : \"Not found\") << \"\\n\";\n\n    root = update(root, 30, 35);\n    cout << \"After update 30 -> 35 (inorder): \"; inorder(root); cout << \"\\n\";\n\n    root = deleteNode(root, 20);\n    cout << \"After delete 20 (2-child): \"; inorder(root); cout << \"\\n\";\n\n    root = deleteNode(root, 35);\n    cout << \"After delete 35 (1-child): \"; inorder(root); cout << \"\\n\";\n\n    root = deleteNode(root, 10);\n    cout << \"After delete 10 (leaf): \"; inorder(root); cout << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "Inorder    : 10 20 30 40 50 \nPreorder   : 30 20 10 40 50 \nLevel-order: 30 20 40 10 50 \nMin = 10, Max = 50\nSearch 40: Found\nSearch 25: Not found\nAfter update 30 -> 35 (inorder): 10 20 35 40 50 \nAfter delete 20 (2-child): 10 35 40 50 \nAfter delete 35 (1-child): 10 40 50 \nAfter delete 10 (leaf): 40 50 ",
    "codeSections": [
      {
        "title": "Recursive Insert & Search",
        "explanation": "Compares the key with `root->data` and goes left for smaller values or right for larger values, rejecting duplicates."
      },
      {
        "title": "Min & Max Helpers",
        "explanation": "`findMin` follows left pointers to the smallest key; `findMax` follows right pointers to the largest key."
      },
      {
        "title": "All 3 Deletion Cases",
        "explanation": "`deleteNode` handles leaf nodes, 1-child nodes, and 2-child nodes by replacing the deleted key with its inorder successor."
      },
      {
        "title": "Safe Update",
        "explanation": "`update(oldVal, newVal)` deletes the old key and inserts the new key so the BST ordering rule is never broken."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> / std::map<K, V>",
    "stlNote": "C++17 does not include an unbalanced BST, because `std::set` and `std::map` provide a **self-balancing BST** (Red-Black Tree in GCC/Clang/MSVC) guaranteeing `O(log n)` worst-case height while supporting the exact same ordered operations.",
    "stlCode": "#include <iostream>\n#include <set>\nusing namespace std;\n\nvoid printSet(string label, set<int>& s) {\n    cout << label << \": \";\n    for (int x : s) cout << x << \" \";\n    cout << \"\\n\";\n}\n\nint main() {\n    set<int> bst = {30, 20, 40, 10, 50};\n    printSet(\"Initial set\", bst);\n\n    cout << \"Search 30: \" << (bst.find(30) != bst.end() ? \"Found\" : \"Not found\") << \"\\n\";\n    cout << \"Min = \" << *bst.begin() << \", Max = \" << *bst.rbegin() << \"\\n\";\n    cout << \"lower_bound(25) = \" << *bst.lower_bound(25) << \"\\n\";\n\n    // Update 30 -> 35 (erase + insert)\n    if (bst.erase(30)) bst.insert(35);\n    printSet(\"After update 30 -> 35\", bst);\n\n    // Delete 20\n    bst.erase(20);\n    printSet(\"After delete 20\", bst);\n    return 0;\n}\n",
    "stlOutput": "Initial set: 10 20 30 40 50 \nSearch 30: Found\nMin = 10, Max = 50\nlower_bound(25) = 30\nAfter update 30 -> 35: 10 20 35 40 50 \nAfter delete 20: 10 35 40 50 ",
    "stlHighlights": [
      {
        "aspect": "Ordering Guarantee",
        "detail": "Elements stay strictly sorted; iterating `begin()` to `end()` performs an inorder traversal."
      },
      {
        "aspect": "Balanced vs Raw BST",
        "detail": "Guaranteed `O(log n)` insert/erase/find even when keys arrive already sorted."
      },
      {
        "aspect": "Update Pattern",
        "detail": "Keys in `std::set` are `const` precisely to prevent corrupting the tree; you erase and re-insert (or use C++17 `extract()` node handle)."
      },
      {
        "aspect": "Range Queries",
        "detail": "`lower_bound(x)` and `upper_bound(x)` run in `O(log n)` time."
      }
    ],
    "codeGuide": {
      "problem": "Implement a Binary Search Tree with insert, search, min/max, all 3 deletion cases, safe update, and traversals.",
      "approach": [
        "Maintain the BST invariant: all keys in the left subtree are smaller, and all keys in the right subtree are larger.",
        "Recurse left or right at each node for fast search, insert, and delete.",
        "For 2-child deletion, replace the node's key with the smallest key in its right subtree (inorder successor), then delete that successor."
      ],
      "explanation": [
        {
          "line": "if (val < root->data) root->left = insert(root->left, val);",
          "note": "Attaches the new key in the correct subtree while keeping existing links intact."
        },
        {
          "line": "if (root->left == nullptr) { Node* temp = root->right; delete root; return temp; }",
          "note": "Handles both a leaf (returns nullptr) and a node with only a right child."
        },
        {
          "line": "Node* succ = findMin(root->right); root->data = succ->data;",
          "note": "The inorder successor is guaranteed to be greater than everything on the left and smaller than the rest of the right subtree."
        },
        {
          "line": "root = deleteNode(root, oldVal); root = insert(root, newVal);",
          "note": "Changing `data` directly could break BST order, so delete + re-insert keeps it valid."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 30, 20, 40, 10, 50",
          "detail": "Root is 30; left subtree has 20->10; right subtree has 40->50. Inorder prints sorted: 10 20 30 40 50."
        },
        {
          "step": "update(30, 35)",
          "detail": "Deletes root 30 (successor 40 moves to root), then inserts 35 as right child of 20."
        },
        {
          "step": "deleteNode(20)",
          "detail": "2-child case: node 20 has children 10 and 35, so inorder successor 35 replaces 20."
        },
        {
          "step": "deleteNode(35)",
          "detail": "1-child case: node 35 now has only left child 10, so 10 moves up."
        },
        {
          "step": "deleteNode(10)",
          "detail": "Leaf case: node 10 has no children and is simply freed, leaving [40, 50]."
        }
      ],
      "timeComplexity": "Average Insert / Search / Delete: O(log n) | Worst (skewed tree): O(n) | Inorder traversal: O(n)."
    },
    "stlGuide": {
      "problem": "Perform sorted BST operations using C++ STL instead of writing raw node pointers.",
      "approach": [
        "Use `std::set<int>`, which is implemented as a self-balancing Red-Black Tree.",
        "Iterate with range-based `for` for sorted (inorder) output, and use `begin()`, `rbegin()`, and `lower_bound()` for ordered queries."
      ],
      "explanation": [
        {
          "line": "set<int> bst = {30, 20, 40, 10, 50};",
          "note": "Automatically inserts keys in sorted order with no duplicates."
        },
        {
          "line": "bst.find(30) != bst.end()",
          "note": "Searches the balanced tree in O(log n) time."
        },
        {
          "line": "*bst.lower_bound(25)",
          "note": "Returns the first key >= 25 in O(log n)."
        },
        {
          "line": "if (bst.erase(30)) bst.insert(35);",
          "note": "Keys inside `std::set` cannot be edited in place, so erase + insert safely updates a key."
        }
      ],
      "dryRun": [
        {
          "step": "Initialize {30, 20, 40, 10, 50}",
          "detail": "Stored sorted as 10 20 30 40 50."
        },
        {
          "step": "Query min/max/lower_bound",
          "detail": "Min=10, Max=50, first element >= 25 is 30."
        },
        {
          "step": "Update 30 -> 35 & delete 20",
          "detail": "Set becomes 10 20 35 40 50, then 10 35 40 50."
        }
      ],
      "timeComplexity": "Insert / Erase / Find / lower_bound: O(log n) worst-case."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n²)",
        "space": "O(n)",
        "why": "Inserting `n` keys takes `O(h)` each: `O(n log n)` balanced, `O(n²)` if sorted input creates a skew."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Descends root-to-leaf path; recursive stack depth equals height `h`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Iterative descent eliminates one subtree per step; `O(n)` if skewed."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(1)",
        "why": "Accessed by key comparison along a root-to-node path (no index access)."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Implemented as `search` + `delete` + `insert` to preserve BST ordering."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Locates target and optionally inorder successor in the same downward path."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(h)",
        "why": "Inorder visits every node once in sorted order."
      }
    ],
    "note": "In interviews, always state BST complexity in terms of height `h` (`O(h)`), explaining that `h = O(log n)` on average for random inputs and `h = O(n)` worst-case when skewed."
  },
  "practicalUses": {
    "realWorld": [
      "Conceptual basis for database & filesystem indexes",
      "In-memory ordered symbol tables",
      "Auto-complete ranges when combined with lexicographical keys"
    ],
    "programming": [
      "Sorted dynamic sets and maps",
      "Finding closest/floor/ceiling values",
      "Maintaining running order statistics"
    ],
    "competitive": [
      "Building trees for offline validation",
      "Augmented BST / Treap / PBDS ordered_set problems",
      "Recovering swapped BST nodes"
    ],
    "interviews": [
      "Validate BST with min/max range bounds",
      "Delete a node handling all 3 cases",
      "Lowest Common Ancestor in BST (`O(h)`)",
      "Kth smallest element via inorder"
    ],
    "algorithms": [
      "Inorder successor & predecessor",
      "BST construction from preorder/sorted array",
      "Two-sum in BST using two iterators"
    ],
    "problems": [
      "Validate Binary Search Tree (LC 98)",
      "Delete Node in a BST (LC 450)",
      "Kth Smallest Element in a BST (LC 230)",
      "Lowest Common Ancestor of a BST (LC 235)"
    ]
  }
});
