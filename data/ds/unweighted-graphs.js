window.DSA_REGISTER_DS({
  "id": "unweighted-graphs",
  "num": 40,
  "category": "D",
  "title": "Unweighted Graphs",
  "shortDesc": "Graphs whose edges carry no weights — pure binary connectivity where every edge costs 1 hop and BFS guarantees optimal shortest paths.",
  "intro": {
    "what": "An **Unweighted Graph** is a graph `G = (V, E)` whose edges record only **presence or absence** with no numeric weight attribute. Equivalently, every edge has an implicit uniform cost of `1` hop.",
    "howItWorks": "Each adjacency entry stores only the neighbor index (`vector<vector<int>>`), eliminating weight storage completely. Because every step has equal cost, a FIFO queue in **BFS** discovers vertices in strictly non-decreasing distance order (`0, 1, 2, ...`), guaranteeing the first discovery of any vertex is a shortest path.",
    "characteristics": [
      "No weight field per edge — lighter memory footprint and better cache locality.",
      "BFS solves single-source shortest paths in strict `O(V + E)` time (faster than Dijkstra's `O((V + E) log V)`).",
      "Recording `parent[v] = u` during BFS lets you reconstruct the exact minimum-hop route.",
      "Multi-source BFS enqueues all starting vertices at distance `0` to compute distance to the nearest source in one `O(V + E)` pass.",
      "DFS does **not** guarantee shortest paths even in unweighted graphs."
    ],
    "whenUsed": "Use unweighted graphs when every connection represents an equal step or yes/no link: degrees of separation in social networks, word ladders, puzzle state-space solvers, maze and grid step-counting, and multi-source spread/nearest-exit problems."
  },
  "algorithms": [
    {
      "name": "BFS Shortest Path & Distance",
      "explanation": "Finds the minimum number of edges from `src` to every vertex and reconstructs the actual shortest path to `dst`. Initializing `dist[]` to `-1` serves as both the unvisited flag and the hop count; `parent[v]` tracks the predecessor for backtracking.",
      "pseudocode": "shortestPathBFS(adj, src, dst):\n  dist[V] = -1; parent[V] = -1\n  dist[src] = 0; q.push(src)\n  while q not empty:\n    u = q.pop()\n    for each v in adj[u]:\n      if dist[v] == -1:\n        dist[v] = dist[u] + 1\n        parent[v] = u\n        q.push(v)\n  backtrack from dst using parent[] and reverse",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Multi-Source BFS",
      "explanation": "Computes the shortest distance from every vertex to the **nearest** vertex in a set of starting sources simultaneously. Instead of running one BFS per source, all sources are initialized to distance `0` and pushed into the queue before the loop starts.",
      "pseudocode": "multiSourceBFS(adj, sources):\n  dist[V] = -1\n  for each s in sources:\n    dist[s] = 0; q.push(s)\n  while q not empty:\n    u = q.pop()\n    for each v in adj[u]:\n      if dist[v] == -1:\n        dist[v] = dist[u] + 1\n        q.push(v)\n  return dist",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    }
  ],
  "implementations": [
    {
      "name": "BFS Shortest Path & Distance",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 0, 2);\n    addEdge(adj, 1, 3);\n    addEdge(adj, 2, 4);\n    addEdge(adj, 3, 5);\n    addEdge(adj, 4, 5);\n\n    int src = 0, dst = 5;\n    vector<int> dist(V, -1), parent(V, -1);\n    queue<int> q;\n    dist[src] = 0;\n    q.push(src);\n\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        for (int v : adj[u]) {\n            if (dist[v] == -1) {\n                dist[v] = dist[u] + 1;\n                parent[v] = u;\n                q.push(v);\n            }\n        }\n    }\n\n    vector<int> path;\n    for (int cur = dst; cur != -1; cur = parent[cur]) path.push_back(cur);\n    reverse(path.begin(), path.end());\n\n    cout << \"Distance \" << src << \" -> \" << dst << \": \" << dist[dst] << \"\\n\";\n    cout << \"Path:\";\n    for (int v : path) cout << \" \" << v;\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Distance 0 -> 5: 3\nPath: 0 1 3 5"
    },
    {
      "name": "Multi-Source BFS",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nvector<int> multiSourceBFS(const vector<vector<int>>& adj,\n                           const vector<int>& sources) {\n    int n = static_cast<int>(adj.size());\n    vector<int> dist(n, -1);\n    queue<int> q;\n\n    for (int s : sources) {\n        dist[s] = 0;\n        q.push(s);\n    }\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        for (int v : adj[u]) {\n            if (dist[v] == -1) {\n                dist[v] = dist[u] + 1;\n                q.push(v);\n            }\n        }\n    }\n    return dist;\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 1, 2);\n    addEdge(adj, 2, 3);\n    addEdge(adj, 3, 4);\n    addEdge(adj, 4, 5);\n\n    vector<int> sources = {0, 4};\n    vector<int> dist = multiSourceBFS(adj, sources);\n    cout << \"Min dist to nearest source {0,4}:\";\n    for (int i = 0; i < V; i++) cout << \" \" << i << \":\" << dist[i];\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Min dist to nearest source {0,4}: 0:0 1:1 2:2 3:1 4:0 5:1"
    }
  ],
  "problems": [
    {
      "name": "Word Ladder",
      "description": "Find the length of the shortest single-letter transformation sequence from a begin word to an end word.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/word-ladder/"
    },
    {
      "name": "Rotting Oranges",
      "description": "Compute the minimum minutes until no fresh orange remains using multi-source BFS from all initially rotten oranges.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/rotting-oranges/"
    },
    {
      "name": "01 Matrix",
      "description": "For every cell in a binary grid, find the shortest Manhattan distance to the nearest 0 cell.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/01-matrix/"
    },
    {
      "name": "Shortest Path in Binary Matrix",
      "description": "Return the length of the shortest 8-directional clear path from the top-left to bottom-right corner of an n x n grid.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/shortest-path-in-binary-matrix/"
    }
  ]
});
