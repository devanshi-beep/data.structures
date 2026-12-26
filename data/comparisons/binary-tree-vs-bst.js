window.DSA_REGISTER_COMP({
  "id": "binary-tree-vs-bst",
  "title": "Binary Tree vs BST",
  "leftName": "Binary Tree",
  "rightName": "BST (Binary Search Tree)",
  "summary": "A Binary Tree only constrains each node to have at most two children with no value ordering, whereas a Binary Search Tree adds the ordering invariant (left < node < right) to enable O(h) directed search and sorted in-order traversal.",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "Linked nodes with value + left/right child pointers (or flat array for complete binary trees like heaps).",
      "right": "Same node structure (value + left/right pointers, optional parent) enforcing strict ordering invariant left subtree < key < right subtree."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Search: O(n) — must potentially inspect every node since values have no ordering.",
      "right": "Search: O(h), where h is height — O(log n) average/balanced, O(n) worst case if skewed."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Insert at known spot/level-order: O(1) to O(n). Delete arbitrary value: O(n) to find + swap/replace.",
      "right": "Insert/Delete: O(h) — O(log n) average/balanced, O(n) worst case if skewed into a chain."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "2 child pointers per node (16 bytes on 64-bit) plus allocator overhead (0 pointers if complete and array-packed).",
      "right": "Same 2 child pointers per node (3 if storing parent pointer for successor/iterator support)."
    },
    {
      "aspect": "Cache Locality",
      "left": "Poor for pointer-based trees (scattered nodes); good for array-packed complete binary trees.",
      "right": "Poor for pointer-based BSTs — each descent step may miss CPU cache."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Attach new node as left/right child wherever structurally appropriate (e.g., level order or expression builder).",
      "right": "Compare down from root (go left if key < node, right if key > node) and attach at null leaf while preserving ordering."
    },
    {
      "aspect": "CRUD — Read",
      "left": "DFS (pre/in/post-order) or BFS (level-order) visits all O(n) nodes; no pruning possible.",
      "right": "Prune half the tree at each comparison; in-order traversal yields all keys in sorted order; min is leftmost, max is rightmost."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Locate node in O(n) and overwrite value freely without violating any invariant.",
      "right": "Changing a key directly can break the BST invariant — must delete old key and insert new key in O(h) (mapped values can update in place)."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Find node O(n); often replace with deepest rightmost node and unlink.",
      "right": "3 cases in O(h): leaf (remove), 1 child (bypass), 2 children (replace with in-order successor/predecessor and delete it)."
    },
    {
      "aspect": "Practical Applications",
      "left": "Expression/AST syntax trees, Huffman coding trees, binary heaps, decision trees, general hierarchy modeling.",
      "right": "Sorted symbol tables, range queries, order statistics, precursor to self-balancing trees (AVL, Red-Black, Treap)."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "No generic pointer-based binary tree container (custom struct Node { int val; Node *left, *right; }).",
      "right": "Self-balancing BSTs: std::set<K>, std::map<K, V>, std::multiset<K>, std::multimap<K> (no unbalanced BST in STL)."
    }
  ],
  "leftPros": [
    "No ordering constraint — stores any hierarchical relationship or duplicate structure naturally.",
    "Flexible structural placement (e.g., operator precedence in expression trees, Huffman frequencies).",
    "Complete binary trees can be packed densely into flat arrays with zero pointer overhead."
  ],
  "leftCons": [
    "Searching for an arbitrary value requires O(n) traversal because branches cannot be pruned.",
    "In-order traversal has no sorting guarantee unless explicitly ordered."
  ],
  "rightPros": [
    "In-order traversal produces elements in strictly sorted order automatically.",
    "Search, min, max, predecessor, successor, and range queries run in O(h) by pruning branches.",
    "Simple foundation for balanced search trees and augmented order-statistic trees."
  ],
  "rightCons": [
    "Without balancing, inserting already-sorted keys degenerates the BST into a linked list with O(n) height.",
    "Duplicate handling requires an explicit policy (disallow, count frequency, or consistent side rule).",
    "Modifying keys in place breaks the ordering invariant."
  ],
  "chooseLeft": [
    "Hierarchy or structure matters rather than sorted key order (ASTs, syntax/parse trees, decision trees, Huffman trees).",
    "You are implementing a heap or segment tree where the invariant is parent-child priority/aggregation, not left < node < right."
  ],
  "chooseRight": [
    "You need dynamic ordered data supporting search, min/max, successor/predecessor, or sorted traversal.",
    "You want to answer range queries [L, R] or prune subtrees during search.",
    "In production, always choose a self-balancing BST (AVL/Red-Black) rather than a plain unbalanced BST."
  ],
  "practicalNote": "Every BST is a Binary Tree, but not every Binary Tree is a BST. Memorize the two classic interview traps: (1) validating a BST requires passing (min, max) bounds down recursively — checking only immediate children is wrong; (2) plain BSTs degrade to O(n) on sorted input."
});
