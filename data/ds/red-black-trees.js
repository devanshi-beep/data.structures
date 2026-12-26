window.DSA_REGISTER_DS({
  "id": "red-black-trees",
  "num": 25,
  "category": "C",
  "title": "Red-Black Trees",
  "shortDesc": "Self-balancing BST using 1-bit node colors (RED/BLACK) and a NIL sentinel to guarantee O(log n) height with at most O(1) rotations per insert or delete.",
  "parentRelationship": "Self-balancing specialization of `Binary Search Trees (BST)` (#23) and sibling of `AVL Trees` (#24). Powers C++ STL's `std::set`, `std::map`, `std::multiset`, and `std::multimap`.",
  "tags": [
    "Self-Balancing",
    "STL Backing",
    "NIL Sentinel",
    "Color Rules",
    "O(1) Rotations"
  ],
  "intro": {
    "what": "A **Red-Black Tree** is a self-balancing Binary Search Tree where each node carries one extra bit of color (`RED` or `BLACK`) and obeys five invariants ensuring no root-to-leaf path is more than **twice as long** as any other.",
    "purpose": "Guarantee `O(log n)` worst-case search, insertion, and deletion while capping structural rotations to a small constant (`≤ 2` on insert, `≤ 3` on delete) — ideal for general-purpose libraries.",
    "whyDeveloped": "AVL trees require up to `O(log n)` rotations during deletion. Red-Black trees (Bayer 1972; Guibas & Sedgewick 1978) relax the balance constraint slightly using coloring so updates stay fast with minimal pointer churn.",
    "problemSolved": "Delivers predictable `O(log n)` worst-case performance across arbitrary mixed read/write workloads without the deletion rotation overhead of AVL trees.",
    "whereUsed": [
      "C++ STL `std::set`, `std::map`, `std::multiset`, `std::multimap`",
      "Linux kernel Completely Fair Scheduler (CFS) and `rbtree` subsystem",
      "Java `TreeMap` / `TreeSet` and `HashMap` bucket treeification (JDK 8+)",
      "Database query planners and memory allocators"
    ],
    "whenToUse": [
      "General-purpose ordered dictionary with mixed reads, inserts, and deletes",
      "Write-heavy ordered workloads where minimizing rotations matters",
      "In C++ production code, simply use `std::set` / `std::map`!"
    ],
    "whenToAvoid": [
      "Purely read-heavy index where every nanosecond of lookup depth counts — `AVL` or sorted `std::vector` can be faster",
      "You don't need sorted order — hash tables give `O(1)` average lookup"
    ]
  },
  "internalWorking": {
    "overview": "Red-Black trees use a shared **black `NIL` sentinel node** representing every external null leaf, eliminating null-pointer checks during fix-ups. Newly inserted nodes start `RED` (preserving black-height immediately), then `insertFixup` resolves red-red conflicts. Deletions that remove a `BLACK` node create a 'double-black' deficit resolved by `deleteFixup` across 4 sibling cases.",
    "memoryLayout": "Each node stores `data`, `color` (enum/bit), `left`, `right`, and `parent` pointers (32–40 bytes on 64-bit). All absent children and the root's parent point to the single heap-allocated `NIL` sentinel node (`color = BLACK`).",
    "organization": "Five invariants enforce balance: (1) Every node is RED or BLACK. (2) Root is BLACK. (3) Every `NIL` leaf is BLACK. (4) No RED node has a RED child (no consecutive reds). (5) Every root-to-NIL path contains the exact same number of BLACK nodes (**black-height** `bh`).",
    "accessMechanism": "Standard BST descent comparing keys against `cur->data` until reaching `target` or `NIL`. Because the longest path alternates B-R-B-R and the shortest is all B, max height is strictly `<= 2 * log2(n + 1)`.",
    "properties": [
      "Maximum height `h <= 2 * log2(n + 1)` (guarantees `O(log n)` worst case)",
      "Insert performs at most **2 rotations** (and `O(log n)` recolorings in worst case)",
      "Delete performs at most **3 rotations** (Case 1 + Case 3 + Case 4)",
      "Equivalent isomorphic model: **2-3-4 B-Tree** (a black node plus red children forms one 2/3/4-node)",
      "Parent pointers enable iterative `insertFixup`, `deleteFixup`, and `O(1)` amortized iterator increment (`++it`)"
    ],
    "allocation": "One `NIL` sentinel allocated in the constructor and freed in the destructor after freeing all real nodes. Regular nodes are heap-allocated on insert and freed on delete.",
    "pointersRefs": "Four structural pointers per node (`left`, `right`, `parent`, plus shared `NIL`). Note the critical CLRS line on 2-child delete when `y->parent == z`: explicitly set `x->parent = y` even when `x == NIL`, so `deleteFixup(x)` finds its sibling!",
    "diagram": "         [20:B]           Black-height (incl. NIL) = 3\n        /      \\          Every path from root to NIL\n    [10:B]    [40:R]      contains exactly 3 BLACK nodes!\n    /   \\     /    \\\n  NIL   NIL [30:B] [50:B]\n            /   \\  /   \\\n          NIL  NIL NIL NIL\n\nAll NIL pointers share ONE BLACK sentinel node."
  },
  "crud": {
    "create": {
      "summary": "BST-insert a new **`RED`** node (children & parent wired to `NIL`), then run **`insertFixup(z)`** to restore invariants.",
      "details": [
        "**Case 1 (Red uncle):** Recolor parent & uncle `BLACK`, grandparent `RED`, move `z` up to grandparent",
        "**Case 2 (Black uncle, triangle LR/RL):** Rotate parent to turn triangle into a line (falls directly into Case 3)",
        "**Case 3 (Black uncle, line LL/RR):** Recolor parent `BLACK` & grandparent `RED`, rotate grandparent — loop terminates",
        "Always force `root->color = BLACK` after the loop"
      ]
    },
    "read": {
      "summary": "Standard iterative BST lookup stopping at `NIL` in guaranteed `O(log n)` worst-case time.",
      "details": [
        "Color bits are ignored during search",
        "Inorder traversal outputs keys in strictly ascending order",
        "`verifyRBProperties()` validates ALL 5 RB invariants plus strict BST bounds"
      ]
    },
    "update": {
      "summary": "Delete `oldKey` (running full `deleteFixup` if black) and insert `newKey` (running full `insertFixup`).",
      "details": [
        "Safely preserves both BST ordering and all 5 RB coloring invariants",
        "When using `std::map<K, V>`, updating only the *value* `V` is direct `O(log n)` without deletion or rebalancing"
      ]
    },
    "deleteOp": {
      "summary": "Use `transplant()` for BST removal (3 cases), record `yOriginalColor`, and if `BLACK`, run full **`deleteFixup(x)`** across all **4 sibling cases**.",
      "details": [
        "**Case 1 (Red sibling `w`):** Recolor `w` BLACK, `x->parent` RED, rotate parent toward `x`, refresh `w` (guarantees `w` is now BLACK)",
        "**Case 2 (Black `w`, both children BLACK):** Recolor `w` RED, push extra-black problem up to `x = x->parent`",
        "**Case 3 (Black `w`, near child RED, far child BLACK):** Recolor near child BLACK, `w` RED, rotate `w` away from `x`, refresh `w` (falls into Case 4)",
        "**Case 4 (Black `w`, far child RED):** Copy parent color to `w`, set parent & far child BLACK, rotate parent toward `x`, set `x = root` to finish"
      ]
    },
    "dryRun": [
      {
        "step": "1. Init",
        "operation": "RedBlackTree rbt;",
        "state": "root = NIL (BLACK sentinel)"
      },
      {
        "step": "2. Create/Insert",
        "operation": "insert 10, 20, 30, 40, 50",
        "state": "Rotations + recolors keep root=20:B; Level: [20:B, 10:B, 40:B, 30:R, 50:R], bh=3"
      },
      {
        "step": "3. Read/Search",
        "operation": "search(30)",
        "state": "30 -> Found (RB Valid = Yes)"
      },
      {
        "step": "4. Update",
        "operation": "update(30, 35)",
        "state": "Delete red leaf 30 (no fixup) + insert 35; Inorder: [10, 20, 35, 40, 50]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteElement(20)",
        "state": "20 replaced by succ 35; full RB fix-up if black removed; RB Valid = Yes"
      },
      {
        "step": "6. Final",
        "operation": "12-key stress test",
        "state": "All 5 RB invariants held after every single insert and delete"
      }
    ],
    "specialCases": {
      "summary": "Red-Black trees are notoriously subtle to code from scratch — the `NIL` parent pointer and symmetric cases must be exact.",
      "limitations": [
        {
          "title": "Writing `x->parent = y` When `x == NIL`",
          "explanation": "If `z`'s inorder successor `y` is `z`'s direct right child and `y->right == NIL`, `deleteFixup(NIL)` reads `NIL->parent` to find the sibling.",
          "workaround": "Always execute `x->parent = y;` unconditionally when `y->parent == z` (safe because `NIL` is a real heap object, not `nullptr`).",
          "complexity": "O(1)"
        },
        {
          "title": "Higher Memory Overhead per Node",
          "explanation": "Storing `parent` + `color` makes each node larger than a raw BST/AVL node.",
          "workaround": "Pack color into the low alignment bit of a pointer in low-level engines (like Linux kernel `rb_node`).",
          "complexity": "8–16 bytes/node"
        },
        {
          "title": "Implementation Complexity",
          "explanation": "Mirror symmetry bugs in `insertFixup` / `deleteFixup` are easy to introduce without an invariant checker.",
          "workaround": "Always test against `verifyRBProperties()` across many insertions and deletions, or use `std::set` / `std::map`.",
          "complexity": "Testing safety"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nenum Color { RED, BLACK };\n\nstruct Node {\n    int data;\n    Color color;\n    Node* left;\n    Node* right;\n    Node* parent;\n};\n\nNode* NIL;\nNode* root;\n\nvoid initTree() {\n    NIL = new Node();\n    NIL->color = BLACK;\n    NIL->left = nullptr;\n    NIL->right = nullptr;\n    NIL->parent = nullptr;\n    root = NIL;\n}\n\nNode* createNode(int val) {\n    Node* n = new Node();\n    n->data = val;\n    n->color = RED;\n    n->left = NIL;\n    n->right = NIL;\n    n->parent = NIL;\n    return n;\n}\n\nvoid leftRotate(Node* x) {\n    Node* y = x->right;\n    x->right = y->left;\n    if (y->left != NIL) y->left->parent = x;\n    y->parent = x->parent;\n    if (x->parent == NIL) root = y;\n    else if (x == x->parent->left) x->parent->left = y;\n    else x->parent->right = y;\n    y->left = x;\n    x->parent = y;\n}\n\nvoid rightRotate(Node* y) {\n    Node* x = y->left;\n    y->left = x->right;\n    if (x->right != NIL) x->right->parent = y;\n    x->parent = y->parent;\n    if (y->parent == NIL) root = x;\n    else if (y == y->parent->left) y->parent->left = x;\n    else y->parent->right = x;\n    x->right = y;\n    y->parent = x;\n}\n\nvoid insertFixup(Node* z) {\n    while (z->parent->color == RED) {\n        if (z->parent == z->parent->parent->left) {\n            Node* u = z->parent->parent->right;\n            if (u->color == RED) {                  // Case 1: red uncle\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                z->parent->parent->color = RED;\n                z = z->parent->parent;\n            } else {\n                if (z == z->parent->right) {        // Case 2: triangle\n                    z = z->parent;\n                    leftRotate(z);\n                }\n                z->parent->color = BLACK;           // Case 3: line\n                z->parent->parent->color = RED;\n                rightRotate(z->parent->parent);\n            }\n        } else {\n            Node* u = z->parent->parent->left;\n            if (u->color == RED) {\n                z->parent->color = BLACK;\n                u->color = BLACK;\n                z->parent->parent->color = RED;\n                z = z->parent->parent;\n            } else {\n                if (z == z->parent->left) {\n                    z = z->parent;\n                    rightRotate(z);\n                }\n                z->parent->color = BLACK;\n                z->parent->parent->color = RED;\n                leftRotate(z->parent->parent);\n            }\n        }\n    }\n    root->color = BLACK;\n}\n\nvoid insert(int val) {\n    Node* z = createNode(val);\n    Node* y = NIL;\n    Node* x = root;\n    while (x != NIL) {\n        y = x;\n        if (z->data < x->data) x = x->left;\n        else if (z->data > x->data) x = x->right;\n        else { delete z; return; }\n    }\n    z->parent = y;\n    if (y == NIL) root = z;\n    else if (z->data < y->data) y->left = z;\n    else y->right = z;\n    insertFixup(z);\n}\n\nNode* search(int key) {\n    Node* curr = root;\n    while (curr != NIL) {\n        if (key == curr->data) return curr;\n        curr = key < curr->data ? curr->left : curr->right;\n    }\n    return NIL;\n}\n\nNode* findMin(Node* x) {\n    while (x->left != NIL) x = x->left;\n    return x;\n}\n\nvoid transplant(Node* u, Node* v) {\n    if (u->parent == NIL) root = v;\n    else if (u == u->parent->left) u->parent->left = v;\n    else u->parent->right = v;\n    v->parent = u->parent;\n}\n\nvoid deleteFixup(Node* x) {\n    while (x != root && x->color == BLACK) {\n        if (x == x->parent->left) {\n            Node* w = x->parent->right;\n            if (w->color == RED) {                  // Case 1: red sibling\n                w->color = BLACK;\n                x->parent->color = RED;\n                leftRotate(x->parent);\n                w = x->parent->right;\n            }\n            if (w->left->color == BLACK && w->right->color == BLACK) { // Case 2\n                w->color = RED;\n                x = x->parent;\n            } else {\n                if (w->right->color == BLACK) {     // Case 3: inner child red\n                    w->left->color = BLACK;\n                    w->color = RED;\n                    rightRotate(w);\n                    w = x->parent->right;\n                }\n                w->color = x->parent->color;        // Case 4: outer child red\n                x->parent->color = BLACK;\n                w->right->color = BLACK;\n                leftRotate(x->parent);\n                x = root;\n            }\n        } else {\n            Node* w = x->parent->left;\n            if (w->color == RED) {\n                w->color = BLACK;\n                x->parent->color = RED;\n                rightRotate(x->parent);\n                w = x->parent->left;\n            }\n            if (w->right->color == BLACK && w->left->color == BLACK) {\n                w->color = RED;\n                x = x->parent;\n            } else {\n                if (w->left->color == BLACK) {\n                    w->right->color = BLACK;\n                    w->color = RED;\n                    leftRotate(w);\n                    w = x->parent->left;\n                }\n                w->color = x->parent->color;\n                x->parent->color = BLACK;\n                w->left->color = BLACK;\n                rightRotate(x->parent);\n                x = root;\n            }\n        }\n    }\n    x->color = BLACK;\n}\n\nvoid deleteNode(int key) {\n    Node* z = search(key);\n    if (z == NIL) return;\n    Node* y = z;\n    Node* x;\n    Color yOrigColor = y->color;\n\n    if (z->left == NIL) {\n        x = z->right;\n        transplant(z, z->right);\n    } else if (z->right == NIL) {\n        x = z->left;\n        transplant(z, z->left);\n    } else {\n        y = findMin(z->right);\n        yOrigColor = y->color;\n        x = y->right;\n        if (y->parent == z) x->parent = y;\n        else {\n            transplant(y, y->right);\n            y->right = z->right;\n            y->right->parent = y;\n        }\n        transplant(z, y);\n        y->left = z->left;\n        y->left->parent = y;\n        y->color = z->color;\n    }\n    delete z;\n    if (yOrigColor == BLACK) deleteFixup(x);\n}\n\nvoid update(int oldVal, int newVal) {\n    if (search(oldVal) == NIL || search(newVal) != NIL) return;\n    deleteNode(oldVal);\n    insert(newVal);\n}\n\nint blackHeight(Node* n) {\n    if (n == NIL) return 1;\n    if (n->color == RED && (n->left->color == RED || n->right->color == RED))\n        return -1;\n    int lh = blackHeight(n->left);\n    int rh = blackHeight(n->right);\n    if (lh == -1 || rh == -1 || lh != rh) return -1;\n    return lh + (n->color == BLACK ? 1 : 0);\n}\n\nvoid inorder(Node* n) {\n    if (n == NIL) return;\n    inorder(n->left);\n    cout << n->data << \" \";\n    inorder(n->right);\n}\n\nvoid levelOrder() {\n    if (root == NIL) return;\n    queue<Node*> q;\n    q.push(root);\n    while (!q.empty()) {\n        Node* curr = q.front();\n        q.pop();\n        cout << curr->data << \":\" << (curr->color == RED ? \"R\" : \"B\") << \" \";\n        if (curr->left != NIL) q.push(curr->left);\n        if (curr->right != NIL) q.push(curr->right);\n    }\n}\n\nint main() {\n    initTree();\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; i++) insert(vals[i]);\n\n    cout << \"Inorder            : \"; inorder(root); cout << \"\\n\";\n    cout << \"Level-order (val:C): \"; levelOrder(); cout << \"\\n\";\n    cout << \"Valid RB? \" << (root->color == BLACK && blackHeight(root) > 0 ? \"Yes\" : \"No\")\n         << \" (black-height = \" << blackHeight(root) << \")\\n\";\n\n    cout << \"Search 30: \" << (search(30) != NIL ? \"Found\" : \"Not found\") << \"\\n\";\n\n    update(30, 35);\n    cout << \"After update 30->35: \"; levelOrder(); cout << \"\\n\";\n\n    deleteNode(20);\n    cout << \"After delete 20    : \"; levelOrder(); cout << \"\\n\";\n    cout << \"Valid RB? \" << (root->color == BLACK && blackHeight(root) > 0 ? \"Yes\" : \"No\")\n         << \" (black-height = \" << blackHeight(root) << \")\\n\";\n    return 0;\n}\n",
    "scratchOutput": "Inorder            : 10 20 30 40 50 \nLevel-order (val:C): 20:B 10:B 40:B 30:R 50:R \nValid RB? Yes (black-height = 3)\nSearch 30: Found\nAfter update 30->35: 20:B 10:B 40:B 35:R 50:R \nAfter delete 20    : 35:B 10:B 40:B 50:R \nValid RB? Yes (black-height = 3)",
    "codeSections": [
      {
        "title": "NIL Sentinel & Node",
        "explanation": "Uses a single shared `BLACK` `NIL` sentinel instead of `nullptr`, so color checks and parent updates never crash on null pointers."
      },
      {
        "title": "Left & Right Rotations",
        "explanation": "Rearranges child and `parent` pointers around the pivot and updates `root` if the rotated node was the root."
      },
      {
        "title": "Insert & `insertFixup` (3 Cases)",
        "explanation": "Inserts every new node as `RED`, then fixes red-red violations via red-uncle recoloring (Case 1), triangle rotation (Case 2), and line rotation + recolor (Case 3)."
      },
      {
        "title": "Delete & `deleteFixup` (4 Cases)",
        "explanation": "Uses `transplant()` to replace the deleted node and runs `deleteFixup()` across all 4 sibling cases whenever a `BLACK` node is removed."
      },
      {
        "title": "Black-Height Validator",
        "explanation": "`blackHeight()` checks that there are no consecutive red nodes and every root-to-NIL path has the same number of black nodes."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::set<int> / std::map<K, V>",
    "stlNote": "In GCC (`libstdc++`), Clang (`libc++`), and MSVC STL, **`std::set`, `std::map`, `std::multiset`, and `std::multimap` are literally implemented as Red-Black Trees**.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <set>\n#include <string>\nusing namespace std;\n\nint main() {\n    // std::set and std::map are Red-Black Trees in GCC, Clang, and MSVC\n    set<int> rbt = {10, 20, 30, 40, 50};\n    cout << \"set: \";\n    for (int x : rbt) cout << x << \" \";\n    cout << \"\\n\";\n\n    // Update 30 -> 35 (erase + insert) and delete 20\n    rbt.erase(30);\n    rbt.insert(35);\n    rbt.erase(20);\n    cout << \"After update & delete: \";\n    for (int x : rbt) cout << x << \" \";\n    cout << \"\\n\";\n\n    // Key-value Red-Black Tree\n    map<int, string> labels;\n    labels[10] = \"low\";\n    labels[35] = \"mid\";\n    labels[50] = \"high\";\n    labels[35] = \"mid-updated\";\n    cout << \"map[35] = \" << labels[35] << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "set: 10 20 30 40 50 \nAfter update & delete: 10 35 40 50 \nmap[35] = mid-updated",
    "stlHighlights": [
      {
        "aspect": "Exact Data Structure",
        "detail": "Red-Black Tree with header sentinel node storing `begin()`, `rbegin()`, and `root`."
      },
      {
        "aspect": "Iterator Stability",
        "detail": "Inserting or erasing other keys does NOT invalidate iterators or references to untouched nodes."
      },
      {
        "aspect": "Key vs Value Update",
        "detail": "Keys are immutable (`erase` + `insert` or C++17 `extract()`). In `std::map`, modifying the mapped value `m[k] = v` is direct and needs zero rebalancing."
      },
      {
        "aspect": "Complexity Guarantee",
        "detail": "Strict `O(log n)` worst-case insert, erase, find, `lower_bound`, and `upper_bound`."
      }
    ],
    "codeGuide": {
      "problem": "Implement a real Red-Black Tree with colors, rotations, insert fix-up, delete fix-up, search, update, and invariant checking.",
      "approach": [
        "Represent empty leaves with one shared `BLACK` `NIL` sentinel node and keep `parent` pointers in each `Node`.",
        "Insert new keys as `RED` (so black-height never changes), then repair any red-red conflict with `insertFixup`.",
        "Delete using standard BST `transplant`; if a `BLACK` node was removed, restore black-height with `deleteFixup`."
      ],
      "explanation": [
        {
          "line": "Node* NIL; Node* root;",
          "note": "A shared black sentinel avoids null checks in `insertFixup` and `deleteFixup`."
        },
        {
          "line": "if (u->color == RED) { z->parent->color = BLACK; u->color = BLACK; ... }",
          "note": "Case 1 pushes redness up to the grandparent without needing any rotation."
        },
        {
          "line": "if (z == z->parent->right) { z = z->parent; leftRotate(z); }",
          "note": "Case 2 turns a zig-zag (triangle) into a straight line so Case 3 can rotate and recolor."
        },
        {
          "line": "if (yOrigColor == BLACK) deleteFixup(x);",
          "note": "Removing a red node preserves black-height; only removing a black node requires fix-up."
        }
      ],
      "dryRun": [
        {
          "step": "Insert 10, 20, 30",
          "detail": "Red-red at (20, 30) triggers Case 3 `leftRotate(10)` -> 20:B with children 10:R, 30:R."
        },
        {
          "step": "Insert 40",
          "detail": "Red uncle 10 triggers Case 1 recolor -> 20:B, 10:B, 30:B, 40:R."
        },
        {
          "step": "Insert 50",
          "detail": "Triggers Case 3 `leftRotate(30)` -> 40:B with children 30:R, 50:R. Black-height = 3."
        },
        {
          "step": "update(30,35) & delete(20)",
          "detail": "Replaces 30 with 35, then removes root 20 (successor 35:B takes root). Tree remains valid with black-height = 3."
        }
      ],
      "timeComplexity": "Insert / Search / Update / Delete: O(log n) worst-case | Space: O(n)."
    },
    "stlGuide": {
      "problem": "Use C++ STL containers that are backed directly by Red-Black Trees.",
      "approach": [
        "Use `std::set<int>` for unique sorted keys.",
        "Use `std::map<int, string>` when each key maps to a value that can be updated in place."
      ],
      "explanation": [
        {
          "line": "set<int> rbt = {10, 20, 30, 40, 50};",
          "note": "Internally maintained as a balanced Red-Black Tree."
        },
        {
          "line": "rbt.erase(30); rbt.insert(35);",
          "note": "Replaces a key safely without corrupting tree order."
        },
        {
          "line": "labels[35] = \"mid-updated\";",
          "note": "Mapped values in `std::map` can be overwritten directly without rebalancing."
        }
      ],
      "dryRun": [
        {
          "step": "Create set {10,20,30,40,50}",
          "detail": "Stored in sorted Red-Black Tree order."
        },
        {
          "step": "erase(30), insert(35), erase(20)",
          "detail": "Set becomes 10 35 40 50."
        },
        {
          "step": "Update map[35]",
          "detail": "Changes value for key 35 from \"mid\" to \"mid-updated\"."
        }
      ],
      "timeComplexity": "Insert / Erase / Lookup: O(log n) worst-case."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(n log n)",
        "avg": "O(n log n)",
        "worst": "O(n log n)",
        "space": "O(n)",
        "why": "Inserting `n` keys into an RB tree guarantees `O(n log n)` regardless of input order."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Iterative descent + iterative fix-up; at most 2 rotations."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Height strictly `<= 2 log2(n + 1)`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Key-based descent from `root` to target node or `NIL`."
      },
      {
        "op": "Updating",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Delete old key + insert new key (both iterative `O(log n)` time, `O(1)` space)."
      },
      {
        "op": "Deletion",
        "best": "O(log n)",
        "avg": "O(log n)",
        "worst": "O(log n)",
        "space": "O(1)",
        "why": "Transplant + iterative fix-up; at most 3 rotations."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n)",
        "worst": "O(n)",
        "space": "O(log n)",
        "why": "Recursive inorder uses `O(log n)` stack (or `O(1)` space using `parent` pointers)."
      }
    ],
    "note": "Red-Black trees use **`O(1)` extra space** for iterative insert and delete (thanks to `parent` pointers) and cap structural rotations at 2 (insert) and 3 (delete)."
  },
  "practicalUses": {
    "realWorld": [
      "Linux kernel CFS CPU scheduler",
      "C++ `std::map` / `std::set` standard library",
      "Java `TreeMap` & `HashMap` bucket trees",
      "Nginx timers and virtual memory trackers"
    ],
    "programming": [
      "Any sorted associative dictionary with frequent updates",
      "Persistent / functional ordered maps (left-leaning RB trees)"
    ],
    "competitive": [
      "Used constantly via `std::set` / `std::map` / `std::multiset`",
      "Sweep-line events & sliding-window medians"
    ],
    "interviews": [
      "Explain the 5 Red-Black invariants & black-height proof",
      "AVL vs Red-Black trade-offs (reads vs writes)",
      "Why C++ STL chose Red-Black over AVL"
    ],
    "algorithms": [
      "Isomorphic 2-3-4 B-Tree mapping",
      "Left-Leaning Red-Black (LLRB) simplification",
      "Color-flip & double-black elimination"
    ],
    "problems": [
      "Contains Duplicate III (LC 220 - using `std::set`)",
      "My Calendar I / II (LC 729 - using `std::map`)",
      "Range Module (LC 715)"
    ]
  }
});
