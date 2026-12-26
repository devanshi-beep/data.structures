window.DSA_REGISTER_DS({
  "id": "adjacency-list",
  "num": 42,
  "category": "D",
  "title": "Adjacency List",
  "shortDesc": "The default space-efficient O(V + E) graph representation mapping each vertex to a list of its actual neighbors — ideal for sparse graphs and BFS/DFS/Dijkstra.",
  "parentRelationship": "One of the three core **Graph Representations** (alongside **Adjacency Matrix** #41 and **Edge List** #43) used to store any **Graph** (#36). Strongly preferred for **Sparse Graphs** (#46) and nearly all real-world and competitive programming graphs.",
  "tags": [
    "Graph Representation",
    "O(V + E) Space",
    "Sparse Default",
    "Neighbor Iteration",
    "BFS / DFS / Dijkstra"
  ],
  "intro": {
    "what": "An **Adjacency List** stores an array, vector, or hash map indexed by vertex `u`, where entry `u` holds a dynamic list (linked list or `std::vector`) containing **only the actual neighbors** of `u` (and edge weights if weighted).",
    "purpose": "To store graphs in memory strictly proportional to existing vertices and edges (`O(V + E)`), while iterating over a vertex's neighbors in optimal `O(deg(u))` time.",
    "whyDeveloped": "Real-world graphs (road maps, social networks, the web) are overwhelmingly sparse — each node connects to only a handful of other nodes out of millions. Storing `V^2` empty matrix slots is impossible at scale.",
    "problemSolved": "Eliminates wasted empty slots, handles millions of vertices and edges effortlessly, supports parallel edges natively, and makes BFS, DFS, Topological Sort, and Dijkstra optimal.",
    "whereUsed": [
      "Default representation for almost every competitive programming graph problem (`vector<vector<int>>`)",
      "Large-scale social networks, road maps, and web graphs (billions of vertices, low average degree)",
      "BFS, DFS, Dijkstra, Prim, Kahn's Topological Sort, and Tarjan's SCC",
      "Dependency resolution and call graphs in compilers"
    ],
    "whenToUse": [
      "Graph is **sparse** (`E << V^2`) — the vast majority of practical graphs",
      "Algorithms frequently iterate over `for (auto v : adj[u])`",
      "Dynamic vertex additions and deletions happen frequently",
      "Parallel edges (multiedges) need to be represented naturally"
    ],
    "whenToAvoid": [
      "Graph is **very dense** (`E ≈ V^2`) and you need constant `O(1)` `hasEdge(u, v)` lookups — use an **Adjacency Matrix** (#41)",
      "Algorithm exclusively sorts/iterates all global edges (e.g., Kruskal's MST, Bellman-Ford) — an **Edge List** (#43) is simpler and faster"
    ]
  },
  "internalWorking": {
    "overview": "Each vertex owns a bucket `{label, head}` pointing to a chain of `AdjNode{toLabel, weight, next}` records. In STL practice, `std::vector` replaces the linked list for dramatically better CPU cache locality, and `std::unordered_map` maps arbitrary vertex labels in `O(1)` average time.",
    "memoryLayout": "From scratch: `V` contiguous bucket structs + `E` (directed) or `2E` (undirected) heap-allocated `AdjNode` nodes scattered across the heap. With `std::vector<std::vector<int>>`: each vertex's neighbors sit contiguously in memory, turning neighbor loops into blazing-fast sequential reads.",
    "organization": "Notice the design contrast vs #36: here each `AdjNode` stores **`toLabel` directly** rather than `toIdx`. That means `deleteVertex` does **not** need to shift integer indices in every list, while `updateVertex` rewrites matching `toLabel` values.",
    "accessMechanism": "Adding a new edge prepends to `head` in `O(1)` (once vertex lookup and duplicate check finish). Finding all neighbors walks only `deg(u)` nodes. Checking `hasEdge(u, v)` scans `u`'s chain in `O(deg(u))`.",
    "properties": [
      "Space complexity is optimal: **`O(V + E)`** (specifically `O(V + 2E)` for undirected graphs).",
      "Iterating over all edges across all vertices takes exact **`O(V + E)`** time.",
      "Supports **multigraphs** (parallel edges) and **self-loops** cleanly.",
      "Using `std::vector` buckets instead of linked lists gives ~5–10× faster real-world traversal due to cache locality.",
      "Using `std::set` or `std::unordered_set` per vertex upgrades `hasEdge(u, v)` from `O(deg(u))` to `O(log deg)` or `O(1)` avg."
    ],
    "allocation": "Grows incrementally with each added vertex and edge — zero pre-allocated `V^2` waste.",
    "pointersRefs": "Raw `AdjNode* next` pointers form singly linked lists per bucket; destructor calls `freeChain` on every bucket. Because edges hold `toLabel` (not `Bucket*`), `std::vector<Bucket>` reallocation never invalidates edges!",
    "diagram": "Undirected Weighted Graph (V = 5, E = 5):\n  (10,20,4), (10,30,2), (20,40,5), (30,40,1), (30,50,7)\n\nBucket Table          Linked Edge Chains (only real edges stored!)\n  [10] --------> 30(2) -> 20(4) -> null\n  [20] --------> 40(5) -> 10(4) -> null\n  [30] --------> 50(7) -> 40(1) -> 10(2) -> null\n  [40] --------> 30(1) -> 20(5) -> null\n  [50] --------> 30(7) -> null\n\nOnly 10 AdjNodes allocated instead of 25 matrix cells (and for V=10^5, E=10^5:\n200K nodes vs 10 BILLION matrix cells!)"
  },
  "crud": {
    "create": {
      "summary": "Create a bucket for each vertex and prepend `AdjNode` records for each edge.",
      "details": [
        "`addVertex(label)`: appends `{label, nullptr}` to `buckets`.",
        "`addEdge(u, v, w)`: prepends `AdjNode{v, w, head}` to `u` (and `{u, w, head}` to `v` if undirected)."
      ]
    },
    "read": {
      "summary": "Inspect vertex buckets, check edge membership by scanning `u`'s chain, and traverse optimally in `O(V + E)`.",
      "details": [
        "`hasEdge(u, v)`: walks only `u`'s neighbor list (`O(deg(u))`).",
        "`bfs` / `dfs`: inspect only real incident edges."
      ]
    },
    "update": {
      "summary": "Rename a vertex across buckets & edge labels, or update an edge's weight.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates `buckets[idx].label` and replaces `oldLabel` inside any `AdjNode` referencing it.",
        "`updateEdgeWeight(u, v, newWeight)`: mutates the weight node in `u`'s list (and `v`'s mirror list if undirected)."
      ]
    },
    "deleteOp": {
      "summary": "Unlink a single edge or delete a vertex bucket and purge all references to its label.",
      "details": [
        "`removeEdge(u, v)`: unlinks and deletes the `AdjNode` from `u` (and `v` if undirected).",
        "`deleteVertex(label)`: frees the vertex's chain, unlinks `label` from every other bucket, and erases the bucket."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "AdjacencyListGraph g(false)",
        "state": "buckets = []"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "5 buckets, 10 AdjNodes total"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "bfs(10), dfs(10)",
        "state": "BFS: 10 20 30 40 50 | DFS: 10 20 40 30 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "[10]->20(4),35(9) | [35]->10(9),40(1),50(7)"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10, 20); deleteVertex(20)",
        "state": "Bucket [20] freed; refs to 20 removed from [10] & [40]"
      },
      {
        "step": "6. Final",
        "operation": "dfs(10)",
        "state": "4 buckets [10,35,40,50], 6 AdjNodes | DFS(10): 10 35 40 50"
      }
    ],
    "specialCases": {
      "summary": "Adjacency Lists excel at sparse traversal, with minor trade-offs on edge-existence queries and linked-list pointer locality.",
      "limitations": [
        {
          "title": "O(deg(u)) Edge Existence Lookup",
          "explanation": "For a 'hub' vertex connected to nearly all other vertices (like a celebrity account), `hasEdge(u, v)` scans up to `O(V)` entries.",
          "workaround": "Use `std::unordered_set` / `std::set` per bucket, or switch to an Adjacency Matrix for dense graphs.",
          "complexity": "O(1) avg / O(log deg)"
        },
        {
          "title": "Linked List Cache Misses",
          "explanation": "Heap-allocated `AdjNode` objects scatter across RAM, causing pointer-chasing cache misses during tight BFS/Dijkstra loops.",
          "workaround": "Use `std::vector<std::vector<pair<int, int>>>` (or a Compressed Sparse Row / forward-star array) in performance-critical C++.",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nvector<pair<int, int>> adj[MAX];\nint label[MAX] = {10, 20, 30, 40, 50};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v, int w) {\n    adj[u].push_back({v, w});\n    adj[v].push_back({u, w});\n}\n\nbool hasEdge(int u, int v) {\n    if (!active[u] || !active[v]) return false;\n    for (auto e : adj[u]) if (e.first == v) return true;\n    return false;\n}\n\nvoid updateEdge(int u, int v, int w) {\n    for (auto& e : adj[u]) if (e.first == v) e.second = w;\n    for (auto& e : adj[v]) if (e.first == u) e.second = w;\n}\n\nvoid removeEdge(int u, int v) {\n    for (int i = 0; i < (int)adj[u].size(); i++)\n        if (adj[u][i].first == v) { adj[u].erase(adj[u].begin() + i); break; }\n    for (int i = 0; i < (int)adj[v].size(); i++)\n        if (adj[v][i].first == u) { adj[v].erase(adj[v].begin() + i); break; }\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (auto e : adj[v]) removeEdge(e.first, v);\n    adj[v].clear();\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << \"[\" << label[i] << \"] -> \";\n        for (auto e : adj[i]) cout << label[e.first] << \"(\" << e.second << \") -> \";\n        cout << \"null\\n\";\n    }\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false}; queue<int> q;\n    visited[start] = true; q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << label[u] << \" \";\n        for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) { visited[e.first] = true; q.push(e.first); }\n    }\n    cout << \"\\n\";\n}\n\nvoid dfsHelper(int u, bool visited[]) {\n    visited[u] = true; cout << label[u] << \" \";\n    for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) dfsHelper(e.first, visited);\n}\n\nint main() {\n    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);\n    addEdge(2, 3, 1); addEdge(2, 4, 7);\n    cout << \"Initial Adjacency List:\\n\"; display();\n    cout << \"hasEdge(10, 30): \" << (hasEdge(0, 2) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0);\n    bool vis[MAX] = {false};\n    cout << \"DFS(10): \"; dfsHelper(0, vis); cout << \"\\n\";\n    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);\n    cout << \"\\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\\n\";\n    display(); bfs(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Adjacency List:\n[10] -> 20(4) -> 30(2) -> null\n[20] -> 10(4) -> 40(5) -> null\n[30] -> 10(2) -> 40(1) -> 50(7) -> null\n[40] -> 20(5) -> 30(1) -> null\n[50] -> 30(7) -> null\nhasEdge(10, 30): true\nBFS(10): 10 20 30 40 50 \nDFS(10): 10 20 40 30 50 \n\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\n[10] -> 20(4) -> 30(9) -> null\n[20] -> 10(4) -> null\n[30] -> 10(9) -> 50(7) -> null\n[50] -> 30(7) -> null\nBFS(10): 10 20 30 50 \n",
    "codeSections": [
      {
        "title": "Bucket Array of Neighbor Lists",
        "explanation": "`vector<pair<int, int>> adj[20]` gives each vertex a dynamic list storing only its actual `{neighbor, weight}` edges — O(V + E) space."
      },
      {
        "title": "Edge Lookup, Update & Delete",
        "explanation": "Scans only `adj[u]` (length = degree of `u`) instead of all V vertices, ideal for sparse graphs."
      },
      {
        "title": "Vertex Deletion",
        "explanation": "`removeVertex(v)` marks `active[v] = false`, calls `removeEdge` for each neighbor of `v`, and clears `adj[v]`."
      },
      {
        "title": "O(V + E) BFS & DFS",
        "explanation": "Traversals only visit existing neighbors, making them much faster than an adjacency matrix on sparse networks."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<std::pair<int, int>>>",
    "stlNote": "This is the #1 competitive programming and production C++ adjacency list: contiguous cache-friendly memory with zero raw pointers.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvoid addEdge(vector<vector<pair<int, int>>>& adj, int u, int v, int w) {\n    adj[u].push_back({v, w});\n    adj[v].push_back({u, w});\n}\n\nvoid removeEdge(vector<vector<pair<int, int>>>& adj, int u, int v) {\n    for (int i = 0; i < (int)adj[u].size(); i++)\n        if (adj[u][i].first == v) { adj[u].erase(adj[u].begin() + i); break; }\n    for (int i = 0; i < (int)adj[v].size(); i++)\n        if (adj[v][i].first == u) { adj[v].erase(adj[v].begin() + i); break; }\n}\n\nint main() {\n    int n = 5;\n    vector<vector<pair<int, int>>> adj(n);\n    addEdge(adj, 0, 1, 4); addEdge(adj, 0, 2, 2);\n    addEdge(adj, 1, 3, 5); addEdge(adj, 2, 3, 1); addEdge(adj, 2, 4, 7);\n    removeEdge(adj, 1, 3);\n\n    for (int i = 0; i < n; i++) {\n        cout << \"[\" << i << \"] -> \";\n        for (auto e : adj[i]) cout << e.first << \"(\" << e.second << \") \";\n        cout << \"\\n\";\n    }\n    vector<bool> vis(n, false); queue<int> q;\n    vis[0] = true; q.push(0);\n    cout << \"BFS(0): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (auto e : adj[u]) if (!vis[e.first]) { vis[e.first] = true; q.push(e.first); }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "[0] -> 1(4) 2(2) \n[1] -> 0(4) \n[2] -> 0(2) 3(1) 4(7) \n[3] -> 2(1) \n[4] -> 2(7) \nBFS(0): 0 1 2 3 4 \n",
    "stlHighlights": [
      {
        "aspect": "Contiguous Cache Speed",
        "detail": "`vector` stores neighbors back-to-back in memory, far faster than linked-list nodes."
      },
      {
        "aspect": "Exact Runtime Size",
        "detail": "`adj(n)` adapts to any graph size without a hardcoded `MAX`."
      },
      {
        "aspect": "Minimal Boilerplate",
        "detail": "Builds a full weighted graph with BFS in ~35 lines."
      }
    ],
    "codeGuide": {
      "problem": "Implement the classic space-efficient Adjacency List representation for a weighted undirected graph.",
      "approach": [
        "Store `{neighbor, weight}` pairs in `vector<pair<int, int>> adj[20]`.",
        "Keep vertex labels in `label[]` and soft-delete flags in `active[]`.",
        "Iterate only over `adj[u]` for printing, edge checks, BFS, and DFS."
      ],
      "explanation": [
        {
          "line": "vector<pair<int, int>> adj[MAX];",
          "note": "Each bucket holds only actual edges connected to that vertex."
        },
        {
          "line": "for (auto& e : adj[u]) if (e.first == v) e.second = w;",
          "note": "Updates edge weight in place inside `u`'s bucket."
        },
        {
          "line": "adj[u].erase(adj[u].begin() + i); break;",
          "note": "Deletes matching neighbor entry from the vector."
        },
        {
          "line": "cout << \"[\" << label[i] << \"] -> \";",
          "note": "Prints textbook adjacency-list notation ending with `null`."
        }
      ],
      "dryRun": [
        {
          "step": "Initial lists",
          "detail": "[10]->20(4)->30(2), [20]->10(4)->40(5), [30]->10(2)->40(1)->50(7), etc."
        },
        {
          "step": "BFS(10) & DFS(10)",
          "detail": "BFS visits 10 20 30 40 50; DFS follows 10 20 40 30 50."
        },
        {
          "step": "After mutations",
          "detail": "Vertex 40 and edge 20-40 vanish; 10-30 updates to 9."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Check/Update/Remove edge: O(deg) | Display/BFS/DFS: O(V + E) | Space: O(V + E)"
    },
    "stlGuide": {
      "problem": "Build the standard C++ adjacency list with runtime sizing and BFS traversal.",
      "approach": [
        "Allocate `vector<vector<pair<int, int>>> adj(n)`.",
        "Push `{neighbor, weight}` pairs symmetrically and erase by linear scan when removing.",
        "Traverse with a `queue<int>` and `vector<bool> vis(n, false)`."
      ],
      "explanation": [
        {
          "line": "vector<vector<pair<int, int>>> adj(n);",
          "note": "Standard textbook/contest adjacency list for `0..n-1` vertices."
        },
        {
          "line": "adj[u].push_back({v, w});",
          "note": "Appends edge in amortized O(1) time."
        },
        {
          "line": "for (auto e : adj[u])",
          "note": "Visits only real neighbors of `u` during BFS."
        }
      ],
      "dryRun": [
        {
          "step": "Build & delete 1-3",
          "detail": "Removes edge between 1 and 3 from both buckets."
        },
        {
          "step": "BFS(0)",
          "detail": "Visits 0 -> 1, 2 -> 3, 4 and prints `0 1 2 3 4`."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Remove edge: O(deg) | Display/BFS: O(V + E) | Space: O(V + E)"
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
        "why": "Stores only existing vertices and edges — optimal for sparse graphs."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) STL / O(V) raw",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Bucket prepend is O(1); raw label lookup scans buckets while `unordered_map` is O(1) average."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits only actual neighbors of reachable vertices."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans `u`'s neighbor list (vs O(1) in Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`updateEdgeWeight` scans `deg(u)`; label-based `updateVertex` sweeps lists to rename `toLabel`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` unlinks node(s); `deleteVertex` removes all incoming references across buckets."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "Optimal graph traversal complexity — never wastes time scanning non-edges."
      }
    ],
    "note": "In real systems and contests, **Adjacency List** (`vector<vector<...>>` or `unordered_map<K, vector<...>>`) is the **default choice 90%+ of the time**. Only reach for Adjacency Matrix or Edge List when the algorithm specifically benefits from them."
  },
  "practicalUses": {
    "realWorld": [
      "Social network friend/follower graphs",
      "Road maps, transit systems, and flight graphs",
      "Web crawler link graphs and DNS/network topologies"
    ],
    "programming": [
      "Compiler dependency graphs, module loaders, and garbage collectors",
      "General-purpose graph libraries (Boost Graph, NetworkX uses dict-of-dicts/lists)"
    ],
    "competitive": [
      "Standard representation for BFS, DFS, Dijkstra, Prim, Kahn's Algo, Tarjan's SCC, LCA, Tree DP"
    ],
    "interviews": [
      "Almost every interview graph problem either gives an edge list you convert to an Adjacency List, or passes a ready-made Adjacency List"
    ],
    "algorithms": [
      "BFS & DFS (`O(V + E)`)",
      "Dijkstra's Shortest Path (`O((V + E) log V)`)",
      "Prim's MST, Kahn's Topo Sort, Kosaraju/Tarjan SCC"
    ],
    "problems": [
      "LeetCode 133 — Clone Graph",
      "LeetCode 207 — Course Schedule (convert edges -> adj list)",
      "LeetCode 743 — Network Delay Time",
      "LeetCode 797 — All Paths From Source to Target",
      "LeetCode 1319 — Number of Operations to Make Network Connected"
    ]
  }
});
