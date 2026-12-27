window.DSA_REGISTER_DS({
  "id": "dense-graphs",
  "num": 47,
  "category": "D",
  "title": "Dense Graphs",
  "shortDesc": "Graphs where edge count E approaches V², excelling with adjacency matrix storage and O(V²) array-based algorithms.",
  "intro": {
    "what": "A dense graph is a graph whose edge count `E` is close to the maximum possible number of edges — `E = Θ(V²)` (with density `E / V_max` typically above `0.5`). Complete graphs (`K_n`), all-pairs distance tables, and tightly coupled clusters are classic examples.",
    "howItWorks": "Dense graphs are best stored in an **adjacency matrix** (`vector<vector<int>>` of size `V × V`), where `mat[u][v]` directly holds whether an edge exists or its weight. Checking or updating any edge takes strict `O(1)` time without pointer overhead, and algorithms that avoid heaps — such as `O(V²)` Prim's MST, `O(V²)` Dijkstra, and Floyd-Warshall — outperform heap/edge-sort variants when `E ≈ V²`.",
    "characteristics": [
      "High edge density, typically **E = Θ(V²)**",
      "Adjacency matrix uses **O(V²)** memory, which is asymptotically optimal when `E ≈ V²`",
      "Edge lookup, insertion, and weight update all run in **O(1)** time",
      "Cache-friendly row scans simplify matrix-based algorithms without priority queues",
      "Becomes wasteful in both memory and traversal time for sparse graphs with large `V`"
    ],
    "whenUsed": "Use dense graph representations when `V` is modest (typically up to a few thousand) and most pairs of vertices are connected — such as complete pairwise distance graphs, Floyd-Warshall all-pairs shortest paths, `O(V²)` Prim's MST, tournament matrices, and dense correlation/clustering graphs."
  },
  "algorithms": [
    {
      "name": "Density Check & Matrix BFS",
      "explanation": "Computes edge density from the `V × V` matrix to confirm the graph is dense, then performs Breadth-First Search by scanning row `u` (`v = 0..V-1`) for every dequeued vertex `u`. Even though scanning takes `O(V)` per vertex, total runtime is `O(V²)`, matching `O(E)` for dense graphs.",
      "pseudocode": "count non-zero entries in mat to compute E\ndensity = 2*E / (V*(V-1))  // undirected\nvisited[0..V-1] = false; visited[src] = true\nqueue = [src]; order = []\nwhile queue not empty:\n    u = queue.pop(); order.append(u)\n    for v from 0 to V-1:\n        if mat[u][v] != 0 and not visited[v]:\n            visited[v] = true; queue.push(v)\nreturn density, order",
      "timeComplexity": "O(V²)",
      "spaceComplexity": "O(V²)"
    },
    {
      "name": "Prim's MST (O(V²) Matrix)",
      "explanation": "Grows a Minimum Spanning Tree one vertex at a time without a heap. It maintains `key[v]` (the minimum edge weight connecting `v` to the current MST) and repeatedly selects the unvisited vertex with the smallest `key` via a linear scan, then relaxes its matrix row. On dense graphs (`E ≈ V²`), `O(V²)` beats Kruskal's `O(V² log V)`.",
      "pseudocode": "key[0..V-1] = +INF; inMST[0..V-1] = false\nkey[0] = 0; total = 0\nrepeat V times:\n    u = unvisited vertex with minimum key[u]\n    inMST[u] = true; total += key[u]\n    for v from 0 to V-1:\n        if mat[u][v] > 0 and not inMST[v] and mat[u][v] < key[v]:\n            key[v] = mat[u][v]\nreturn total",
      "timeComplexity": "O(V²)",
      "spaceComplexity": "O(V)"
    }
  ],
  "implementations": [
    {
      "name": "Density Check & Matrix BFS",
      "code": "#include <iomanip>\n#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nvector<int> bfsMatrix(int src, const vector<vector<int>>& mat) {\n    int n = static_cast<int>(mat.size());\n    vector<bool> vis(n, false);\n    queue<int> q;\n    vector<int> order;\n    vis[src] = true;\n    q.push(src);\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        order.push_back(u);\n        for (int v = 0; v < n; ++v) {\n            if (mat[u][v] != 0 && !vis[v]) {\n                vis[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    return order;\n}\n\nint main() {\n    vector<vector<int>> mat = {\n        {0, 1, 1, 1, 0},\n        {1, 0, 1, 1, 1},\n        {1, 1, 0, 1, 1},\n        {1, 1, 1, 0, 1},\n        {0, 1, 1, 1, 0}\n    };\n    int n = static_cast<int>(mat.size()), edges = 0;\n    for (int i = 0; i < n; ++i)\n        for (int j = i + 1; j < n; ++j)\n            if (mat[i][j] != 0) edges++;\n\n    double density = (2.0 * edges) / (n * (n - 1));\n    cout << fixed << setprecision(2) << \"Density: \" << density\n         << (density >= 0.5 ? \" (dense)\" : \" (sparse)\") << '\\n';\n    cout << \"BFS:\";\n    for (int v : bfsMatrix(0, mat)) cout << ' ' << v;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Density: 0.90 (dense)\nBFS: 0 1 2 3 4"
    },
    {
      "name": "Prim's MST (O(V²) Matrix)",
      "code": "#include <climits>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nint primMSTMatrix(const vector<vector<int>>& mat) {\n    int n = static_cast<int>(mat.size());\n    vector<int> key(n, INT_MAX);\n    vector<bool> inMST(n, false);\n    key[0] = 0;\n    int total = 0;\n\n    for (int step = 0; step < n; ++step) {\n        int u = -1;\n        for (int i = 0; i < n; ++i) {\n            if (!inMST[i] && (u == -1 || key[i] < key[u])) u = i;\n        }\n        inMST[u] = true;\n        total += key[u];\n        for (int v = 0; v < n; ++v) {\n            if (mat[u][v] > 0 && !inMST[v] && mat[u][v] < key[v]) {\n                key[v] = mat[u][v];\n            }\n        }\n    }\n    return total;\n}\n\nint main() {\n    vector<vector<int>> mat = {\n        {0, 2, 0, 6, 3},\n        {2, 0, 3, 8, 5},\n        {0, 3, 0, 0, 7},\n        {6, 8, 0, 0, 9},\n        {3, 5, 7, 9, 0}\n    };\n    cout << \"Prim MST weight: \" << primMSTMatrix(mat) << '\\n';\n    return 0;\n}\n",
      "output": "Prim MST weight: 14"
    }
  ],
  "problems": [
    {
      "name": "Min Cost to Connect All Points",
      "description": "Given 2D points forming a complete (maximally dense) graph weighted by Manhattan distance, compute the minimum spanning tree cost.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/min-cost-to-connect-all-points/"
    },
    {
      "name": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
      "description": "Compute all-pairs shortest paths (ideal for Floyd-Warshall on a dense graph) and identify the city with the fewest reachable neighbors within the threshold.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/"
    },
    {
      "name": "Maximal Network Rank",
      "description": "Find the maximum number of distinct roads incident to any pair of cities using an adjacency matrix for O(1) edge checks.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximal-network-rank/"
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
