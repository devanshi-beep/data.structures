window.DSA_REGISTER_DS({
  "id": "directed-graphs",
  "num": 37,
  "category": "D",
  "title": "Directed Graphs",
  "shortDesc": "Graphs whose edges are ordered pairs (u → v) with strict one-way direction, modeling asymmetric relationships, flows, and dependencies.",
  "intro": {
    "what": "A **Directed Graph** (or **digraph**) is a graph `G = (V, E)` in which every edge is an **ordered pair** `(u, v)`, written `u -> v`. The existence of edge `u -> v` does not imply that the reverse edge `v -> u` exists.",
    "howItWorks": "In an adjacency list, each vertex `u` stores only its outgoing neighbors, so every directed edge is allocated once. Each vertex tracks two distinct degrees: **out-degree** (edges leaving `u`) and **in-degree** (edges entering `u`). Traversals follow outgoing arcs only, so reachability is asymmetric.",
    "characteristics": [
      "Edges are ordered: `(u, v) != (v, u)`, and maximum simple edges is `V * (V - 1)`.",
      "Directed Handshaking Lemma: `sum(outDegree) = sum(inDegree) = |E|`.",
      "Cycle detection requires **3-color DFS** (`0 = unvisited, 1 = visiting, 2 = done`), because reaching an already finished node is not a cycle.",
      "A directed graph without cycles is a **DAG**, which admits at least one **topological ordering**.",
      "In an adjacency matrix, a directed graph is generally asymmetric (`mat[u][v] != mat[v][u]`)."
    ],
    "whenUsed": "Use directed graphs whenever direction matters: course prerequisites, build and package dependency graphs, web hyperlinks (PageRank), asymmetric social follower graphs, control-flow graphs in compilers, and payment/flow networks."
  },
  "algorithms": [
    {
      "name": "Cycle Detection (DFS Colors)",
      "explanation": "Detects whether a directed graph contains a cycle using three vertex states: `0` (unvisited), `1` (on current recursion stack), and `2` (completely processed). Encountering a neighbor in state `1` proves a back-edge and therefore a cycle.",
      "pseudocode": "hasCycleDFS(u, state):\n  state[u] = 1  // visiting\n  for each v in adj[u]:\n    if state[v] == 1: return true\n    if state[v] == 0 and hasCycleDFS(v, state): return true\n  state[u] = 2  // done\n  return false",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "In-Degree & Out-Degree",
      "explanation": "Computes both incoming and outgoing edge counts for every vertex in one pass over the adjacency list. For each vertex `u`, `outDeg[u]` equals `adj[u].size()`, and each outgoing edge `u -> v` increments `inDeg[v]`.",
      "pseudocode": "computeDegrees(adj, V):\n  inDeg[V] = 0, outDeg[V] = 0\n  for u from 0 to V - 1:\n    outDeg[u] = adj[u].size()\n    for each v in adj[u]:\n      inDeg[v] = inDeg[v] + 1\n  return (inDeg, outDeg)",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Topological Sort (DFS)",
      "explanation": "Produces a linear ordering of vertices in a Directed Acyclic Graph (DAG) so that for every edge `u -> v`, vertex `u` appears before `v`. DFS pushes each vertex to a result list after all its outgoing neighbors finish, then reverses the list.",
      "pseudocode": "topoSortDFS(adj, V):\n  visited[V] = false; order = []\n  for i from 0 to V - 1:\n    if not visited[i]:\n      dfsPost(i, visited, order)\n  reverse(order)\n  return order",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    }
  ],
  "implementations": [
    {
      "name": "Cycle Detection (DFS Colors)",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nbool dfsCycle(const vector<vector<int>>& adj, int u, vector<int>& state) {\n    state[u] = 1; // visiting (on recursion stack)\n    for (int v : adj[u]) {\n        if (state[v] == 1) return true;\n        if (state[v] == 0 && dfsCycle(adj, v, state)) return true;\n    }\n    state[u] = 2; // fully processed\n    return false;\n}\n\nbool hasDirectedCycle(const vector<vector<int>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<int> state(n, 0);\n    for (int i = 0; i < n; i++) {\n        if (state[i] == 0 && dfsCycle(adj, i, state)) return true;\n    }\n    return false;\n}\n\nint main() {\n    vector<vector<int>> dag(4);\n    dag[0] = {1, 2};\n    dag[1] = {3};\n    dag[2] = {3};\n    cout << \"DAG has cycle: \" << (hasDirectedCycle(dag) ? \"Yes\" : \"No\") << \"\\n\";\n\n    vector<vector<int>> cyclic(4);\n    cyclic[0] = {1};\n    cyclic[1] = {2};\n    cyclic[2] = {3};\n    cyclic[3] = {1}; // back-edge creates cycle 1 -> 2 -> 3 -> 1\n    cout << \"Cyclic graph has cycle: \" << (hasDirectedCycle(cyclic) ? \"Yes\" : \"No\") << \"\\n\";\n    return 0;\n}\n",
      "output": "DAG has cycle: No\nCyclic graph has cycle: Yes"
    },
    {
      "name": "In-Degree & Out-Degree",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    int V = 5;\n    vector<vector<int>> adj(V);\n    adj[0] = {1, 2};\n    adj[1] = {3};\n    adj[2] = {3, 4};\n    adj[3] = {4};\n\n    vector<int> inDeg(V, 0), outDeg(V, 0);\n    for (int u = 0; u < V; u++) {\n        outDeg[u] = static_cast<int>(adj[u].size());\n        for (int v : adj[u]) {\n            inDeg[v]++;\n        }\n    }\n\n    int sumIn = 0, sumOut = 0;\n    for (int i = 0; i < V; i++) {\n        cout << \"Vertex \" << i << \": in=\" << inDeg[i] << \", out=\" << outDeg[i] << \"\\n\";\n        sumIn += inDeg[i];\n        sumOut += outDeg[i];\n    }\n    cout << \"Sum(in)=\" << sumIn << \", Sum(out)=\" << sumOut << \"\\n\";\n    return 0;\n}\n",
      "output": "Vertex 0: in=0, out=2\nVertex 1: in=1, out=1\nVertex 2: in=1, out=2\nVertex 3: in=2, out=1\nVertex 4: in=2, out=0\nSum(in)=6, Sum(out)=6"
    },
    {
      "name": "Topological Sort (DFS)",
      "code": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nvoid dfsTopo(const vector<vector<int>>& adj, int u,\n             vector<bool>& visited, vector<int>& order) {\n    visited[u] = true;\n    for (int v : adj[u]) {\n        if (!visited[v]) dfsTopo(adj, v, visited, order);\n    }\n    order.push_back(u);\n}\n\nvector<int> topoSort(const vector<vector<int>>& adj) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> visited(n, false);\n    vector<int> order;\n    for (int i = 0; i < n; i++) {\n        if (!visited[i]) dfsTopo(adj, i, visited, order);\n    }\n    reverse(order.begin(), order.end());\n    return order;\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    adj[5] = {2, 0};\n    adj[4] = {0, 1};\n    adj[2] = {3};\n    adj[3] = {1};\n\n    vector<int> order = topoSort(adj);\n    cout << \"Topological Order:\";\n    for (int v : order) cout << \" \" << v;\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "Topological Order: 5 4 2 3 1 0"
    }
  ],
  "problems": [
    {
      "name": "Course Schedule",
      "description": "Determine if it is possible to finish all courses given directed prerequisite pairs (equivalent to cycle detection in a digraph).",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/course-schedule/"
    },
    {
      "name": "Course Schedule II",
      "description": "Return a valid ordering of courses to satisfy all prerequisites, or an empty array if a dependency cycle exists.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/course-schedule-ii/"
    },
    {
      "name": "Find Eventual Safe States",
      "description": "Identify all vertices in a directed graph from which every possible path leads to a terminal node with no cycles.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-eventual-safe-states/"
    },
    {
      "name": "Detect Cycle in a Directed Graph",
      "description": "Check whether a given directed graph contains at least one directed cycle.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/detect-cycle-in-a-directed-graph/1"
    }
  ]
});
