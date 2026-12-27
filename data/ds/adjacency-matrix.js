window.DSA_REGISTER_DS({
  "id": "adjacency-matrix",
  "num": 41,
  "category": "D",
  "title": "Adjacency Matrix",
  "shortDesc": "A V × V 2D grid graph representation where cell mat[u][v] stores edge presence or weight, giving O(1) edge lookup at O(V²) space cost.",
  "intro": {
    "what": "An **Adjacency Matrix** represents a graph of `V` vertices as a `V × V` 2D array `mat`. Entry `mat[u][v]` holds `1` (unweighted) or weight `w` (weighted) if edge `(u, v)` exists, and `0` or an `INF` sentinel otherwise.",
    "howItWorks": "Each vertex maps directly to row and column index `0..V-1`. Checking, adding, updating, or removing an edge is a single `O(1)` array access at `mat[u][v]` (and `mat[v][u]` for undirected graphs). However, iterating over a vertex's neighbors requires scanning its entire row of `V` cells.",
    "characteristics": [
      "Always occupies `O(V^2)` memory regardless of how few edges exist.",
      "True `O(1)` edge existence query, weight read, update, and deletion by index.",
      "Undirected graphs produce a **symmetric** matrix (`mat[u][v] == mat[v][u]`); self-loops sit on the main diagonal.",
      "BFS/DFS take `O(V^2)` because every popped vertex scans all `V` columns.",
      "Cannot store parallel edges directly in a single scalar cell."
    ],
    "whenUsed": "Use an adjacency matrix for **dense graphs** (`E` close to `V^2`), small vertex counts (`V <= 500` for Floyd-Warshall), heavy `hasEdge(u, v)` query workloads, and matrix-based algorithms like Warshall's transitive closure or counting length-`k` walks via `A^k`. Avoid it for large sparse graphs where `V^2` exceeds RAM."
  },
  "algorithms": [
    {
      "name": "Build & Query Matrix",
      "explanation": "Initializes a `V × V` grid filled with `0` (or `INF` for weighted graphs), writes edges into `mat[u][v]` in `O(1)`, and answers edge existence or weight queries directly by indexing.",
      "pseudocode": "mat = V x V array filled with 0\naddEdge(u, v, w):\n  mat[u][v] = w\n  mat[v][u] = w   // undirected\nhasEdge(u, v):\n  return mat[u][v] != 0",
      "timeComplexity": "O(V^2) build / O(1) query",
      "spaceComplexity": "O(V^2)"
    },
    {
      "name": "BFS on Matrix",
      "explanation": "Performs Breadth-First Search directly on the matrix. When vertex `u` is dequeued, it loops across every column `v` from `0` to `V - 1` and enqueues `v` if `mat[u][v] != 0` and `v` is unvisited.",
      "pseudocode": "bfsMatrix(mat, V, src):\n  visited[V] = false\n  visited[src] = true; q.push(src)\n  while q not empty:\n    u = q.pop(); visit(u)\n    for v from 0 to V - 1:\n      if mat[u][v] != 0 and not visited[v]:\n        visited[v] = true; q.push(v)",
      "timeComplexity": "O(V^2)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Floyd-Warshall All-Pairs Shortest Path",
      "explanation": "Dynamic programming algorithm that computes shortest distances between **every pair** of vertices `(i, j)` in a weighted graph. It considers each vertex `k` as an intermediate hop and relaxes `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`.",
      "pseudocode": "floydWarshall(dist, V):\n  for k from 0 to V - 1:\n    for i from 0 to V - 1:\n      for j from 0 to V - 1:\n        if dist[i][k] + dist[k][j] < dist[i][j]:\n          dist[i][j] = dist[i][k] + dist[k][j]",
      "timeComplexity": "O(V^3)",
      "spaceComplexity": "O(V^2)"
    }
  ],
  "implementations": [
    {
      "name": "Build & Query Matrix",
      "code": "#include <iostream>\n#include <vector>\n#include <iomanip>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& mat, int u, int v, int w) {\n    mat[u][v] = w;\n    mat[v][u] = w;\n}\n\nint main() {\n    int V = 4;\n    vector<vector<int>> mat(V, vector<int>(V, 0));\n    addEdge(mat, 0, 1, 4);\n    addEdge(mat, 0, 2, 2);\n    addEdge(mat, 1, 3, 5);\n    addEdge(mat, 2, 3, 1);\n\n    cout << \"Adjacency Matrix:\\n\";\n    for (int i = 0; i < V; i++) {\n        for (int j = 0; j < V; j++) cout << setw(3) << mat[i][j];\n        cout << \"\\n\";\n    }\n    cout << \"hasEdge(0, 2): \" << (mat[0][2] != 0 ? \"true\" : \"false\")\n         << \", weight=\" << mat[0][2] << \"\\n\";\n    cout << \"hasEdge(0, 3): \" << (mat[0][3] != 0 ? \"true\" : \"false\") << \"\\n\";\n    return 0;\n}\n",
      "output": "Adjacency Matrix:\n  0  4  2  0\n  4  0  0  5\n  2  0  0  1\n  0  5  1  0\nhasEdge(0, 2): true, weight=2\nhasEdge(0, 3): false"
    },
    {
      "name": "BFS on Matrix",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& mat, int u, int v) {\n    mat[u][v] = 1;\n    mat[v][u] = 1;\n}\n\nint main() {\n    int V = 5;\n    vector<vector<int>> mat(V, vector<int>(V, 0));\n    addEdge(mat, 0, 1);\n    addEdge(mat, 0, 2);\n    addEdge(mat, 1, 3);\n    addEdge(mat, 2, 3);\n    addEdge(mat, 2, 4);\n\n    vector<bool> visited(V, false);\n    queue<int> q;\n    visited[0] = true;\n    q.push(0);\n\n    cout << \"BFS on Matrix from 0:\";\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        cout << \" \" << u;\n        for (int v = 0; v < V; v++) {\n            if (mat[u][v] != 0 && !visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "BFS on Matrix from 0: 0 1 2 3 4"
    },
    {
      "name": "Floyd-Warshall All-Pairs Shortest Path",
      "code": "#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    const int INF = 1000000;\n    int V = 4;\n    vector<vector<int>> dist(V, vector<int>(V, INF));\n    for (int i = 0; i < V; i++) dist[i][i] = 0;\n\n    dist[0][1] = 5;\n    dist[0][3] = 10;\n    dist[1][2] = 3;\n    dist[2][3] = 1;\n\n    for (int k = 0; k < V; k++) {\n        for (int i = 0; i < V; i++) {\n            for (int j = 0; j < V; j++) {\n                if (dist[i][k] < INF && dist[k][j] < INF) {\n                    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);\n                }\n            }\n        }\n    }\n\n    cout << \"All-Pairs Shortest Distances:\\n\";\n    for (int i = 0; i < V; i++) {\n        for (int j = 0; j < V; j++) {\n            if (dist[i][j] == INF) cout << setw(4) << \"INF\";\n            else cout << setw(4) << dist[i][j];\n        }\n        cout << \"\\n\";\n    }\n    return 0;\n}\n",
      "output": "All-Pairs Shortest Distances:\n   0   5   8   9\n INF   0   3   4\n INF INF   0   1\n INF INF INF   0"
    }
  ],
  "problems": [
    {
      "name": "Number of Provinces",
      "description": "Given an n x n adjacency matrix isConnected, return the number of connected groups of cities.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-provinces/"
    },
    {
      "name": "Find the City With the Smallest Number of Neighbors at a Threshold Distance",
      "description": "Use Floyd-Warshall to find the city with the fewest reachable cities within distanceThreshold.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/"
    },
    {
      "name": "Maximal Network Rank",
      "description": "Compute the maximum combined number of distinct roads incident to any pair of cities using degree counts and edge lookups.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/maximal-network-rank/"
    },
    {
      "name": "Floyd Warshall",
      "description": "Update an adjacency matrix in place to hold the shortest distance between every pair of vertices.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/implementing-floyd-warshall2042/1"
    }
  ]
});
