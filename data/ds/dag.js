window.DSA_REGISTER_DS({
  "id": "dag",
  "num": 44,
  "category": "D",
  "title": "Directed Acyclic Graphs (DAG)",
  "shortDesc": "A directed graph with zero cycles, guaranteeing at least one topological ordering for dependency scheduling and DP.",
  "intro": {
    "what": "A Directed Acyclic Graph (DAG) is a directed graph `G = (V, E)` that contains no directed cycles — starting from any vertex `u`, there is no non-empty directed path returning to `u`. This acyclicity turns arbitrary dependencies into a valid partial order.",
    "howItWorks": "A DAG is typically stored using an adjacency list (`vector<vector<int>>` for unweighted edges or `vector<vector<pair<int, int>>>` for weighted edges). Every finite non-empty DAG has at least one source vertex with in-degree `0` and at least one sink with out-degree `0`. Peeling off sources repeatedly yields a **topological ordering** where every edge `u -> v` places `u` before `v`, enabling single-pass relaxation and bottom-up DP.",
    "characteristics": [
      "Strictly forbids directed cycles and self-loops (`u -> u`)",
      "Always admits at least one valid **topological ordering**",
      "Contains at least one vertex with `in-degree = 0` (source) and one with `out-degree = 0` (sink)",
      "Supports shortest and longest paths in **O(V + E)** time even with negative edge weights",
      "Space complexity is **O(V + E)** using an adjacency list"
    ],
    "whenUsed": "Use a DAG whenever relationships are strictly directional and circular dependencies are invalid — such as build pipelines (Make, Bazel), package dependency resolution (npm, pip), workflow schedulers (Airflow, Spark), Git commit histories, spreadsheet recalculation, and DP transitions over states without cycles."
  },
  "algorithms": [
    {
      "name": "Kahn's Topological Sort (BFS)",
      "explanation": "Computes a linear ordering of vertices such that for every directed edge `u -> v`, `u` appears before `v`. It tracks the in-degree of every vertex, pushes all vertices with in-degree `0` into a queue, and iteratively removes them while decrementing their neighbors' in-degrees. If fewer than `V` vertices are emitted, the graph contains a cycle.",
      "pseudocode": "inDegree[0..V-1] = 0\nfor each edge u -> v: inDegree[v]++\nqueue = all vertices with inDegree[v] == 0\norder = []\nwhile queue not empty:\n    u = queue.pop()\n    order.append(u)\n    for each neighbor v of u:\n        inDegree[v]--\n        if inDegree[v] == 0: queue.push(v)\nif len(order) != V: report cycle\nreturn order",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V + E)"
    },
    {
      "name": "Shortest Path in DAG",
      "explanation": "Finds single-source shortest paths in a weighted DAG by first computing a topological ordering and then relaxing outgoing edges of each vertex in that exact order. Because every predecessor of `v` is processed before `v`, each vertex's distance is finalized once—handling negative edge weights cleanly without Dijkstra's heap or Bellman-Ford's `V-1` passes.",
      "pseudocode": "topo = topologicalSort(adj)\ndist[0..V-1] = +INF; dist[src] = 0\nfor each u in topo:\n    if dist[u] == +INF: continue\n    for each (v, w) in adj[u]:\n        if dist[u] + w < dist[v]:\n            dist[v] = dist[u] + w\nreturn dist",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Kahn's Topological Sort (BFS)",
      "code": "#include <iostream>\n#include <queue>\n#include <vector>\nusing namespace std;\n\nvector<int> kahnTopoSort(int n, const vector<vector<int>>& adj) {\n    vector<int> indeg(n, 0);\n    for (int u = 0; u < n; ++u) {\n        for (int v : adj[u]) indeg[v]++;\n    }\n    queue<int> q;\n    for (int i = 0; i < n; ++i) {\n        if (indeg[i] == 0) q.push(i);\n    }\n    vector<int> order;\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        order.push_back(u);\n        for (int v : adj[u]) {\n            if (--indeg[v] == 0) q.push(v);\n        }\n    }\n    return (static_cast<int>(order.size()) == n) ? order : vector<int>{};\n}\n\nint main() {\n    int n = 6;\n    vector<vector<int>> adj(n);\n    adj[5] = {2, 0};\n    adj[4] = {0, 1};\n    adj[2] = {3};\n    adj[3] = {1};\n\n    vector<int> order = kahnTopoSort(n, adj);\n    cout << \"Topo Order:\";\n    for (int v : order) cout << ' ' << v;\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Topo Order: 4 5 2 0 3 1"
    },
    {
      "name": "Shortest Path in DAG",
      "code": "#include <climits>\n#include <iostream>\n#include <queue>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nvector<int> shortestPathDAG(int n, int src, const vector<vector<pair<int, int>>>& adj) {\n    vector<int> indeg(n, 0);\n    for (int u = 0; u < n; ++u) {\n        for (const auto& e : adj[u]) indeg[e.first]++;\n    }\n    queue<int> q;\n    for (int i = 0; i < n; ++i) {\n        if (indeg[i] == 0) q.push(i);\n    }\n    vector<int> topo;\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        topo.push_back(u);\n        for (const auto& e : adj[u]) {\n            if (--indeg[e.first] == 0) q.push(e.first);\n        }\n    }\n    vector<int> dist(n, INT_MAX);\n    dist[src] = 0;\n    for (int u : topo) {\n        if (dist[u] == INT_MAX) continue;\n        for (const auto& e : adj[u]) {\n            if (dist[u] + e.second < dist[e.first]) {\n                dist[e.first] = dist[u] + e.second;\n            }\n        }\n    }\n    return dist;\n}\n\nint main() {\n    int n = 6;\n    vector<vector<pair<int, int>>> adj(n);\n    adj[0] = {{1, 5}, {2, 3}};\n    adj[1] = {{3, 6}, {2, 2}};\n    adj[2] = {{4, 4}, {5, 2}, {3, 7}};\n    adj[3] = {{4, -1}};\n    adj[4] = {{5, -2}};\n\n    vector<int> dist = shortestPathDAG(n, 1, adj);\n    cout << \"Shortest from 1:\";\n    for (int d : dist) cout << ' ' << (d == INT_MAX ? -1 : d);\n    cout << '\\n';\n    return 0;\n}\n",
      "output": "Shortest from 1: -1 0 2 6 5 3"
    }
  ],
  "problems": [
    {
      "name": "Course Schedule II",
      "description": "Return a valid ordering of courses to finish all prerequisites, or an empty array if a dependency cycle makes it impossible.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/course-schedule-ii/"
    },
    {
      "name": "All Paths From Source to Target",
      "description": "Given a DAG of `n` nodes, enumerate every possible directed path from node `0` to node `n - 1`.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/all-paths-from-source-to-target/"
    },
    {
      "name": "Topological Sort",
      "description": "Given a directed acyclic graph with `V` vertices and `E` edges, compute a valid topological ordering using BFS or DFS.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/topological-sort/1"
    },
    {
      "name": "Shortest Path in Directed Acyclic Graph",
      "description": "Find the shortest distance from vertex `0` to every other vertex in a weighted DAG, returning `-1` for unreachable vertices.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/shortest-path-in-directed-acyclicgraph/1"
    }
  ]
});
