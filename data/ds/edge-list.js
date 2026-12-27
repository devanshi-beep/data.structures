window.DSA_REGISTER_DS({
  "id": "edge-list",
  "num": 43,
  "category": "D",
  "title": "Edge List",
  "shortDesc": "The simplest graph representation storing a flat contiguous array of Edge{u, v, w} structs — ideal for Kruskal's MST, Bellman-Ford, and input parsing.",
  "intro": {
    "what": "An **Edge List** stores a graph as a flat array or vector of explicit edge records `Edge{u, v, w}`. Unlike an adjacency list, each edge is stored **exactly once**, even for undirected graphs.",
    "howItWorks": "All edges sit back-to-back in a single contiguous buffer with zero pointers. Appending a new edge is `O(1)` amortized, sorting all edges by weight is a single `std::sort` call in `O(E log E)`, and edge-centric algorithms sweep sequentially through the entire buffer with excellent cache locality.",
    "characteristics": [
      "Minimal memory: `O(E)` for edges (plus `V` tracked separately so isolated vertices are not lost).",
      "Stores each undirected edge once instead of twice.",
      "Zero pointer overhead and sequential cache-friendly memory layout.",
      "Supports parallel edges (multigraphs) and self-loops natively.",
      "Running BFS/DFS/Dijkstra directly is slow (`O(V * E)`) — convert to an adjacency list first when neighbor iteration is needed."
    ],
    "whenUsed": "Use an edge list for **edge-centric algorithms** like Kruskal's MST (sort edges + DSU) and Bellman-Ford (relax every edge `V - 1` times), as well as reading, serializing, and passing graph inputs in CSV files, APIs, and competitive programming."
  },
  "algorithms": [
    {
      "name": "Sort Edges by Weight",
      "explanation": "Orders the flat edge array in non-decreasing weight order using `std::sort` with a comparator function. This is the core preprocessing step for Kruskal's MST and threshold-based offline queries.",
      "pseudocode": "sortEdgesByWeight(edges):\n  sort edges ascending by edge.w\n  return edges",
      "timeComplexity": "O(E log E)",
      "spaceComplexity": "O(E)"
    },
    {
      "name": "Bellman-Ford on Edge List",
      "explanation": "Exploits the flat edge list directly by relaxing every edge `(u, v, w)` for `V - 1` passes to compute single-source shortest paths even with negative edge weights. An extra pass detects reachable negative cycles.",
      "pseudocode": "bellmanFord(edges, V, src):\n  dist[V] = INF; dist[src] = 0\n  repeat V - 1 times:\n    for each (u, v, w) in edges:\n      if dist[u] != INF and dist[u] + w < dist[v]:\n        dist[v] = dist[u] + w\n  check one more pass for negative cycle\n  return dist",
      "timeComplexity": "O(V * E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Kruskal's MST (with DSU)",
      "explanation": "Sorts all edges by ascending weight and scans them once, adding each edge to the Minimum Spanning Tree if its endpoints belong to different components (tracked with a Disjoint Set Union using path compression and union by rank).",
      "pseudocode": "kruskalMST(edges, V):\n  sort edges ascending by w\n  init DSU(V); total = 0; used = 0\n  for each (u, v, w) in edges:\n    if union(u, v):\n      total = total + w; used = used + 1\n      if used == V - 1: break\n  return total",
      "timeComplexity": "O(E log E)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Sort Edges by Weight",
      "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint main() {\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}\n    };\n\n    sort(edges.begin(), edges.end(), byWeight);\n\n    cout << \"Edges sorted by weight:\\n\";\n    for (size_t i = 0; i < edges.size(); i++) {\n        cout << \"  (\" << edges[i].u << \" -- \" << edges[i].v\n             << \", w=\" << edges[i].w << \")\\n\";\n    }\n    return 0;\n}\n",
      "output": "Edges sorted by weight:\n  (2 -- 3, w=1)\n  (0 -- 2, w=2)\n  (0 -- 1, w=4)\n  (1 -- 3, w=5)\n  (2 -- 4, w=7)"
    },
    {
      "name": "Bellman-Ford on Edge List",
      "code": "#include <iostream>\n#include <vector>\n#include <climits>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    int V = 5;\n    vector<Edge> edges = {\n        {0, 1, 6}, {0, 2, 7}, {1, 2, 8}, {1, 3, 5},\n        {1, 4, -4}, {2, 3, -3}, {2, 4, 9}, {3, 1, -2}, {4, 3, 7}\n    };\n    const int INF = INT_MAX / 4;\n    vector<int> dist(V, INF);\n    dist[0] = 0;\n\n    for (int iter = 0; iter < V - 1; iter++) {\n        for (size_t i = 0; i < edges.size(); i++) {\n            int u = edges[i].u, v = edges[i].v, w = edges[i].w;\n            if (dist[u] != INF && dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n            }\n        }\n    }\n\n    cout << \"Bellman-Ford distances from 0:\";\n    for (int i = 0; i < V; i++) cout << \" \" << i << \":\" << dist[i];\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Bellman-Ford distances from 0: 0:0 1:2 2:7 3:4 4:-2"
    },
    {
      "name": "Kruskal's MST (with DSU)",
      "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nstruct DSU {\n    vector<int> parent, rnk;\n    DSU(int n) : parent(n), rnk(n, 0) {\n        for (int i = 0; i < n; i++) parent[i] = i;\n    }\n    int find(int x) {\n        if (parent[x] != x) parent[x] = find(parent[x]);\n        return parent[x];\n    }\n    bool unite(int a, int b) {\n        a = find(a);\n        b = find(b);\n        if (a == b) return false;\n        if (rnk[a] < rnk[b]) swap(a, b);\n        parent[b] = a;\n        if (rnk[a] == rnk[b]) rnk[a]++;\n        return true;\n    }\n};\n\nbool byWeight(const Edge& a, const Edge& b) {\n    return a.w < b.w;\n}\n\nint main() {\n    int V = 5;\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}, {1, 2, 3}\n    };\n    sort(edges.begin(), edges.end(), byWeight);\n\n    DSU dsu(V);\n    int total = 0, used = 0;\n    cout << \"Selected MST edges:\\n\";\n    for (size_t i = 0; i < edges.size() && used < V - 1; i++) {\n        if (dsu.unite(edges[i].u, edges[i].v)) {\n            cout << \"  (\" << edges[i].u << \" -- \" << edges[i].v\n                 << \", w=\" << edges[i].w << \")\\n\";\n            total += edges[i].w;\n            used++;\n        }\n    }\n    cout << \"Total MST weight: \" << total << \"\\n\";\n    return 0;\n}\n",
      "output": "Selected MST edges:\n  (2 -- 3, w=1)\n  (0 -- 2, w=2)\n  (1 -- 2, w=3)\n  (2 -- 4, w=7)\nTotal MST weight: 13"
    }
  ],
  "problems": [
    {
      "name": "Min Cost to Connect All Points",
      "description": "Connect all 2D points with minimum total Manhattan distance by building a weighted edge list and running Kruskal's MST.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/min-cost-to-connect-all-points/"
    },
    {
      "name": "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
      "description": "Classify each edge in an undirected weighted graph as critical or pseudo-critical across all Minimum Spanning Trees.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree/"
    },
    {
      "name": "Cheapest Flights Within K Stops",
      "description": "Relax the flight edge list up to k + 1 times (Bellman-Ford style) to find the cheapest route within the stop limit.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/cheapest-flights-within-k-stops/"
    },
    {
      "name": "Minimum Spanning Tree",
      "description": "Find the sum of edge weights of a Minimum Spanning Tree for a connected, undirected, weighted graph.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/minimum-spanning-tree/1"
    }
  ]
});
