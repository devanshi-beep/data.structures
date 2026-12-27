window.DSA_REGISTER_DS({
  "id": "sparse-graphs",
  "num": 46,
  "category": "D",
  "title": "Sparse Graphs",
  "shortDesc": "Graphs where edge count E is far smaller than V², optimized for O(V + E) memory and traversal via adjacency lists.",
  "intro": {
    "what": "A sparse graph is a graph whose number of edges `E` is much smaller than the maximum possible edges (`V(V - 1)` for directed or `V(V - 1)/2` for undirected) — typically `E = O(V)` or `E = O(V log V)`, giving a very low density `E / V_max`.",
    "howItWorks": "Sparse graphs are best stored as an **adjacency list** (`vector<vector<int>>` or `vector<vector<pair<int, int>>>`), so each vertex stores only its actual outgoing neighbors rather than a full row of `V` zeros. Traversals like BFS and DFS touch each vertex and edge once in `O(V + E)` time, and weighted shortest paths excel with min-heap Dijkstra in `O((V + E) log V)`.",
    "characteristics": [
      "Low edge density, typically **E = O(V)** or **E ≪ V²**",
      "Adjacency list uses **O(V + E)** space instead of **O(V²)** for a matrix",
      "Neighbor iteration runs in **O(degree(u))** with zero wasted scans over absent edges",
      "Edge existence check `hasEdge(u, v)` takes **O(degree(u))** unless sorted or hashed",
      "Pairs ideally with BFS, DFS, Kahn's topo sort, and binary-heap Dijkstra"
    ],
    "whenUsed": "Use sparse graph representations for real-world networks where each node has only a handful of neighbors — such as road maps, social networks, web link graphs, computer routing topologies, and dependency graphs with thousands or millions of vertices where an adjacency matrix would exceed memory."
  },
  "algorithms": [
    {
      "name": "Density Check & Adjacency List BFS",
      "explanation": "First computes the graph's edge density (`E / V(V-1)` for directed or `2E / V(V-1)` for undirected) to confirm sparsity, then executes Breadth-First Search over the adjacency list. Because only existing edges are stored, BFS explores the entire reachable graph in `O(V + E)` time.",
      "pseudocode": "maxEdges = directed ? V*(V-1) : V*(V-1)/2\ndensity = E / maxEdges\nvisited[0..V-1] = false; visited[src] = true\nqueue = [src]; order = []\nwhile queue not empty:\n    u = queue.pop(); order.append(u)\n    for each v in adj[u]:\n        if not visited[v]:\n            visited[v] = true; queue.push(v)\nreturn density, order",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V + E)"
    },
    {
      "name": "Dijkstra with Min-Heap",
      "explanation": "Computes shortest paths from a source in a non-negatively weighted sparse graph using a priority queue (min-heap) of `(distance, vertex)` pairs. Skipping stale heap entries ensures each edge is relaxed only once when its endpoint is popped at its optimal distance.",
      "pseudocode": "dist[0..V-1] = +INF; dist[src] = 0\nminHeap = [(0, src)]\nwhile minHeap not empty:\n    (d, u) = minHeap.pop()\n    if d > dist[u]: continue\n    for each (v, w) in adj[u]:\n        if dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w\n            minHeap.push((dist[v], v))\nreturn dist",
      "timeComplexity": "O((V + E) log V)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Density Check & Adjacency List BFS",
      "code": "#include <iomanip>\n#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nvector<int> bfsAdjList(int n, int src, const vector<vector<int>>& adj) {\n    vector<bool> vis(n, false);\n    queue<int> q;\n    vector<int> order;\n    vis[src] = true;\n    q.push(src);\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        order.push_back(u);\n        for (int v : adj[u]) {\n            if (!vis[v]) {\n                vis[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    return order;\n}\n\nint main() {\n    int n = 6, e = 6;\n    vector<vector<int>> adj(n);\n    auto addEdge = [&](int u, int v) {\n        adj[u].push_back(v);\n        adj[v].push_back(u);\n    };\n    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3);\n    addEdge(2, 4); addEdge(3, 5); addEdge(4, 5);\n\n    double density = (2.0 * e) / (n * (n - 1));\n    cout << fixed << setprecision(2) << \"Density: \" << density\n         << (density < 0.5 ? \" (sparse)\" : \" (dense)\") << '\\n';\n    cout << \"BFS:\";\n    for (int v : bfsAdjList(n, 0, adj)) cout << ' ' << v;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Density: 0.40 (sparse)\nBFS: 0 1 2 3 4 5"
    },
    {
      "name": "Dijkstra with Min-Heap",
      "code": "#include <climits>\n#include <functional>\n#include <iostream>\n#include <queue>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nusing P = pair<int, int>;\n\nvector<int> dijkstra(int n, int src, const vector<vector<P>>& adj) {\n    vector<int> dist(n, INT_MAX);\n    priority_queue<P, vector<P>, greater<P>> pq;\n    dist[src] = 0;\n    pq.push({0, src});\n\n    while (!pq.empty()) {\n        P top = pq.top();\n        pq.pop();\n        int d = top.first, u = top.second;\n        if (d > dist[u]) continue;\n        for (const auto& edge : adj[u]) {\n            int v = edge.first, w = edge.second;\n            if (dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n                pq.push({dist[v], v});\n            }\n        }\n    }\n    return dist;\n}\n\nint main() {\n    int n = 5;\n    vector<vector<P>> adj(n);\n    adj[0] = {{1, 4}, {2, 1}};\n    adj[2] = {{1, 2}, {3, 5}};\n    adj[1] = {{3, 1}};\n    adj[3] = {{4, 3}};\n\n    vector<int> dist = dijkstra(n, 0, adj);\n    cout << \"Distances from 0:\";\n    for (int d : dist) cout << ' ' << d;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Distances from 0: 0 3 1 4 7"
    }
  ],
  "problems": [
    {
      "name": "Network Delay Time",
      "description": "Given directed weighted edges representing signal travel times, find how long it takes for all `n` nodes to receive a signal from node `k`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/network-delay-time/"
    },
    {
      "name": "Path With Minimum Effort",
      "description": "Find a path from top-left to bottom-right in a sparse grid graph minimizing the maximum absolute height difference between consecutive cells.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/path-with-minimum-effort/"
    },
    {
      "name": "BFS of Graph",
      "description": "Perform Breadth-First Search traversal starting from vertex `0` on a graph represented as an adjacency list.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/bfs-of-graph/1"
    },
    {
      "name": "Dijkstra Algorithm",
      "description": "Compute shortest distances from a source vertex to all other vertices in a non-negatively weighted graph.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/implementing-dijkstra-algorithm-1587115620/1"
    }
  ]
});
