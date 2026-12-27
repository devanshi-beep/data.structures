window.DSA_REGISTER_DS({
  "id": "weighted-graphs",
  "num": 39,
  "category": "D",
  "title": "Weighted Graphs",
  "shortDesc": "Graphs in which every edge carries a numeric cost, distance, latency, or capacity used to optimize paths, flows, and spanning trees.",
  "intro": {
    "what": "A **Weighted Graph** is a graph `G = (V, E, w)` where each edge carries a numeric **weight** (cost, distance, travel time, latency, or capacity). Weights can be positive, zero, or negative depending on the modeled problem.",
    "howItWorks": "Each edge stores its destination vertex alongside its weight — for example `pair<int, int>` in an adjacency list, `mat[u][v] = w` with an `INF` sentinel in a matrix, or `{u, v, w}` in an edge list. Unlike BFS (which ignores weights and minimizes hop count), weighted algorithms relax edges to minimize cumulative cost.",
    "characteristics": [
      "Supports positive, zero, and negative edge weights (never assume `0` means no edge when zero weights exist).",
      "**Dijkstra** finds single-source shortest paths fast for non-negative weights (`O((V + E) log V)`).",
      "**Bellman-Ford** handles negative edge weights and detects negative-weight cycles (`O(V * E)`).",
      "**Prim's** and **Kruskal's** build a Minimum Spanning Tree (MST) connecting all vertices with minimum total weight.",
      "Use `INF` sentinels carefully to avoid integer overflow during `dist[u] + w` relaxation."
    ],
    "whenUsed": "Use weighted graphs whenever connections have unequal cost or distance: GPS navigation, network latency routing (OSPF), airline pricing, power/fiber cable network design (MST), and currency arbitrage detection. If all edges have equal cost, prefer an unweighted graph with linear-time BFS."
  },
  "algorithms": [
    {
      "name": "Dijkstra's Shortest Path",
      "explanation": "Greedily finds minimum-cost paths from a source vertex when all edge weights are **non-negative**. A min-heap pops the unsettled vertex with smallest tentative distance and relaxes all outgoing edges, skipping outdated heap entries.",
      "pseudocode": "dijkstra(adj, src):\n  dist[V] = INF; dist[src] = 0\n  minHeap.push((0, src))\n  while minHeap not empty:\n    (d, u) = minHeap.pop()\n    if d > dist[u]: continue\n    for each (v, w) in adj[u]:\n      if dist[u] + w < dist[v]:\n        dist[v] = dist[u] + w\n        minHeap.push((dist[v], v))\n  return dist",
      "timeComplexity": "O((V + E) log V)",
      "spaceComplexity": "O(V + E)"
    },
    {
      "name": "Bellman-Ford Algorithm",
      "explanation": "Computes shortest paths from a source even when edges have **negative weights**. It relaxes every edge `V - 1` times; if a `V`-th pass can still shorten any distance, a negative-weight cycle is reachable from the source.",
      "pseudocode": "bellmanFord(edges, V, src):\n  dist[V] = INF; dist[src] = 0\n  repeat V - 1 times:\n    for each edge (u, v, w) in edges:\n      if dist[u] != INF and dist[u] + w < dist[v]:\n        dist[v] = dist[u] + w\n  for each edge (u, v, w) in edges:\n    if dist[u] != INF and dist[u] + w < dist[v]:\n      report negative cycle\n  return dist",
      "timeComplexity": "O(V * E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Prim's MST",
      "explanation": "Builds a Minimum Spanning Tree for a connected undirected weighted graph by growing a single tree from a start vertex. A min-heap always picks the lightest edge crossing from visited tree vertices to an unvisited vertex.",
      "pseudocode": "primMST(adj, V):\n  inMST[V] = false; total = 0\n  minHeap.push((0, 0))\n  while minHeap not empty:\n    (w, u) = minHeap.pop()\n    if inMST[u]: continue\n    inMST[u] = true; total = total + w\n    for each (v, wt) in adj[u]:\n      if not inMST[v]:\n        minHeap.push((wt, v))\n  return total",
      "timeComplexity": "O((V + E) log V)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Dijkstra's Shortest Path",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <climits>\nusing namespace std;\n\ntypedef pair<int, int> Pii;\n\nvoid addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {\n    adj[u].push_back(make_pair(v, w));\n    adj[v].push_back(make_pair(u, w));\n}\n\nvector<int> dijkstra(const vector<vector<Pii>>& adj, int src) {\n    int n = static_cast<int>(adj.size());\n    vector<int> dist(n, INT_MAX);\n    priority_queue<Pii, vector<Pii>, greater<Pii>> pq;\n\n    dist[src] = 0;\n    pq.push(make_pair(0, src));\n    while (!pq.empty()) {\n        int d = pq.top().first;\n        int u = pq.top().second;\n        pq.pop();\n        if (d > dist[u]) continue;\n        for (size_t i = 0; i < adj[u].size(); i++) {\n            int v = adj[u][i].first;\n            int w = adj[u][i].second;\n            if (dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n                pq.push(make_pair(dist[v], v));\n            }\n        }\n    }\n    return dist;\n}\n\nint main() {\n    int V = 5;\n    vector<vector<Pii>> adj(V);\n    addEdge(adj, 0, 1, 4);\n    addEdge(adj, 0, 2, 1);\n    addEdge(adj, 2, 1, 2);\n    addEdge(adj, 1, 3, 1);\n    addEdge(adj, 2, 3, 5);\n    addEdge(adj, 3, 4, 3);\n\n    vector<int> dist = dijkstra(adj, 0);\n    cout << \"Dijkstra from 0:\";\n    for (int i = 0; i < V; i++) cout << \" \" << i << \":\" << dist[i];\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Dijkstra from 0: 0:0 1:3 2:1 3:4 4:7"
    },
    {
      "name": "Bellman-Ford Algorithm",
      "code": "#include <iostream>\n#include <vector>\n#include <climits>\nusing namespace std;\n\nstruct Edge {\n    int u, v, w;\n};\n\nint main() {\n    int V = 5;\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}, {3, 4, 1}, {1, 3, 6}\n    };\n    const int INF = INT_MAX / 4;\n    vector<int> dist(V, INF);\n    dist[0] = 0;\n\n    for (int iter = 0; iter < V - 1; iter++) {\n        for (size_t i = 0; i < edges.size(); i++) {\n            int u = edges[i].u, v = edges[i].v, w = edges[i].w;\n            if (dist[u] != INF && dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n            }\n        }\n    }\n\n    bool negCycle = false;\n    for (size_t i = 0; i < edges.size(); i++) {\n        int u = edges[i].u, v = edges[i].v, w = edges[i].w;\n        if (dist[u] != INF && dist[u] + w < dist[v]) {\n            negCycle = true;\n        }\n    }\n\n    cout << \"Negative cycle: \" << (negCycle ? \"Yes\" : \"No\") << \"\\n\";\n    cout << \"Bellman-Ford from 0:\";\n    for (int i = 0; i < V; i++) cout << \" \" << i << \":\" << dist[i];\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Negative cycle: No\nBellman-Ford from 0: 0:0 1:4 2:1 3:3 4:4"
    },
    {
      "name": "Prim's MST",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\ntypedef pair<int, int> Pii;\n\nvoid addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {\n    adj[u].push_back(make_pair(v, w));\n    adj[v].push_back(make_pair(u, w));\n}\n\nint primMST(const vector<vector<Pii>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> inMST(n, false);\n    priority_queue<Pii, vector<Pii>, greater<Pii>> pq;\n    pq.push(make_pair(0, 0));\n\n    int totalWeight = 0;\n    cout << \"MST pop order:\";\n    while (!pq.empty()) {\n        int w = pq.top().first;\n        int u = pq.top().second;\n        pq.pop();\n        if (inMST[u]) continue;\n        inMST[u] = true;\n        totalWeight += w;\n        cout << \" \" << u << \"(w=\" << w << \")\";\n        for (size_t i = 0; i < adj[u].size(); i++) {\n            int v = adj[u][i].first;\n            int wt = adj[u][i].second;\n            if (!inMST[v]) pq.push(make_pair(wt, v));\n        }\n    }\n    cout << \"\\n\";\n    return totalWeight;\n}\n\nint main() {\n    int V = 5;\n    vector<vector<Pii>> adj(V);\n    addEdge(adj, 0, 1, 2);\n    addEdge(adj, 0, 3, 6);\n    addEdge(adj, 1, 2, 3);\n    addEdge(adj, 1, 3, 8);\n    addEdge(adj, 1, 4, 5);\n    addEdge(adj, 2, 4, 7);\n\n    int total = primMST(adj);\n    cout << \"Total MST weight: \" << total << \"\\n\";\n    return 0;\n}\n",
      "output": "MST pop order: 0(w=0) 1(w=2) 2(w=3) 4(w=5) 3(w=6)\nTotal MST weight: 16"
    }
  ],
  "problems": [
    {
      "name": "Network Delay Time",
      "description": "Find the time it takes for a signal sent from node k to reach all n nodes in a directed weighted network.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/network-delay-time/"
    },
    {
      "name": "Cheapest Flights Within K Stops",
      "description": "Compute the lowest flight price from source to destination with at most k intermediate stops.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/cheapest-flights-within-k-stops/"
    },
    {
      "name": "Path With Minimum Effort",
      "description": "Find a path across a 2D height grid minimizing the maximum absolute height difference between consecutive cells.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/path-with-minimum-effort/"
    },
    {
      "name": "Dijkstra Algorithm",
      "description": "Given a weighted graph and a source vertex, compute the shortest distance from the source to every vertex.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/implementing-dijkstra-set-1-adjacency-matrix/1"
    }
  ]
});
