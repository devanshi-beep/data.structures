window.DSA_REGISTER_COMP({
  "id": "adjacency-matrix-vs-adjacency-list",
  "title": "Adjacency Matrix vs Adjacency List",
  "leftName": "Adjacency Matrix",
  "rightName": "Adjacency List",
  "summary": "An adjacency matrix stores a V x V grid for O(1) edge-existence checks at O(V^2) space cost (ideal for dense graphs), whereas an adjacency list stores only existing edges in O(V + E) space for fast neighbor iteration (ideal for sparse graphs).",
  "table": [
    {
      "aspect": "Memory Layout",
      "left": "2D array adj[V][V] (often flat 1D vector of size V*V or bitset rows) storing 0/1 or edge weight (INF if absent).",
      "right": "Array of V dynamic lists: adj[u] holds neighbors v (or pairs {v, weight}) for every outgoing edge from u."
    },
    {
      "aspect": "Time Complexity (Access / Search)",
      "left": "Check if edge (u, v) exists: O(1). List all neighbors of u: O(V). BFS/DFS: O(V^2).",
      "right": "Check if edge (u, v) exists: O(deg(u)) (O(log deg(u)) if sorted). List all neighbors of u: O(deg(u)). BFS/DFS: O(V + E)."
    },
    {
      "aspect": "Time Complexity (Insert / Delete)",
      "left": "Add edge (u, v): O(1). Remove edge (u, v): O(1). Add vertex: O(V^2) reallocation.",
      "right": "Add edge (u, v): O(1) amortized (push_back). Remove edge (u, v): O(deg(u)) (O(1) if swap-with-last with handle). Add vertex: O(1) amortized."
    },
    {
      "aspect": "Memory Usage & Overhead",
      "left": "O(V^2) always — even if the graph has 0 edges (e.g., V = 10^5 ints needs ~40 GB, impossible!).",
      "right": "O(V + E) (2*E entries for undirected graphs) — easily handles V = 10^5, E = 2*10^5 in a few MB."
    },
    {
      "aspect": "Cache Locality",
      "left": "Excellent for scanning full rows (SIMD/bitset friendly); wastes bandwidth on mostly zeros for sparse graphs.",
      "right": "Good when iterating a single vertex's contiguous vector adj[u]; jumping across vertices causes cache misses (CSR format maximizes locality for static graphs)."
    },
    {
      "aspect": "CRUD — Create",
      "left": "Allocate V x V grid; set adj[u][v] = weight (and adj[v][u] = weight if undirected) in O(1).",
      "right": "Allocate V empty vectors; adj[u].push_back({v, w}) in O(1) amortized."
    },
    {
      "aspect": "CRUD — Read",
      "left": "Edge existence/weight lookup is O(1) via adj[u][v]; neighbor traversal always scans all V columns.",
      "right": "Edge lookup scans adj[u] in O(deg(u)); neighbor traversal touches only existing edges in O(deg(u))."
    },
    {
      "aspect": "CRUD — Update",
      "left": "Update edge weight in O(1): adj[u][v] = newWeight.",
      "right": "Find edge in adj[u] and update in O(deg(u)). Multi-edges are naturally stored as separate entries."
    },
    {
      "aspect": "CRUD — Delete",
      "left": "Clear adj[u][v] = 0 (or INF) in O(1).",
      "right": "Find edge in adj[u] and erase/swap-pop in O(deg(u))."
    },
    {
      "aspect": "Practical Applications",
      "left": "Dense graphs (E ≈ V^2), Floyd-Warshall all-pairs shortest paths, transitive closure (with std::bitset), small V (<= 500–2000), graph neural/matrix operations.",
      "right": "Sparse graphs (most real-world networks: roads, web, social graphs), BFS, DFS, Dijkstra, Prim, Kruskal/topo sort, large V (up to 10^6)."
    },
    {
      "aspect": "C++17 STL Equivalent",
      "left": "std::vector<std::vector<int>> (or flat std::vector<int>(V * V) / std::vector<std::bitset<N>>).",
      "right": "std::vector<std::vector<int>> (unweighted) or std::vector<std::vector<std::pair<int, int>>> (weighted)."
    }
  ],
  "leftPros": [
    "O(1) edge existence check, weight query, insertion, and deletion.",
    "Simple representation for dense graphs and algebraic algorithms (Floyd-Warshall, matrix exponentiation for k-length paths).",
    "Can be compressed 64x with bitsets for fast transitive closure / triangle counting."
  ],
  "leftCons": [
    "O(V^2) memory explodes for large sparse graphs (unusable when V > ~5,000–10,000 for int weights).",
    "BFS/DFS/Dijkstra degrade to O(V^2) instead of O(V + E).",
    "Cannot natively store parallel/multi-edges between the same pair without storing a list/count."
  ],
  "rightPros": [
    "O(V + E) memory scales effortlessly to millions of vertices and edges in sparse graphs.",
    "Optimal O(V + E) graph traversals (BFS, DFS, topological sort) and O((V + E) log V) Dijkstra.",
    "Naturally supports multi-edges and dynamic vertex addition."
  ],
  "rightCons": [
    "Checking whether a specific edge (u, v) exists takes O(deg(u)) instead of O(1).",
    "Removing an arbitrary edge takes O(deg(u)).",
    "Higher memory than a bit-packed adjacency matrix for very dense graphs (E close to V^2)."
  ],
  "chooseLeft": [
    "The graph is dense (E is close to V^2) or V is small (e.g., V <= 500 for Floyd-Warshall).",
    "You perform frequent O(1) edge-existence checks or edge deletions.",
    "You are doing matrix exponentiation, transitive closure with bitsets, or all-pairs shortest path DP."
  ],
  "chooseRight": [
    "The graph is sparse (E << V^2) — true for nearly all real-world and interview/contest graphs.",
    "V is large (e.g., 10^4 to 10^6), where O(V^2) memory is impossible.",
    "You are running BFS, DFS, topological sort, Dijkstra, or MST algorithms."
  ],
  "practicalNote": "Default to Adjacency List (vector<vector<int>> or vector<vector<pair<int,int>>>) for almost every graph problem because real-world and contest graphs are sparse. Switch to Adjacency Matrix when V is small (<= 500) for Floyd-Warshall, when E ≈ V^2, or when bitset acceleration solves transitive closure in O(V^3 / 64)."
});
