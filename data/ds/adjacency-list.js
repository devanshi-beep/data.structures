window.DSA_REGISTER_DS({
  "id": "adjacency-list",
  "num": 42,
  "category": "D",
  "title": "Adjacency List",
  "shortDesc": "The default O(V + E) graph representation mapping each vertex to a list of its actual neighbors — ideal for sparse graphs and BFS/DFS/Dijkstra.",
  "intro": {
    "what": "An **Adjacency List** stores one dynamic list per vertex containing **only the actual neighbors** connected to that vertex (paired with weights for weighted graphs). In modern C++, `vector<vector<int>>` or `vector<vector<pair<int, int>>>` is the standard form.",
    "howItWorks": "Each index `u` owns a compact contiguous vector of outgoing neighbors. Adding an edge appends to `adj[u]` (and `adj[v]` for undirected graphs) in amortized `O(1)`. Algorithms iterate directly over `adj[u]` in `O(deg(u))`, never wasting time inspecting non-existent edges.",
    "characteristics": [
      "Optimal `O(V + E)` space for sparse graphs (real-world networks rarely approach `V^2` edges).",
      "Fast `O(deg(u))` neighbor iteration makes BFS, DFS, Topological Sort, and Dijkstra optimal.",
      "Supports parallel edges (multigraphs) and self-loops naturally.",
      "Checking `hasEdge(u, v)` takes `O(deg(u))` linear scan (unlike `O(1)` in a matrix).",
      "Contiguous `std::vector` buckets give much better CPU cache speed than raw linked lists."
    ],
    "whenUsed": "Use an adjacency list as the **default choice** for almost all real-world and competitive programming graphs — especially sparse graphs, traversals (BFS/DFS), Dijkstra, Prim, Kahn's topological sort, and SCC algorithms. Only switch to a matrix for dense `O(1)` edge checks, or an edge list for Kruskal/Bellman-Ford."
  },
  "algorithms": [
    {
      "name": "Build & Print List",
      "explanation": "Allocates `V` empty neighbor buckets and appends each edge `{neighbor, weight}` to its endpoint bucket(s). Printing walks each bucket and lists only actual incident edges.",
      "pseudocode": "adj = array of V empty lists\naddEdge(u, v, w):\n  adj[u].append((v, w))\n  adj[v].append((u, w))  // undirected\nprintList(adj, V):\n  for u from 0 to V - 1:\n    print u, \"->\", adj[u]",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V + E)"
    },
    {
      "name": "DFS Traversal",
      "explanation": "Visits every reachable vertex depth-first by iterating strictly over the actual neighbors stored in `adj[u]`, avoiding the `O(V)` empty-cell scans of an adjacency matrix.",
      "pseudocode": "dfs(adj, u, visited):\n  visited[u] = true\n  visit(u)\n  for each (v, w) in adj[u]:\n    if not visited[v]:\n      dfs(adj, v, visited)",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Dijkstra Using Adjacency List",
      "explanation": "Pairs a weighted adjacency list with a min-heap priority queue to compute shortest paths from a source vertex with non-negative weights in `O((V + E) log V)` time.",
      "pseudocode": "dijkstra(adj, src):\n  dist[V] = INF; dist[src] = 0\n  pq.push((0, src))\n  while pq not empty:\n    (d, u) = pq.pop()\n    if d > dist[u]: continue\n    for each (v, w) in adj[u]:\n      if dist[u] + w < dist[v]:\n        dist[v] = dist[u] + w\n        pq.push((dist[v], v))\n  return dist",
      "timeComplexity": "O((V + E) log V)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Build & Print List",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\ntypedef pair<int, int> Pii;\n\nvoid addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {\n    adj[u].push_back(make_pair(v, w));\n    adj[v].push_back(make_pair(u, w));\n}\n\nint main() {\n    int V = 5;\n    vector<vector<Pii>> adj(V);\n    addEdge(adj, 0, 1, 4);\n    addEdge(adj, 0, 2, 2);\n    addEdge(adj, 1, 3, 5);\n    addEdge(adj, 2, 3, 1);\n    addEdge(adj, 2, 4, 7);\n\n    for (int u = 0; u < V; u++) {\n        cout << \"[\" << u << \"] ->\";\n        for (size_t i = 0; i < adj[u].size(); i++) {\n            cout << \" \" << adj[u][i].first << \"(\" << adj[u][i].second << \")\";\n        }\n        cout << \"\\n\";\n    }\n    return 0;\n}\n",
      "output": "[0] -> 1(4) 2(2)\n[1] -> 0(4) 3(5)\n[2] -> 0(2) 3(1) 4(7)\n[3] -> 1(5) 2(1)\n[4] -> 2(7)"
    },
    {
      "name": "DFS Traversal",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\ntypedef pair<int, int> Pii;\n\nvoid addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {\n    adj[u].push_back(make_pair(v, w));\n    adj[v].push_back(make_pair(u, w));\n}\n\nvoid dfs(const vector<vector<Pii>>& adj, int u, vector<bool>& visited) {\n    visited[u] = true;\n    cout << \" \" << u;\n    for (size_t i = 0; i < adj[u].size(); i++) {\n        int v = adj[u][i].first;\n        if (!visited[v]) dfs(adj, v, visited);\n    }\n}\n\nint main() {\n    int V = 5;\n    vector<vector<Pii>> adj(V);\n    addEdge(adj, 0, 1, 4);\n    addEdge(adj, 0, 2, 2);\n    addEdge(adj, 1, 3, 5);\n    addEdge(adj, 2, 3, 1);\n    addEdge(adj, 2, 4, 7);\n\n    vector<bool> visited(V, false);\n    cout << \"DFS from 0:\";\n    dfs(adj, 0, visited);\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "DFS from 0: 0 1 3 2 4"
    },
    {
      "name": "Dijkstra Using Adjacency List",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <climits>\nusing namespace std;\n\ntypedef pair<int, int> Pii;\n\nvoid addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {\n    adj[u].push_back(make_pair(v, w));\n    adj[v].push_back(make_pair(u, w));\n}\n\nint main() {\n    int V = 5;\n    vector<vector<Pii>> adj(V);\n    addEdge(adj, 0, 1, 4);\n    addEdge(adj, 0, 2, 2);\n    addEdge(adj, 1, 3, 5);\n    addEdge(adj, 2, 3, 1);\n    addEdge(adj, 2, 4, 7);\n\n    vector<int> dist(V, INT_MAX);\n    priority_queue<Pii, vector<Pii>, greater<Pii>> pq;\n    dist[0] = 0;\n    pq.push(make_pair(0, 0));\n\n    while (!pq.empty()) {\n        int d = pq.top().first;\n        int u = pq.top().second;\n        pq.pop();\n        if (d > dist[u]) continue;\n        for (size_t i = 0; i < adj[u].size(); i++) {\n            int v = adj[u][i].first;\n            int w = adj[u][i].second;\n            if (dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n                pq.push(make_pair(dist[v], v));\n            }\n        }\n    }\n\n    cout << \"Shortest distances from 0:\";\n    for (int i = 0; i < V; i++) cout << \" \" << i << \":\" << dist[i];\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Shortest distances from 0: 0:0 1:4 2:2 3:3 4:9"
    }
  ],
  "problems": [
    {
      "name": "All Paths From Source to Target",
      "description": "Given a directed acyclic graph as an adjacency list, return all possible paths from node 0 to node n - 1.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/all-paths-from-source-to-target/"
    },
    {
      "name": "Number of Operations to Make Network Connected",
      "description": "Convert the edge list of computers into an adjacency list and find the minimum cables to rewire to connect all components.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-operations-to-make-network-connected/"
    },
    {
      "name": "Keys and Rooms",
      "description": "Given each room's list of keys (an adjacency list), determine whether every room is reachable starting from room 0.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/keys-and-rooms/"
    },
    {
      "name": "Print Adjacency List",
      "description": "Construct and return the adjacency list representation of an undirected graph from its edges.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/print-adjacency-list-1587115620/1"
    }
  ]
});
