window.DSA_REGISTER_DS({
  "id": "unweighted-graphs",
  "num": 40,
  "category": "D",
  "title": "Unweighted Graphs",
  "shortDesc": "Graphs whose edges carry no weights — representing pure binary connectivity where every edge counts as 1 step and BFS yields optimal shortest paths.",
  "parentRelationship": "A **type of Graph** (#36) classified by edge cost. Contrasts with **Weighted Graphs** (#39). Can be **Directed** (#37) or **Undirected** (#38), and stored as an **Adjacency List** (#42), **Adjacency Matrix** (#41, ideal for `bool`/bitset), or **Edge List** (#43).",
  "tags": [
    "Binary Connectivity",
    "Hop Count",
    "BFS Shortest Path",
    "Minimum Overhead",
    "Graph Type"
  ],
  "intro": {
    "what": "An **Unweighted Graph** is a graph `G = (V, E)` where edges store **only presence/absence** — no cost, distance, or weight attribute. Equivalently, every edge can be viewed as having an implicit uniform weight of `1`.",
    "purpose": "To represent pure relationships (connected vs not connected) with minimal memory footprint and linear-time shortest-path discovery via BFS.",
    "whyDeveloped": "Many problems care only whether entities are linked and how many hops separate them — dropping edge weights shrinks node memory and eliminates the `O(log V)` priority-queue cost of Dijkstra.",
    "problemSolved": "Answers reachability, minimum-hop shortest paths, degrees of separation, connectivity, and topological ordering in strict `O(V + E)` linear time.",
    "whereUsed": [
      "Social network 'degrees of separation' (LinkedIn 1st/2nd/3rd connections)",
      "Word ladder transformations and puzzle state-space solvers (Rubik's cube, sliding tile)",
      "Unweighted maze / 2D grid shortest-path solving",
      "Dependency graphs, web link connectivity, and peer-to-peer hop counting"
    ],
    "whenToUse": [
      "All edges represent equal steps, hops, or pure yes/no relationships",
      "You need guaranteed shortest path in `O(V + E)` without Dijkstra overhead",
      "You want compact adjacency storage (even a bitset per row in a dense matrix!)"
    ],
    "whenToAvoid": [
      "Edges have unequal real-world costs, distances, or capacities — use a Weighted Graph (#39)"
    ]
  },
  "internalWorking": {
    "overview": "Each edge entry stores **only the destination index** (`Node{toIdx, next}`). No weight field exists, so every `addEdge` inserts pure connectivity, and there is no `updateEdgeWeight` operation.",
    "memoryLayout": "Compact `Node{toIdx, next}` list nodes (often half the size of weighted nodes). In an unweighted Adjacency Matrix, each cell needs only 1 bit (`std::bitset` or `bool`), slashing space by 32x compared to `int` matrices.",
    "organization": "Because every edge has identical cost `1`, a FIFO **queue** inside BFS visits vertices in strictly non-decreasing distance order (`dist = 0, 1, 2, ...`). The **first time** BFS discovers vertex `v` is mathematically guaranteed to be its shortest path from `src`.",
    "accessMechanism": "Checking `hasEdge(u, v)` scans `u`'s list in `O(deg(u))`. Reconstructing the shortest path records `parent[v] = u` during BFS and walks backwards from `dst` to `src`.",
    "properties": [
      "Implicit uniform cost: every edge represents exactly `1` hop.",
      "BFS solves Single-Source Shortest Path (SSSP) in strict **`O(V + E)`** — strictly faster than Dijkstra's `O((V + E) log V)`.",
      "Multi-source BFS (pushing all starting nodes at distance 0 simultaneously) finds nearest distance to *any* source in `O(V + E)`.",
      "For **unweighted directed** graphs with no cycles (DAG), DP over topological order also finds shortest and longest paths in `O(V + E)`.",
      "No `updateEdgeWeight` operation exists because edges have no weight."
    ],
    "allocation": "One `Node{toIdx, next}` per edge (directed) or two per edge (undirected). Zero extra memory for cost/weight metadata.",
    "pointersRefs": "Standard linked-list adjacency pointers (`Node* next`) paired with index-based `toIdx`.",
    "diagram": "Unweighted Graph (all edges = 1 hop):\n        10\n       /  \\\n     20    30\n      |     |\n     40 -- 50\n\nBFS Layers from 10 (FIFO queue guarantees shortest hops):\n  Layer 0 (0 hops):  10\n  Layer 1 (1 hop):   20, 30\n  Layer 2 (2 hops):  40, 50  --> Shortest(10->50): 10 -> 30 -> 50 (2 hops)"
  },
  "crud": {
    "create": {
      "summary": "Add vertices and connect them with pure unweighted edges.",
      "details": [
        "`addVertex(label)`: appends a vertex with an empty neighbor list.",
        "`addEdge(u, v)`: inserts `toIdx(v)` into `u`'s list (and symmetrically into `v` if undirected)."
      ]
    },
    "read": {
      "summary": "Verify edge existence, traverse with BFS/DFS, or compute exact minimum-hop shortest paths with `shortestPathBFS`.",
      "details": [
        "`shortestPathBFS(src, dst, outPath)`: returns minimum hop count and reconstructs the actual path via the `parent` array."
      ]
    },
    "update": {
      "summary": "Relabel an existing vertex (there are no edge weights to update).",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: renames the vertex label in place while preserving every neighbor link."
      ]
    },
    "deleteOp": {
      "summary": "Remove an edge or delete a vertex along with every incident edge.",
      "details": [
        "`removeEdge(u, v)`: removes the binary link from `u` (and `v` if undirected).",
        "`deleteVertex(label)`: frees the vertex's list, strips all incoming references, and shifts indices `> idx`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "UnweightedGraph g(false)",
        "state": "V = {}, E = {}"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20),(10,30),(20,40),(30,50),(40,50)",
        "state": "10:[20,30] 20:[10,40] 30:[10,50] 40:[20,50] 50:[30,40]"
      },
      {
        "step": "3. Read & BFS Shortest Path",
        "operation": "bfs(10), dfs(10), shortestPathBFS(10, 50)",
        "state": "BFS: 10 20 30 40 50 | DFS: 10 20 40 50 30 | Path: 10->30->50 (2 hops)"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35)",
        "state": "10:[20,35] 35:[10,50] ..."
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10,20); deleteVertex(20)",
        "state": "Edges (10,20),(20,40) removed; graph is now path 10-35-50-40"
      },
      {
        "step": "6. Final",
        "operation": "shortestPathBFS(10, 40)",
        "state": "3 hops via 10 -> 35 -> 50 -> 40"
      }
    ],
    "specialCases": {
      "summary": "Even simple unweighted graphs have key algorithmic subtleties around DFS vs BFS shortest paths and unreachable targets.",
      "limitations": [
        {
          "title": "DFS Does NOT Find Shortest Paths",
          "explanation": "DFS dives blindly down one branch and may reach `dst` via a long detour (e.g., 4 hops) before exploring a 1-hop direct neighbor.",
          "workaround": "Always use **BFS** (FIFO queue) for minimum-hop shortest paths in unweighted graphs.",
          "complexity": "O(V + E)"
        },
        {
          "title": "Unreachable Target Handling",
          "explanation": "If `dst` lies in a different connected component (or is unreachable along directed edges), `dist[dst]` stays `-1`.",
          "workaround": "Check `if (dist[dst] == -1) return -1;` before following `parent[]` pointers.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nvector<int> adj[MAX];\nchar label[MAX] = {'A', 'B', 'C', 'D', 'E'};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nbool hasEdge(int u, int v) {\n    if (!active[u] || !active[v]) return false;\n    for (int x : adj[u]) if (x == v) return true;\n    return false;\n}\n\nvoid removeEdge(int u, int v) {\n    adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());\n    adj[v].erase(remove(adj[v].begin(), adj[v].end(), u), adj[v].end());\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (int x : adj[v])\n        adj[x].erase(remove(adj[x].begin(), adj[x].end(), v), adj[x].end());\n    adj[v].clear();\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << label[i] << \" -> \";\n        for (int x : adj[i]) cout << label[x] << \" \";\n        cout << \"\\n\";\n    }\n}\n\nvoid dfsHelper(int u, bool visited[]) {\n    visited[u] = true; cout << label[u] << \" \";\n    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited);\n}\n\nvoid shortestPathBFS(int src, int dst) {\n    int dist[MAX], parent[MAX];\n    for (int i = 0; i < n; i++) { dist[i] = -1; parent[i] = -1; }\n    queue<int> q;\n    dist[src] = 0; q.push(src);\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        for (int v : adj[u]) {\n            if (active[v] && dist[v] == -1) {\n                dist[v] = dist[u] + 1;\n                parent[v] = u;\n                q.push(v);\n            }\n        }\n    }\n    cout << \"Shortest hops(\" << label[src] << \" -> \" << label[dst] << \") = \" << dist[dst];\n    if (dist[dst] != -1) {\n        vector<int> path;\n        for (int cur = dst; cur != -1; cur = parent[cur]) path.push_back(cur);\n        reverse(path.begin(), path.end());\n        cout << \" | Path: \";\n        for (int x : path) cout << label[x] << \" \";\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(2, 4); addEdge(3, 4);\n    cout << \"Initial Unweighted Graph:\\n\"; display();\n    cout << \"hasEdge(A, C): \" << (hasEdge(0, 2) ? \"true\" : \"false\") << \"\\n\";\n    bool vis[MAX] = {false};\n    cout << \"DFS(A): \"; dfsHelper(0, vis); cout << \"\\n\";\n    shortestPathBFS(0, 4);\n    label[2] = 'Z'; removeEdge(2, 4); removeVertex(1);\n    cout << \"\\nAfter rename(C->Z), removeEdge(Z-E), removeVertex(B):\\n\";\n    display(); shortestPathBFS(0, 4);\n    return 0;\n}\n",
    "scratchOutput": "Initial Unweighted Graph:\nA -> B C \nB -> A D \nC -> A E \nD -> B E \nE -> C D \nhasEdge(A, C): true\nDFS(A): A B D E C \nShortest hops(A -> E) = 2 | Path: A C E \n\nAfter rename(C->Z), removeEdge(Z-E), removeVertex(B):\nA -> Z \nZ -> A \nD -> E \nE -> D \nShortest hops(A -> E) = -1\n",
    "codeSections": [
      {
        "title": "Lean Unweighted Adjacency List",
        "explanation": "`vector<int> adj[20]` stores plain vertex IDs with no weight field, matching the lightest representation for unweighted graphs."
      },
      {
        "title": "CRUD Operations",
        "explanation": "Supports adding/checking/removing symmetric edges, renaming vertex labels in `label[]`, and soft-deleting vertices with `active[]`."
      },
      {
        "title": "BFS Shortest Path & Parent Tracking",
        "explanation": "In an unweighted graph, BFS finds the minimum-hop path automatically; `parent[]` reconstructs the exact route from `src` to `dst`."
      },
      {
        "title": "DFS Traversal",
        "explanation": "Recursive depth-first exploration visits every reachable active vertex."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<int>>",
    "stlNote": "For 0-indexed unweighted graphs, `vector<vector<int>>` is the fastest, cleanest STL representation for BFS shortest paths.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nvoid addEdge(vector<vector<int>>& adj, int u, int v) {\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nint main() {\n    int n = 5;\n    vector<vector<int>> adj(n);\n    addEdge(adj, 0, 1); addEdge(adj, 0, 2); addEdge(adj, 1, 3); addEdge(adj, 2, 4); addEdge(adj, 3, 4);\n\n    vector<int> dist(n, -1), parent(n, -1);\n    queue<int> q;\n    dist[0] = 0; q.push(0);\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        for (int v : adj[u]) if (dist[v] == -1) {\n            dist[v] = dist[u] + 1; parent[v] = u; q.push(v);\n        }\n    }\n    vector<int> path;\n    for (int cur = 4; cur != -1; cur = parent[cur]) path.push_back(cur);\n    reverse(path.begin(), path.end());\n    cout << \"Shortest hops(0 -> 4) = \" << dist[4] << \" | Path: \";\n    for (int x : path) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Shortest hops(0 -> 4) = 2 | Path: 0 2 4 \n",
    "stlHighlights": [
      {
        "aspect": "Zero Weight Overhead",
        "detail": "Plain `int` adjacency vectors pack tightly into CPU cache."
      },
      {
        "aspect": "Dual-Purpose dist Vector",
        "detail": "`dist[v] == -1` cleanly acts as both unvisited check and distance storage."
      },
      {
        "aspect": "Dynamic Sizing",
        "detail": "Works for any `n` passed at runtime without a fixed `MAX = 20` limit."
      }
    ],
    "codeGuide": {
      "problem": "Implement an unweighted undirected graph that finds the shortest path (minimum hops) using BFS.",
      "approach": [
        "Store only neighbor indices in `vector<int> adj[20]` (no weights needed).",
        "During BFS, initialize `dist[]` to `-1` (serves as both visited flag and hop count) and record `parent[v] = u`.",
        "Walk `parent[]` backward from `dst` to `src` and reverse it to print the shortest path."
      ],
      "explanation": [
        {
          "line": "if (active[v] && dist[v] == -1)",
          "note": "Because every edge has cost 1, the first time BFS reaches `v` is guaranteed to be shortest."
        },
        {
          "line": "dist[v] = dist[u] + 1; parent[v] = u;",
          "note": "Records exact hop count and previous vertex for path reconstruction."
        },
        {
          "line": "for (int cur = dst; cur != -1; cur = parent[cur])",
          "note": "Backtracks from destination to source along the shortest-path tree."
        },
        {
          "line": "reverse(path.begin(), path.end());",
          "note": "Flips the path so it prints in forward `src -> dst` order."
        }
      ],
      "dryRun": [
        {
          "step": "Initial BFS(A -> E)",
          "detail": "Discovers B(1), C(1), D(2), E(2). Backtracking E->C->A gives `Path: A C E` (2 hops)."
        },
        {
          "step": "After removing Z-E & B",
          "detail": "E becomes disconnected; `dist[4]` stays `-1`."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Check/Remove edge: O(deg) | DFS & BFS Shortest Path: O(V + E)"
    },
    "stlGuide": {
      "problem": "Find the shortest path in an unweighted graph using `std::vector<std::vector<int>>` and `std::queue`.",
      "approach": [
        "Allocate `vector<vector<int>> adj(n)` and add undirected edges.",
        "Initialize `dist` and `parent` vectors to `-1` and run BFS from vertex 0.",
        "Reconstruct and reverse the path from target vertex 4."
      ],
      "explanation": [
        {
          "line": "vector<int> dist(n, -1), parent(n, -1);",
          "note": "Allocates exact size `n` with -1 meaning unvisited / no parent."
        },
        {
          "line": "dist[v] = dist[u] + 1; parent[v] = u;",
          "note": "Updates hop distance and predecessor on first discovery."
        },
        {
          "line": "reverse(path.begin(), path.end());",
          "note": "Converts destination-to-source chain into `0 2 4`."
        }
      ],
      "dryRun": [
        {
          "step": "BFS from 0",
          "detail": "Queue order: 0 -> 1(1), 2(1) -> 3(2), 4(2)."
        },
        {
          "step": "Reconstruct 4",
          "detail": "4 -> parent 2 -> parent 0 -> reversed: `0 2 4`."
        }
      ],
      "timeComplexity": "Add edge: O(1) | BFS Shortest Path: O(V + E) | Space: O(V + E)"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V + E)",
        "why": "Minimal edge nodes without weight fields."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Uniqueness scan for vertex labels (O(1) avg with hash map); edge insert prepends node."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS finds exact minimum-hop shortest path in linear O(V + E) time."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans `u`'s list (O(1) with a `bool`/bitset Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Only vertex relabeling applies; there are no edge weights to update."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` unlinks node(s); `deleteVertex` removes all incident references."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits each reachable vertex and edge once."
      }
    ],
    "note": "Always prefer **BFS** over Dijkstra for unweighted graphs — both give the exact same shortest path, but BFS saves the `O(log V)` priority-queue factor."
  },
  "practicalUses": {
    "realWorld": [
      "Social network degrees of separation (1st, 2nd, 3rd connections)",
      "Maze solving, robotics grid step-counting, and puzzle solvers",
      "Counting minimum web clicks or flight layovers between two endpoints"
    ],
    "programming": [
      "Dependency reachability and garbage collection object tracing",
      "Unit-cost state-space search in AI and automated testing"
    ],
    "competitive": [
      "Standard BFS, multi-source BFS (rotting oranges / nearest exit), and bidirectional BFS",
      "Bipartiteness checking, connected components, and cycle detection"
    ],
    "interviews": [
      "Word Ladder (shortest transformation sequence = unweighted BFS)",
      "Rotting Oranges / 01 Matrix (multi-source BFS)",
      "Shortest Path in Binary Matrix (8-directional grid BFS)"
    ],
    "algorithms": [
      "Breadth-First Search (BFS) & Multi-Source BFS",
      "Bidirectional BFS (cuts search space exponentially on huge graphs)",
      "Depth-First Search (DFS) & Topological Sort"
    ],
    "problems": [
      "LeetCode 127 — Word Ladder",
      "LeetCode 994 — Rotting Oranges",
      "LeetCode 542 — 01 Matrix",
      "LeetCode 1091 — Shortest Path in Binary Matrix",
      "LeetCode 752 — Open the Lock"
    ]
  }
});
