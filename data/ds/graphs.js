window.DSA_REGISTER_DS({
  "id": "graphs",
  "num": 36,
  "category": "D",
  "title": "Graphs",
  "shortDesc": "Non-linear network ADT of vertices (nodes) and edges connecting pairs of entities, forming the foundation of all graph types and representations.",
  "intro": {
    "what": "A **Graph** `G = (V, E)` is a non-linear data structure made of a finite set of **vertices** (nodes) `V` and a set of **edges** `E` connecting pairs of vertices. Unlike arrays or trees, a graph imposes no strict hierarchy, root, or single-path constraint: vertices can connect freely, cycles may exist, and the graph can even be disconnected.",
    "howItWorks": "Because a graph is an abstract mathematical model, it is stored in memory using a concrete representation such as an **Adjacency List** (`O(V + E)` space, default for sparse graphs), an **Adjacency Matrix** (`O(V^2)` space with `O(1)` edge lookup for dense graphs), or an **Edge List** (`O(E)` space, flat edge array). Core algorithms systematically explore vertices and edges using a `visited` array to avoid infinite loops around cycles.",
    "characteristics": [
      "Notation: `|V|` (or `V`) is the number of vertices and `|E|` (or `E`) is the number of edges.",
      "Classified by direction (**Directed** vs **Undirected**), cost (**Weighted** vs **Unweighted**), and density (**Sparse** vs **Dense**).",
      "Can contain cycles, self-loops, parallel edges, and multiple disconnected components.",
      "Trees are a special case: connected, acyclic undirected graphs with `E = V - 1`.",
      "Adjacency List is optimal for traversals (`O(V + E)`); Adjacency Matrix gives `O(1)` edge queries."
    ],
    "whenUsed": "Use graphs whenever data forms arbitrary many-to-many relationships such as road maps and GPS routing, social networks, computer network topologies, compiler dependency graphs, build systems, and state-space search. If data is strictly sequential, use an array or linked list; if strictly hierarchical with no cycles, a tree is simpler."
  },
  "algorithms": [
    {
      "name": "Breadth-First Search (BFS)",
      "explanation": "Explores a graph level by level starting from a source vertex `src`. It uses a FIFO queue and marks each vertex visited upon enqueueing so every reachable vertex is processed once in non-decreasing distance order.",
      "pseudocode": "BFS(adj, src):\n  create queue q, visited[V] = false\n  visited[src] = true; q.push(src)\n  while q is not empty:\n    u = q.pop()\n    visit(u)\n    for each neighbor v in adj[u]:\n      if not visited[v]:\n        visited[v] = true\n        q.push(v)",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Depth-First Search (DFS)",
      "explanation": "Explores as deep as possible along each branch before backtracking. Implemented cleanly with recursion (or an explicit stack), DFS marks each vertex visited on entry and visits every unvisited neighbor recursively.",
      "pseudocode": "DFS(adj, u, visited):\n  visited[u] = true\n  visit(u)\n  for each neighbor v in adj[u]:\n    if not visited[v]:\n      DFS(adj, v, visited)",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Connected Components",
      "explanation": "Counts and groups maximal sets of vertices reachable from one another in an undirected graph. It loops through every vertex `0..V-1` and launches a new BFS or DFS whenever it finds an unvisited vertex.",
      "pseudocode": "countComponents(adj, V):\n  visited[V] = false; components = 0\n  for i from 0 to V - 1:\n    if not visited[i]:\n      components = components + 1\n      DFS(adj, i, visited)\n  return components",
      "timeComplexity": "O(V + E)",
      "spaceComplexity": "O(V)"
    }
  ],
  "implementations": [
    {
      "name": "Breadth-First Search (BFS)",
      "code": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nvector<int> bfs(const vector<vector<int>>& adj, int src) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> visited(n, false);\n    vector<int> order;\n    queue<int> q;\n\n    visited[src] = true;\n    q.push(src);\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        order.push_back(u);\n        for (int v : adj[u]) {\n            if (!visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    return order;\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 0, 2);\n    addEdge(adj, 1, 3);\n    addEdge(adj, 2, 4);\n    addEdge(adj, 3, 5);\n    addEdge(adj, 4, 5);\n\n    vector<int> order = bfs(adj, 0);\n    cout << \"BFS from 0:\";\n    for (int v : order) cout << \" \" << v;\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "BFS from 0: 0 1 2 3 4 5"
    },
    {
      "name": "Depth-First Search (DFS)",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nvoid dfsHelper(const vector<vector<int>>& adj, int u,\n               vector<bool>& visited, vector<int>& order) {\n    visited[u] = true;\n    order.push_back(u);\n    for (int v : adj[u]) {\n        if (!visited[v]) {\n            dfsHelper(adj, v, visited, order);\n        }\n    }\n}\n\nvector<int> dfs(const vector<vector<int>>& adj, int src) {\n    int n = static_cast<int>(adj.size());\n    vector<bool> visited(n, false);\n    vector<int> order;\n    dfsHelper(adj, src, visited, order);\n    return order;\n}\n\nint main() {\n    int V = 6;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 0, 2);\n    addEdge(adj, 1, 3);\n    addEdge(adj, 2, 4);\n    addEdge(adj, 3, 5);\n    addEdge(adj, 4, 5);\n\n    vector<int> order = dfs(adj, 0);\n    cout << \"DFS from 0:\";\n    for (int v : order) cout << \" \" << v;\n    cout << \"\\n\";\n    return 0;\n}\n",
      "output": "DFS from 0: 0 1 3 5 4 2"
    },
    {
      "name": "Connected Components",
      "code": "#include <iostream>\n#include <vector>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nvoid collect(const vector<vector<int>>& adj, int u,\n             vector<bool>& visited, vector<int>& comp) {\n    visited[u] = true;\n    comp.push_back(u);\n    for (int v : adj[u]) {\n        if (!visited[v]) collect(adj, v, visited, comp);\n    }\n}\n\nint main() {\n    int V = 7;\n    vector<vector<int>> adj(V);\n    addEdge(adj, 0, 1);\n    addEdge(adj, 1, 2);\n    addEdge(adj, 3, 4);\n    // Vertices 5 and 6 are isolated -> 4 components total\n\n    vector<bool> visited(V, false);\n    int count = 0;\n    for (int i = 0; i < V; i++) {\n        if (!visited[i]) {\n            vector<int> comp;\n            collect(adj, i, visited, comp);\n            count++;\n            cout << \"Component \" << count << \":\";\n            for (int v : comp) cout << \" \" << v;\n            cout << \"\\n\";\n        }\n    }\n    cout << \"Total components: \" << count << \"\\n\";\n    return 0;\n}\n",
      "output": "Component 1: 0 1 2\nComponent 2: 3 4\nComponent 3: 5\nComponent 4: 6\nTotal components: 4"
    }
  ],
  "problems": [
    {
      "name": "Clone Graph",
      "description": "Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph while handling cycles.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/clone-graph/"
    },
    {
      "name": "Number of Provinces",
      "description": "Given an n x n connectivity matrix representing cities, count the total number of connected components (provinces).",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-provinces/"
    },
    {
      "name": "Find if Path Exists in Graph",
      "description": "Determine whether there is a valid path between a given source and destination vertex in a bidirectional graph.",
      "difficulty": "Easy",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/find-if-path-exists-in-graph/"
    },
    {
      "name": "BFS of Graph",
      "description": "Return the Breadth-First Search traversal of a connected graph starting from vertex 0.",
      "difficulty": "Easy",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/bfs-traversal-of-graph/1"
    }
  ]
});
