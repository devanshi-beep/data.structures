window.DSA_REGISTER_DS({
  "id": "undirected-graphs",
  "num": 38,
  "category": "D",
  "title": "Undirected Graphs",
  "shortDesc": "Graphs whose edges are unordered pairs {u, v} representing mutual, symmetric two-way connections between vertices.",
  "intro": {
    "what": "An **Undirected Graph** is a graph `G = (V, E)` where every edge is an **unordered pair** `{u, v}`. Connectivity is strictly mutual: if `u` is connected to `v`, then `v` is automatically connected to `u`.",
    "howItWorks": "In an adjacency list, every non-loop undirected edge `{u, v}` is inserted twice — `v` in `adj[u]` and `u` in `adj[v]` — so traversals can step freely in either direction. In an adjacency matrix, cells mirror across the main diagonal (`mat[u][v] == mat[v][u]`). Cycle detection tracks the immediate `parent` so the edge we just arrived on is not mistaken for a cycle.",
    "characteristics": [
      "Symmetric relation: `{u, v} == {v, u}`, and max simple edges is `V * (V - 1) / 2`.",
      "Handshaking Lemma: `sum(degree(v)) = 2 * |E|`, so the count of odd-degree vertices is always even.",
      "Simple cycle detection: seeing any visited neighbor `v != parent` during DFS/BFS confirms a cycle.",
      "A connected undirected graph with `|E| = |V| - 1` is a **Tree**.",
      "A graph is **bipartite** if and only if it contains no odd-length cycle (2-colorable)."
    ],
    "whenUsed": "Use undirected graphs for mutual friendships, LAN/fiber cables, two-way road networks, molecular bonds, collaboration graphs, and problems involving connected components, bipartiteness, bridges, articulation points, or Minimum Spanning Trees."
  },
  "algorithms": [
    {
      "name": "Cycle Detection (Parent Tracking)",
      "explanation": "Runs DFS across every component while passing each node's `parent`. Because undirected edges are bidirectional, immediately revisiting `parent` is normal; revisiting any other already-visited vertex proves a cycle exists.",
      "pseudocode": "hasCycle(u, parent, visited):\n  visited[u] = true\n  for each v in adj[u]:\n    if not visited[v]:\n      if hasCycle(v, u, visited): return true\n    else if v != parent:\n      return true\n  return false",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Bipartite Check (BFS)",
      "explanation": "Tests whether vertices can be partitioned into two sets such that every edge crosses between sets. BFS assigns alternating colors `0` and `1` to each unvisited component; if any edge links two vertices of the same color, the graph is not bipartite.",
      "pseudocode": "isBipartite(adj, V):\n  color[V] = -1\n  for s from 0 to V - 1:\n    if color[s] != -1: continue\n    color[s] = 0; push s to q\n    while q not empty:\n      u = q.pop()\n      for each v in adj[u]:\n        if color[v] == -1:\n          color[v] = 1 - color[u]; q.push(v)\n        else if color[v] == color[u]:\n          return false\n  return true",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Connected Components Count",
      "explanation": "Finds how many disjoint subgraphs exist in an undirected graph. Each unvisited vertex discovered in the outer loop starts a BFS that marks its entire component and increments the component counter.",
      "pseudocode": "countComponents(adj, V):\n  visited[V] = false; comps = 0\n  for i from 0 to V - 1:\n    if not visited[i]:\n      comps = comps + 1\n      BFS_mark(adj, i, visited)\n  return comps",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    }
  ],
  "implementations": [
    {
      "name": "Cycle Detection (Parent Tracking)",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nbool dfsCycle(const vector<vector<int>>& adj, int u, int parent,\n              vector<bool>& visited) {\n    visited[u] = true;\n    for (int v : adj[u]) {\n        if (!visited[v]) {\n            if (dfsCycle(adj, v, u, visited)) return true;\n        } else if (v != parent) {\n            return true;\n        }\n    }\n    return false;\n}\n\nbool hasCycle(const vector<vector<int>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> visited(n, false);\n    for (int i = 0; i < n; i++) {\n        if (!visited[i] && dfsCycle(adj, i, -1, visited)) return true;\n    }\n    return false;\n}\n\nint main() {\n    vector<vector<int>> tree(4);\n    addEdge(tree, 0, 1);\n    addEdge(tree, 1, 2);\n    addEdge(tree, 2, 3);\n    cout << \"Tree has cycle: \" << (hasCycle(tree) ? \"Yes\" : \"No\") << \"\\n\";\n\n    vector<vector<int>> g(4);\n    addEdge(g, 0, 1);\n    addEdge(g, 1, 2);\n    addEdge(g, 2, 0);\n    addEdge(g, 2, 3);\n    cout << \"Graph with triangle has cycle: \" << (hasCycle(g) ? \"Yes\" : \"No\") << \"\\n\";\n    return 0;\n}\n",
      "output": "Tree has cycle: No\nGraph with triangle has cycle: Yes"
    },
    {
      "name": "Bipartite Check (BFS)",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nbool isBipartite(const vector<vector<int>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<int> color(n, -1);\n    for (int start = 0; start < n; start++) {\n        if (color[start] != -1) continue;\n        queue<int> q;\n        color[start] = 0;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            for (int v : adj[u]) {\n                if (color[v] == -1) {\n                    color[v] = 1 - color[u];\n                    q.push(v);\n                } else if (color[v] == color[u]) {\n                    return false;\n                }\n            }\n        }\n    }\n    return true;\n}\n\nint main() {\n    vector<vector<int>> evenCycle(4);\n    addEdge(evenCycle, 0, 1);\n    addEdge(evenCycle, 1, 2);\n    addEdge(evenCycle, 2, 3);\n    addEdge(evenCycle, 3, 0);\n    cout << \"4-cycle bipartite: \" << (isBipartite(evenCycle) ? \"Yes\" : \"No\") << \"\\n\";\n\n    vector<vector<int>> oddCycle(3);\n    addEdge(oddCycle, 0, 1);\n    addEdge(oddCycle, 1, 2);\n    addEdge(oddCycle, 2, 0);\n    cout << \"3-cycle bipartite: \" << (isBipartite(oddCycle) ? \"Yes\" : \"No\") << \"\\n\";\n    return 0;\n}\n",
      "output": "4-cycle bipartite: Yes\n3-cycle bipartite: No"
    },
    {
      "name": "Connected Components Count",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nint countComponents(const vector<vector<int>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> visited(n, false);\n    int components = 0;\n    for (int s = 0; s < n; s++) {\n        if (visited[s]) continue;\n        components++;\n        queue<int> q;\n        visited[s] = true;\n        q.push(s);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            for (int v : adj[u]) {\n                if (!visited[v]) {\n                    visited[v] = true;\n                    q.push(v);\n                }\n            }\n        }\n    }\n    return components;\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 1, 2);\n    addEdge(adj, 3, 4);\n\n    cout << \"Connected components: \" << countComponents(adj) << \"\\n\";\n    addEdge(adj, 2, 3);\n    cout << \"After adding edge (2,3): \" << countComponents(adj) << \"\\n\";\n    return 0;\n}\n",
      "output": "Connected components: 3\nAfter adding edge (2,3): 2"
    }
  ],
  "problems": [
    {
      "name": "Is Graph Bipartite?",
      "description": "Given an undirected graph as an adjacency list, determine whether its nodes can be 2-colored with no adjacent pair sharing a color.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/is-graph-bipartite/"
    },
    {
      "name": "Redundant Connection",
      "description": "Find the single edge that can be removed from an undirected graph to restore it to a valid tree.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/redundant-connection/"
    },
    {
      "name": "Critical Connections in a Network",
      "description": "Return all bridge edges in a connected undirected network whose removal disconnects the graph.",
      "difficulty": "Hard",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/critical-connections-in-a-network/"
    },
    {
      "name": "Undirected Graph Cycle",
      "description": "Given an undirected graph (possibly disconnected), determine whether it contains any cycle.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/detect-cycle-in-an-undirected-graph/1"
    }
  ]
});
