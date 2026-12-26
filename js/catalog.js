/* ==========================================================
   Master Registry for DSA Codex (61 DS + 18 STL + 13 Comparisons)
   ========================================================== */
window.DSA_DATA = {
  ds: {},
  dsList: [],
  stl: {},
  stlList: [],
  comparisons: {},
  comparisonList: []
};

window.DSA_CATEGORIES = [
  {
    id: "A",
    name: "Linear Data Structures",
    short: "Linear",
    desc: "Sequential collections stored in contiguous blocks or linked nodes, from static arrays to priority queues.",
    featured: false,
    items: [
      { id: "arrays", num: 1, title: "Arrays" },
      { id: "dynamic-arrays", num: 2, title: "Dynamic Arrays" },
      { id: "strings", num: 3, title: "Strings" },
      { id: "matrices", num: 4, title: "2D Arrays & Matrices" },
      { id: "vectors", num: 5, title: "Vectors" },
      { id: "singly-linked-lists", num: 6, title: "Singly Linked Lists" },
      { id: "doubly-linked-lists", num: 7, title: "Doubly Linked Lists" },
      { id: "circular-singly-linked-lists", num: 8, title: "Circular Singly Linked Lists" },
      { id: "circular-doubly-linked-lists", num: 9, title: "Circular Doubly Linked Lists" },
      { id: "stacks", num: 10, title: "Stacks" },
      { id: "queues", num: 11, title: "Queues" },
      { id: "circular-queues", num: 12, title: "Circular Queues" },
      { id: "deques", num: 13, title: "Deques" },
      { id: "priority-queues", num: 14, title: "Priority Queues" }
    ]
  },
  {
    id: "B",
    name: "Hash-Based Structures",
    short: "Hashing",
    desc: "Average O(1) lookup structures powered by hash functions, buckets, collision handling, and multi-key variants.",
    featured: true,
    items: [
      { id: "hash-tables", num: 15, title: "Hash Tables" },
      { id: "hash-maps", num: 16, title: "Hash Maps" },
      { id: "hash-sets", num: 17, title: "Hash Sets" },
      { id: "unordered-maps", num: 18, title: "Unordered Maps" },
      { id: "unordered-sets", num: 19, title: "Unordered Sets" },
      { id: "multimaps", num: 20, title: "Multimaps" },
      { id: "multisets", num: 21, title: "Multisets" }
    ]
  },
  {
    id: "C",
    name: "Tree Data Structures",
    short: "Trees",
    desc: "Hierarchical structures covering binary tree shapes, self-balancing BSTs, heaps, tries, and segment trees.",
    featured: false,
    items: [
      { id: "binary-trees", num: 22, title: "Binary Trees" },
      { id: "bst", num: 23, title: "Binary Search Trees (BST)" },
      { id: "avl-trees", num: 24, title: "AVL Trees" },
      { id: "red-black-trees", num: 25, title: "Red-Black Trees" },
      { id: "full-binary-trees", num: 26, title: "Full Binary Trees" },
      { id: "complete-binary-trees", num: 27, title: "Complete Binary Trees" },
      { id: "perfect-binary-trees", num: 28, title: "Perfect Binary Trees" },
      { id: "balanced-binary-trees", num: 29, title: "Balanced Binary Trees" },
      { id: "skewed-binary-trees", num: 30, title: "Skewed Binary Trees" },
      { id: "heaps", num: 31, title: "Heaps" },
      { id: "min-heaps", num: 32, title: "Min Heaps" },
      { id: "max-heaps", num: 33, title: "Max Heaps" },
      { id: "tries", num: 34, title: "Tries (Prefix Trees)" },
      { id: "segment-trees", num: 35, title: "Segment Trees" }
    ]
  },
  {
    id: "D",
    name: "Graph Data Structures",
    short: "Graphs",
    desc: "Vertices, edges, graph variants, representations (matrix, list, edge list), DAGs, and Disjoint Set Union.",
    featured: false,
    items: [
      { id: "graphs", num: 36, title: "Graphs" },
      { id: "directed-graphs", num: 37, title: "Directed Graphs" },
      { id: "undirected-graphs", num: 38, title: "Undirected Graphs" },
      { id: "weighted-graphs", num: 39, title: "Weighted Graphs" },
      { id: "unweighted-graphs", num: 40, title: "Unweighted Graphs" },
      { id: "adjacency-matrix", num: 41, title: "Adjacency Matrix" },
      { id: "adjacency-list", num: 42, title: "Adjacency List" },
      { id: "edge-list", num: 43, title: "Edge List" },
      { id: "dag", num: 44, title: "Directed Acyclic Graphs (DAG)" },
      { id: "dsu", num: 45, title: "Disjoint Set Union (DSU)" },
      { id: "sparse-graphs", num: 46, title: "Sparse Graphs" },
      { id: "dense-graphs", num: 47, title: "Dense Graphs" }
    ]
  },
  {
    id: "E",
    name: "Advanced Structures",
    short: "Advanced",
    desc: "Problem-solving powerhouses for next-greater queries, sliding window extrema, and order statistics.",
    featured: false,
    items: [
      { id: "monotonic-stacks", num: 48, title: "Monotonic Stacks" },
      { id: "monotonic-queues", num: 49, title: "Monotonic Queues" },
      { id: "sliding-window-deques", num: 50, title: "Deques for Sliding Window" },
      { id: "ordered-sets", num: 51, title: "Ordered Sets" }
    ]
  },
  {
    id: "F",
    name: "Additional Important Structures",
    short: "Specialized",
    desc: "BIT, Sparse Table, disk-friendly B/B+ Trees, Skip Lists, Bloom Filters, Suffix structures, and LRU/LFU Caches.",
    featured: false,
    items: [
      { id: "fenwick-tree", num: 52, title: "Fenwick Tree (BIT)" },
      { id: "sparse-table", num: 53, title: "Sparse Table" },
      { id: "b-tree", num: 54, title: "B-Tree" },
      { id: "b-plus-tree", num: 55, title: "B+ Tree" },
      { id: "skip-list", num: 56, title: "Skip List" },
      { id: "bloom-filter", num: 57, title: "Bloom Filter" },
      { id: "suffix-array", num: 58, title: "Suffix Array" },
      { id: "suffix-tree", num: 59, title: "Suffix Tree" },
      { id: "lru-cache", num: 60, title: "LRU Cache" },
      { id: "lfu-cache", num: 61, title: "LFU Cache" }
    ]
  }
];

window.DSA_STL_LIST = [
  { id: "stl-array", title: "std::array" },
  { id: "stl-vector", title: "std::vector" },
  { id: "stl-string", title: "std::string" },
  { id: "stl-list", title: "std::list" },
  { id: "stl-forward-list", title: "std::forward_list" },
  { id: "stl-stack", title: "std::stack" },
  { id: "stl-queue", title: "std::queue" },
  { id: "stl-deque", title: "std::deque" },
  { id: "stl-priority-queue", title: "std::priority_queue" },
  { id: "stl-set", title: "std::set" },
  { id: "stl-multiset", title: "std::multiset" },
  { id: "stl-map", title: "std::map" },
  { id: "stl-multimap", title: "std::multimap" },
  { id: "stl-unordered-set", title: "std::unordered_set" },
  { id: "stl-unordered-multiset", title: "std::unordered_multiset" },
  { id: "stl-unordered-map", title: "std::unordered_map" },
  { id: "stl-unordered-multimap", title: "std::unordered_multimap" },
  { id: "stl-bitset", title: "std::bitset" }
];

window.DSA_COMP_LIST = [
  { id: "array-vs-linked-list", title: "Array vs Linked List" },
  { id: "dynamic-array-vs-static-array", title: "Dynamic Array vs Static Array" },
  { id: "stack-vs-queue", title: "Stack vs Queue" },
  { id: "queue-vs-deque", title: "Queue vs Deque" },
  { id: "stack-vs-heap", title: "Stack vs Heap" },
  { id: "hash-map-vs-ordered-map", title: "Hash Map vs Ordered Map" },
  { id: "binary-tree-vs-bst", title: "Binary Tree vs BST" },
  { id: "bst-vs-avl-tree", title: "BST vs AVL Tree" },
  { id: "min-heap-vs-max-heap", title: "Min Heap vs Max Heap" },
  { id: "segment-tree-vs-fenwick-tree", title: "Segment Tree vs Fenwick Tree" },
  { id: "adjacency-matrix-vs-adjacency-list", title: "Adjacency Matrix vs Adjacency List" },
  { id: "trie-vs-hash-map", title: "Trie vs Hash Map" },
  { id: "sparse-table-vs-segment-tree", title: "Sparse Table vs Segment Tree" }
];

window.DSA_REGISTER_DS = function (item) {
  window.DSA_DATA.ds[item.id] = item;
  window.DSA_DATA.dsList.push(item);
};

window.DSA_REGISTER_STL = function (item) {
  window.DSA_DATA.stl[item.id] = item;
  window.DSA_DATA.stlList.push(item);
};

window.DSA_REGISTER_COMP = function (item) {
  window.DSA_DATA.comparisons[item.id] = item;
  window.DSA_DATA.comparisonList.push(item);
};
