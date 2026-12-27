/* ==========================================================
   Master Registry for DSA Codex (61 Data Structures)
   ========================================================== */
window.DSA_DATA = {
  ds: {},
  dsList: []
};

window.DSA_CATEGORIES = [
  {
    id: "A",
    name: "Linear Data Structures",
    short: "Linear",
    desc: "Sequential structures stored in contiguous memory or linked nodes.",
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
    name: "Hash-Based Data Structures",
    short: "Hashing",
    desc: "Fast lookup structures using hash functions, buckets, and key-value mapping.",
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
    desc: "Hierarchical structures including binary trees, BSTs, balanced trees, heaps, tries, and segment trees.",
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
    desc: "Vertices, edges, representations, DAGs, and Disjoint Set Union.",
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
    name: "Advanced Data Structures",
    short: "Advanced",
    desc: "Monotonic stacks/queues, sliding window deques, and order-statistic sets.",
    items: [
      { id: "monotonic-stacks", num: 48, title: "Monotonic Stacks" },
      { id: "monotonic-queues", num: 49, title: "Monotonic Queues" },
      { id: "sliding-window-deques", num: 50, title: "Deques for Sliding Window" },
      { id: "ordered-sets", num: 51, title: "Ordered Sets" }
    ]
  },
  {
    id: "F",
    name: "Additional Important Data Structures",
    short: "Additional",
    desc: "Fenwick Tree, Sparse Table, B/B+ Trees, Skip List, Bloom Filter, Suffix structures, and caches.",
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

window.DSA_REGISTER_DS = function (item) {
  window.DSA_DATA.ds[item.id] = item;
  window.DSA_DATA.dsList.push(item);
};
