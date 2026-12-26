window.DSA_REGISTER_DS({
  "id": "undirected-graphs",
  "num": 38,
  "category": "D",
  "title": "Undirected Graphs",
  "shortDesc": "Graphs whose edges are unordered pairs {u, v} representing mutual, symmetric two-way connections between vertices.",
  "parentRelationship": "A **type of Graph** (#36) classified by edge direction. Contrasts with **Directed Graphs** (#37). Can be **Weighted** (#39) or **Unweighted** (#40), and stored with an **Adjacency List** (#42), **Adjacency Matrix** (#41), or **Edge List** (#43). A connected acyclic undirected graph is a **Tree**.",
  "tags": [
    "Symmetric Edges",
    "Degree",
    "Connected Components",
    "Handshaking Lemma",
    "Graph Type"
  ],
  "intro": {
    "what": "An **Undirected Graph** is a graph `G = (V, E)` in which every edge is an **unordered pair** `{u, v}`. If `u` is connected to `v`, then `v` is automatically connected to `u` (`hasEdge(u, v) == hasEdge(v, u)`).",
    "purpose": "To model mutual, bidirectional relationships where neither endpoint acts purely as source or destination — friendships, cables, collaborations, and two-way roads.",
    "whyDeveloped": "When connections are strictly symmetric, encoding them as two independent directed edges wastes logic and invites inconsistency (e.g., forgetting to remove one direction). Undirected graphs enforce symmetry as a core invariant.",
    "problemSolved": "Simplifies connectivity analysis, clustering into connected components, spanning tree construction, bipartite matching, and articulation-point / bridge detection.",
    "whereUsed": [
      "Mutual social networks (Facebook friends, LinkedIn connections)",
      "Electrical grids, Ethernet/fiber LAN topologies, and telecommunication networks",
      "Chemistry molecular bond graphs (atoms as vertices, bonds as edges)",
      "Collaboration graphs, image segmentation, and mesh geometry in computer graphics",
      "Two-way highway and rail networks"
    ],
    "whenToUse": [
      "Relationship between A and B is inherently mutual/bidirectional",
      "You need connected components, MST (Kruskal/Prim), bridges, articulation points, or bipartiteness",
      "You want symmetric edge lookup and clean parent-aware cycle detection"
    ],
    "whenToAvoid": [
      "Direction matters (prerequisites, one-way streets, follows) — use a Directed Graph (#37)",
      "Every node has exactly one parent with no cycles — a Tree is simpler"
    ]
  },
  "internalWorking": {
    "overview": "Each undirected edge `{u, v}` (with `u != v`) is stored **twice** in an Adjacency List — once in `u`'s list and once in `v`'s list — so neighbor iteration from either endpoint is instant. In an Adjacency Matrix, the matrix is strictly **symmetric** (`A[u][v] == A[v][u]`), so only half needs to be computed conceptually.",
    "memoryLayout": "The `vertices` vector holds `{label, head}`. Each distinct undirected edge `{u, v}` allocates two `NeighborNode` structs (one in `u`'s list, one in `v`'s list). Self-loops `{u, u}` allocate one node to avoid duplicates while contributing `2` to `degree(u)`.",
    "organization": "Symmetry invariant: `v` appears in `adj[u]` if and only if `u` appears in `adj[v]`. Notice how `deleteVertex(idx)` can jump directly to every neighbor of `idx` to unlink `idx` — no blind scan of non-neighbors is needed to purge edges!",
    "accessMechanism": "`hasEdge(u, v)` searches either `u`'s or `v`'s list (optimally the smaller-degree list). `countComponents()` runs BFS from every unvisited vertex, counting connected islands.",
    "properties": [
      "Symmetry: `{u, v} == {v, u}`, so `hasEdge(u, v) == hasEdge(v, u)` always holds.",
      "Handshaking Lemma: `sum of degree(v) = 2 * |E|`. Therefore the number of odd-degree vertices is always **even**.",
      "Maximum edges in a simple undirected graph: `V * (V - 1) / 2`.",
      "Cycle detection with DFS/BFS is simple: hitting a visited neighbor `nbr != parent` proves a cycle exists.",
      "A **connected** undirected graph with `|E| = |V| - 1` is a **tree**."
    ],
    "allocation": "Two `NeighborNode` heap allocations per non-loop edge, one per self-loop. Total edge memory is `O(2E) = O(E)`.",
    "pointersRefs": "Each `NeighborNode` stores integer `toIdx` (safe across vector reallocation) and `next`. When `deleteVertex(idx)` erases a slot, it first unlinks symmetric back-edges using `vertices[idx].head` directly, then shifts indices above `idx`.",
    "diagram": "Undirected Graph:\n    10 --- 20 --- 50\n     |      |\n    30 --- 40\n\nSymmetric Adjacency Lists (each edge stored at BOTH endpoints):\n10 (deg=2) -- 20 -> 30 -> null\n20 (deg=3) -- 10 -> 40 -> 50 -> null\n30 (deg=2) -- 10 -> 40 -> null\n40 (deg=2) -- 20 -> 30 -> null\n50 (deg=1) -- 20 -> null\n\nHandshaking Check: 2+3+2+2+1 = 10 = 2 * 5 edges!\nDeleting vertex 20 isolates 50 -> Connected Components: 1 -> 2"
  },
  "crud": {
    "create": {
      "summary": "Insert vertices and add symmetric edges `{u, v}` mirrored on both endpoint lists.",
      "details": [
        "`addVertex(label)`: appends a new isolated vertex (increases component count by 1).",
        "`addEdge(u, v)`: inserts `v` into `u`'s list AND `u` into `v`'s list (unless `u == v`)."
      ]
    },
    "read": {
      "summary": "Query symmetric edges, vertex degree, number of connected components, or traverse via BFS/DFS.",
      "details": [
        "`hasEdge(u, v)` always returns the same answer as `hasEdge(v, u)`.",
        "`degree(v)`: counts incident edges (self-loops count as 2).",
        "`countComponents()`: counts disconnected subgraphs using BFS over all vertices."
      ]
    },
    "update": {
      "summary": "Relabel a vertex without disturbing symmetric neighbor links.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates `vertices[idx].label` directly once uniqueness is verified. In the STL `unordered_map` version, all neighbor sets pointing to `oldV` are updated to `newV`."
      ]
    },
    "deleteOp": {
      "summary": "Delete an edge from both endpoints, or delete a vertex and automatically unlink every symmetric neighbor entry.",
      "details": [
        "`removeEdge(u, v)`: unlinks `v` from `u` and `u` from `v` symmetrically.",
        "`deleteVertex(label)`: uses `idx`'s own neighbor list to jump straight to each neighbor and remove `idx`, frees `idx`'s list, shifts indices `> idx`, and erases the vertex (may split 1 component into multiple!)."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "UndirectedGraph ug",
        "state": "V = {}, E = {}, components = 0"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20),(10,30),(20,40),(30,40),(20,50)",
        "state": "10:[20,30] 20:[10,40,50] 30:[10,40] 40:[20,30] 50:[20] (components=1)"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "hasEdge(10,20), hasEdge(20,10), bfs(10), dfs(10)",
        "state": "true, true | BFS: 10 20 30 40 50 | DFS: 10 20 40 30 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35)",
        "state": "10:[20,35] 20:[10,40,50] 35:[10,40] 40:[20,35] 50:[20]"
      },
      {
        "step": "5. Delete",
        "operation": "deleteVertex(20)",
        "state": "Edges (10,20),(20,40),(20,50) purged -> 50 isolated!"
      },
      {
        "step": "6. Final",
        "operation": "countComponents(); bfs(10)",
        "state": "components = 2 ({10,35,40} & {50}) | BFS(10): 10 35 40"
      }
    ],
    "specialCases": {
      "summary": "Undirected graphs must preserve symmetry on every mutation and avoid confusing a parent edge with a cycle.",
      "limitations": [
        {
          "title": "False Cycle Detection on Immediate Back-Edge",
          "explanation": "Traversing `10 -> 20` immediately sees `10` as a visited neighbor of `20`, which is the same edge, not a cycle.",
          "workaround": "Pass `parent` during DFS/BFS; only report a cycle if a visited neighbor satisfies `nbr != parent`.",
          "complexity": "O(V + E)"
        },
        {
          "title": "Double Storage of Edges",
          "explanation": "Every undirected edge allocates two list entries (`2E` total). Forgetting to update both endpoints corrupts the symmetry invariant.",
          "workaround": "Always mutate both sides inside a single helper method (`addEdge`, `removeEdge`, `deleteVertex`).",
          "complexity": "O(2E) = O(E)"
        },
        {
          "title": "Vertex Deletion Can Disconnect the Graph",
          "explanation": "Deleting an articulation point (like vertex `20` above) splits one connected component into two or more.",
          "workaround": "Use Tarjan's articulation-point/bridge algorithm or DSU when connectivity maintenance matters.",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nvector<int> adj[MAX];\nchar label[MAX] = {'A', 'B', 'C', 'D', 'E'};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v) {\n    adj[u].push_back(v);\n    if (u != v) adj[v].push_back(u);\n}\n\nbool hasEdge(int u, int v) {\n    if (!active[u] || !active[v]) return false;\n    for (int x : adj[u]) if (x == v) return true;\n    return false;\n}\n\nvoid removeEdge(int u, int v) {\n    adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());\n    adj[v].erase(remove(adj[v].begin(), adj[v].end(), u), adj[v].end());\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (int x : adj[v]) {\n        adj[x].erase(remove(adj[x].begin(), adj[x].end(), v), adj[x].end());\n    }\n    adj[v].clear();\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << label[i] << \" (deg=\" << adj[i].size() << \") -- \";\n        for (int x : adj[i]) cout << label[x] << \" \";\n        cout << \"\\n\";\n    }\n}\n\nvoid dfsHelper(int u, bool visited[], bool show) {\n    visited[u] = true;\n    if (show) cout << label[u] << \" \";\n    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited, show);\n}\n\nint countComponents() {\n    bool visited[MAX] = {false};\n    int comps = 0;\n    for (int i = 0; i < n; i++) {\n        if (active[i] && !visited[i]) { comps++; dfsHelper(i, visited, false); }\n    }\n    return comps;\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false}; queue<int> q;\n    visited[start] = true; q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << label[u] << \" \";\n        for (int v : adj[u]) if (active[v] && !visited[v]) { visited[v] = true; q.push(v); }\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(1, 4); addEdge(2, 3);\n    cout << \"Initial Graph (components=\" << countComponents() << \"):\\n\"; display();\n    cout << \"hasEdge(A, B): \" << (hasEdge(0, 1) ? \"true\" : \"false\")\n         << \" | hasEdge(B, A): \" << (hasEdge(1, 0) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0);\n    bool vis[MAX] = {false};\n    cout << \"DFS(A): \"; dfsHelper(0, vis, true); cout << \"\\n\";\n    label[4] = 'Z'; removeEdge(0, 2); removeVertex(1);\n    cout << \"\\nAfter rename(E->Z), removeEdge(A-C), removeVertex(B):\\n\";\n    cout << \"Components: \" << countComponents() << \"\\n\"; display();\n    return 0;\n}\n",
    "scratchOutput": "Initial Graph (components=1):\nA (deg=2) -- B C \nB (deg=3) -- A D E \nC (deg=2) -- A D \nD (deg=2) -- B C \nE (deg=1) -- B \nhasEdge(A, B): true | hasEdge(B, A): true\nBFS(A): A B C D E \nDFS(A): A B D C E \n\nAfter rename(E->Z), removeEdge(A-C), removeVertex(B):\nComponents: 3\nA (deg=0) -- \nC (deg=1) -- D \nD (deg=1) -- C \nZ (deg=0) -- \n",
    "codeSections": [
      {
        "title": "Symmetric Edge Insertion",
        "explanation": "`addEdge(u, v)` adds `v` to `adj[u]` and `u` to `adj[v]` (skipping the duplicate push if `u == v` is a self-loop)."
      },
      {
        "title": "Fast Symmetric Deletion",
        "explanation": "`removeVertex(v)` only visits `v`'s neighbors to erase `v` from their lists, then clears `adj[v]`."
      },
      {
        "title": "Connected Components",
        "explanation": "`countComponents()` runs DFS from every unvisited active vertex to count separate islands in the graph."
      },
      {
        "title": "BFS & DFS Traversals",
        "explanation": "Explore all reachable neighbors level by level (`bfs`) or depth-first (`dfsHelper`)."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::set<int>>",
    "stlNote": "Pairing `map` with `set<int>` prevents duplicate edges automatically, keeps neighbors sorted for deterministic BFS/DFS, and makes edge deletion one line.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <set>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(map<int, set<int>>& g, int u, int v) {\n    g[u].insert(v);\n    g[v].insert(u);\n}\n\nvoid removeVertex(map<int, set<int>>& g, int v) {\n    for (int x : g[v]) g[x].erase(v);\n    g.erase(v);\n}\n\nint main() {\n    map<int, set<int>> g;\n    addEdge(g, 10, 20); addEdge(g, 10, 30); addEdge(g, 20, 40); addEdge(g, 20, 50);\n    g[10].erase(30); g[30].erase(10);\n    removeVertex(g, 20);\n\n    for (auto& p : g) {\n        cout << p.first << \" (deg=\" << p.second.size() << \") -- \";\n        for (int x : p.second) cout << x << \" \";\n        cout << \"\\n\";\n    }\n    addEdge(g, 10, 30); addEdge(g, 30, 50);\n    set<int> vis; queue<int> q;\n    vis.insert(10); q.push(10);\n    cout << \"BFS(10): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (int x : g[u]) if (!vis.count(x)) { vis.insert(x); q.push(x); }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "10 (deg=0) -- \n30 (deg=0) -- \n40 (deg=0) -- \n50 (deg=0) -- \nBFS(10): 10 30 50 \n",
    "stlHighlights": [
      {
        "aspect": "Automatic Deduplication",
        "detail": "`set::insert` ignores duplicate edges and self-loop duplicates automatically."
      },
      {
        "aspect": "One-Line Edge Removal",
        "detail": "`g[u].erase(v)` removes an edge in `O(log deg)` without `std::remove`."
      },
      {
        "aspect": "Sorted Neighbors",
        "detail": "BFS visits neighbors in sorted ascending order natively."
      }
    ],
    "codeGuide": {
      "problem": "Implement an undirected graph with symmetric edges, vertex degrees, connected component counting, CRUD operations, BFS, and DFS.",
      "approach": [
        "Store mutual neighbor links in `vector<int> adj[20]`.",
        "Mirror every `addEdge` and `removeEdge` on both endpoints.",
        "Reuse `dfsHelper` with a `show` flag for both DFS printing and connected component counting."
      ],
      "explanation": [
        {
          "line": "if (u != v) adj[v].push_back(u);",
          "note": "Avoids storing a self-loop twice in `adj[u]`."
        },
        {
          "line": "for (int x : adj[v]) adj[x].erase(...);",
          "note": "Cleans up reverse links only in vertices actually connected to `v`."
        },
        {
          "line": "if (active[i] && !visited[i]) { comps++; ... }",
          "note": "Each fresh DFS discovers one full connected component."
        }
      ],
      "dryRun": [
        {
          "step": "Initial graph",
          "detail": "A-B, A-C, B-D, B-E, C-D form 1 connected component."
        },
        {
          "step": "Symmetry check",
          "detail": "Both `hasEdge(A, B)` and `hasEdge(B, A)` return true."
        },
        {
          "step": "After removing A-C and B",
          "detail": "A, C-D, and Z split into 3 separate connected components."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Check/Remove edge: O(deg) | Remove vertex: O(deg(v) · max deg) | Components/BFS/DFS: O(V + E)"
    },
    "stlGuide": {
      "problem": "Build an undirected graph that automatically prevents duplicate edges and keeps neighbor lists sorted.",
      "approach": [
        "Use `map<int, set<int>>` for sorted vertex keys and unique sorted neighbor sets.",
        "Mirror `insert` and `erase` across both endpoints.",
        "Delete a vertex by erasing it from each neighbor's set, then erasing the vertex key."
      ],
      "explanation": [
        {
          "line": "g[u].insert(v); g[v].insert(u);",
          "note": "Adds a symmetric edge while ignoring duplicates."
        },
        {
          "line": "for (int x : g[v]) g[x].erase(v);",
          "note": "Removes all edges incident to `v` in O(deg(v) log deg)."
        },
        {
          "line": "p.second.size()",
          "note": "Gives vertex degree in O(1) time."
        }
      ],
      "dryRun": [
        {
          "step": "Delete 10-30 & vertex 20",
          "detail": "Leaves isolated vertices 10, 30, 40, 50 (each deg=0)."
        },
        {
          "step": "Reconnect & BFS(10)",
          "detail": "Adding 10-30 and 30-50 lets BFS print `10 30 50`."
        }
      ],
      "timeComplexity": "Add/Check/Remove edge: O(log V) | Remove vertex: O(deg(v) log V) | BFS: O((V + E) log V)"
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
        "why": "One vertex slot per node and two `NeighborNode`s per non-loop undirected edge (`2E`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`addVertex` scans labels for duplicates (O(1) avg with hash map); `addEdge` checks duplicates and mirrors insertion."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "`countComponents`, BFS, and DFS examine each vertex and edge up to twice (once from each end)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans `u`'s list (or O(log deg) with `std::set` / O(1) with Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Relabeling updates `vertices[idx].label` in place once found."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` unlinks both ends; `deleteVertex` unlinks symmetric neighbors and shifts indices > `idx`."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits each reachable vertex once and traverses all incident edges."
      }
    ],
    "note": "In unweighted undirected graphs, **BFS guarantees the shortest path** (minimum number of edges). For dynamic connectivity queries without vertex deletion, **Disjoint Set Union (DSU)** (#45) answers connectivity in nearly `O(1)` (`O(α(V))`)."
  },
  "practicalUses": {
    "realWorld": [
      "Mutual social friendship graphs and recommendation clusters",
      "Utility grids (water, electricity, fiber cables) and LAN topologies",
      "Molecular chemistry graphs mapping atoms and covalent bonds",
      "Game maps, polygon meshes, and computer vision super-pixel regions"
    ],
    "programming": [
      "Finding connected components in logs, clusters, or equivalence relations",
      "Checking graph bipartiteness (2-coloring) for conflict/scheduling checks",
      "Detecting single points of failure via bridges and articulation points"
    ],
    "competitive": [
      "Minimum Spanning Tree (Kruskal's with DSU / Prim's with min-heap)",
      "Bipartite check, cycle detection with parent tracking, and bridge finding",
      "Tree algorithms (diameter, LCA, rerooting DP) — trees are undirected graphs!"
    ],
    "interviews": [
      "Number of Provinces / Connected Components in an Undirected Graph",
      "Graph Valid Tree (connected + acyclic + `E == V - 1`)",
      "Is Graph Bipartite? (BFS/DFS 2-coloring)"
    ],
    "algorithms": [
      "BFS / DFS with parent-tracked cycle detection",
      "Kruskal's & Prim's Minimum Spanning Tree (MST)",
      "Tarjan's Bridges & Articulation Points",
      "Disjoint Set Union (Union-Find)"
    ],
    "problems": [
      "LeetCode 261 — Graph Valid Tree",
      "LeetCode 323 — Number of Connected Components in an Undirected Graph",
      "LeetCode 785 — Is Graph Bipartite?",
      "LeetCode 1192 — Critical Connections in a Network",
      "LeetCode 684 — Redundant Connection"
    ]
  }
});
