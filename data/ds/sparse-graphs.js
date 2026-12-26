window.DSA_REGISTER_DS({
  "id": "sparse-graphs",
  "num": 46,
  "category": "D",
  "title": "Sparse Graphs",
  "shortDesc": "Graphs where edge count E is far smaller than V² (typically E = O(V) or O(V log V)), optimized via Adjacency List storage.",
  "parentRelationship": "Density-based classification of **Graphs** (#36); its counterpart is **Dense Graphs** (#47). Almost always implemented using an **Adjacency List** (#42).",
  "tags": [
    "Graph",
    "Sparse",
    "Adjacency List",
    "O(V + E)",
    "Low Density"
  ],
  "intro": {
    "what": "A Sparse Graph is a graph whose number of edges `E` is much smaller than the maximum possible edges (`V(V - 1)` for directed, `V(V - 1)/2` for undirected). Formally, graph density `D = E / (V(V - 1))` is very close to `0`, typically with `E = O(V)` or `E = O(V log V)`.",
    "purpose": "To exploit low edge density so memory usage and traversal time scale with `V + E` instead of wasting quadratic `V²` space and time on missing edges.",
    "whyDeveloped": "Real-world networks — road maps, web links, social graphs, file systems — have millions of vertices where each vertex connects to only a tiny constant or logarithmic number of neighbors. An adjacency matrix for 1,000,000 vertices would require ~1 TB of RAM, while an adjacency list needs only tens of megabytes.",
    "problemSolved": "Enables scalable storage and fast BFS, DFS, Dijkstra, and MST algorithms on massive real-world graphs with millions of nodes.",
    "whereUsed": [
      "GPS navigation and continental road networks (average intersection degree ~3–4)",
      "Social media follow/friend graphs",
      "Internet routing topologies (BGP autonomous systems)",
      "Dependency graphs in compilers and package managers",
      "Planar graphs and trees (always sparse: `E ≤ 3V - 6`)"
    ],
    "whenToUse": [
      "Graph density `D` is small (roughly `< 0.1` or `E = O(V)`)",
      "Number of vertices `V` is large (e.g., `10^4` to `10^7`)",
      "Workloads focus on neighbor iteration, BFS/DFS, Dijkstra, or topological sort"
    ],
    "whenToAvoid": [
      "Graph is nearly complete (`E ≈ V²`), where adjacency matrix avoids pointer overhead and gives O(1) edge lookup",
      "Algorithm relies heavily on repeated O(1) `hasEdge(u, v)` checks or matrix multiplication (Floyd-Warshall)",
      "Very small graphs where a tiny fixed matrix fits inside a single cache line"
    ]
  },
  "internalWorking": {
    "overview": "Sparse graphs are represented using an **Adjacency List**: each vertex stores only the edges that actually exist. Zero space is wasted on absent edges, and the class exposes a live `density()` calculation (`E / (V*(V-1))` for directed graphs, `2E / (V*(V-1))` for undirected) to verify whether the graph remains sparse.",
    "memoryLayout": "An `unordered_map<int, vector<int>>` (or `vector<vector<int>>` for `0..V-1` IDs) maps each vertex to a dynamically resized contiguous array of its neighbors. Total memory is strictly `O(V + E)`.",
    "organization": "Each vertex's neighbor vector holds outgoing destinations (or symmetric pairs if undirected). There is no global 2D grid — missing edges simply do not exist in memory.",
    "accessMechanism": "Visiting every neighbor of `u` scans only `adj[u]` sequentially (cache-friendly contiguous array of length `deg(u)`). Checking whether a specific edge `(u, v)` exists requires scanning `adj[u]`.",
    "properties": [
      "Directed density: `D = E / (V · (V - 1))`; Undirected density: `D = 2E / (V · (V - 1))`",
      "Memory footprint is **`O(V + E)`**, dramatically smaller than `O(V²)` for large `V`",
      "Trees (`E = V - 1`) and planar graphs (`E ≤ 3V - 6`) are always sparse",
      "BFS and DFS finish in **`O(V + E)`** without scanning absent edges",
      "Average degree `2E / V` (undirected) or `E / V` (directed) stays small even as `V` grows"
    ],
    "allocation": "One hash map bucket entry per vertex plus dynamic heap allocations for each vertex's neighbor `std::vector`. Total overhead scales linearly with `V + E`.",
    "pointersRefs": "Hash map entries hold references/pointers to neighbor vectors; appending to a neighbor vector may reallocate its internal buffer when capacity doubles.",
    "diagram": "  Sparse Graph: V=5, E=4, Max Directed Edges=5*4=20\n  Density = 4 / 20 = 0.200 (only 20% full; as V grows -> ~0%)\n\n  Adjacency List (stores only 4 edges, ignores 16 missing):\n    10 -> [20, 30]\n    20 -> []\n    30 -> [40]\n    40 -> [50]\n    50 -> []\n\n  Matrix would allocate 5x5 = 25 cells (84% zeros)!"
  },
  "crud": {
    "create": {
      "summary": "Add vertices in O(1) avg and append existing edges directly into `adj[u]` without allocating matrix rows/columns.",
      "details": [
        "`addVertex(v)` creates an empty neighbor vector for `v`",
        "`addEdge(u, v)` checks for duplicate entry in `adj[u]` and appends `v` (and `u` to `adj[v]` if undirected)",
        "Memory grows by only one integer per directed edge"
      ]
    },
    "read": {
      "summary": "Check edge/vertex existence, compute live graph density, and run BFS/DFS in O(V + E).",
      "details": [
        "`hasVertex(v)` is O(1) avg via hash map lookup",
        "`hasEdge(u, v)` linearly scans `adj[u]` in O(deg(u)) — fast when average degree is tiny",
        "`bfs(start)` and `dfs(start)` traverse reachable vertices in `O(V + E)` (sorting neighbors inside the demo for deterministic output)"
      ]
    },
    "update": {
      "summary": "Renaming a vertex rewrites its key and scans all neighbor lists to update incoming edges.",
      "details": [
        "`updateVertex(oldVal, newVal)` transfers the outgoing vector to `newVal` and replaces `oldVal` inside every adjacency vector",
        "Edge updates (e.g., weight changes on weighted sparse graphs) update the matching element in `adj[u]`"
      ]
    },
    "deleteOp": {
      "summary": "Removing an edge erases it from `adj[u]`; removing a vertex deletes its entry and scrubs all incoming references.",
      "details": [
        "`removeEdge(u, v)` uses `std::find` + `erase` on `adj[u]` in O(deg(u))",
        "`removeVertex(v)` deletes key `v` and runs erase-remove on every remaining vertex's neighbor vector in O(V + E)",
        "Deleting edges further lowers `density()`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty SparseGraph(directed=true)",
        "state": "V=0, E=0, Density=0.000"
      },
      {
        "step": "2",
        "operation": "Insert 10..50 + edges (10,20),(10,30),(30,40),(40,50)",
        "state": "10:[20,30], 20:[], 30:[40], 40:[50], 50:[] | V=5, E=4, D=0.200"
      },
      {
        "step": "3",
        "operation": "hasEdge(10,30); bfs(10); dfs(10)",
        "state": "hasEdge=true | BFS: 10->20->30->40->50 | DFS: 10->20->30->40->50"
      },
      {
        "step": "4",
        "operation": "updateVertex(30, 35)",
        "state": "10:[20,35], 20:[], 35:[40], 40:[50], 50:[] | V=5, E=4, D=0.200"
      },
      {
        "step": "5",
        "operation": "removeVertex(20)",
        "state": "10:[35], 35:[40], 40:[50], 50:[] | V=4, E=3, D=0.250"
      },
      {
        "step": "6",
        "operation": "Final BFS(10)",
        "state": "BFS: 10->35->40->50 | V=4, E=3"
      }
    ],
    "specialCases": {
      "summary": "Sparse representations optimize for memory and neighbor iteration, trading off raw edge-lookup speed.",
      "limitations": [
        {
          "title": "Slower Edge Existence Check than Matrix",
          "explanation": "`hasEdge(u, v)` scans `adj[u]` in O(deg(u)) instead of O(1) array indexing.",
          "workaround": "For static graphs, sort each neighbor vector and use binary search (`O(log deg(u))`); for dynamic lookup-heavy graphs, store neighbors in an `unordered_set` (higher memory overhead).",
          "complexity": "O(log deg(u)) sorted / O(1) avg hash set"
        },
        {
          "title": "Density Can Drift During Heavy Edge Inserts",
          "explanation": "If a graph initially assumed sparse gains close to `V²` edges, per-vector duplicate checks degrade and overhead exceeds a matrix.",
          "workaround": "Monitor `density()` periodically and migrate to an adjacency matrix when density crosses ~0.25–0.5 (depending on memory budget and workload).",
          "complexity": "O(V²)"
        },
        {
          "title": "Sorting Neighbors Adds O(deg log deg)",
          "explanation": "In our demo, BFS/DFS sort neighbor copies for deterministic output.",
          "workaround": "In production/competitive programming where order doesn't matter, iterate `adj[u]` directly without copying or sorting for pure `O(V + E)` speed.",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <iomanip>\nusing namespace std;\n\nconst int MAXN = 10;\nvector<int> adj[MAXN];\n\nbool hasEdge(int u, int v) {\n    for (int i = 0; i < (int)adj[u].size(); i++) {\n        if (adj[u][i] == v) return true;\n    }\n    return false;\n}\n\nvoid addEdge(int u, int v) {\n    if (u == v || hasEdge(u, v)) return;\n    adj[u].push_back(v);\n    adj[v].push_back(u);\n}\n\nvoid removeEdge(int u, int v) {\n    for (int i = 0; i < (int)adj[u].size(); i++) {\n        if (adj[u][i] == v) {\n            adj[u].erase(adj[u].begin() + i);\n            break;\n        }\n    }\n    for (int i = 0; i < (int)adj[v].size(); i++) {\n        if (adj[v][i] == u) {\n            adj[v].erase(adj[v].begin() + i);\n            break;\n        }\n    }\n}\n\nint countEdges(int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += (int)adj[i].size();\n    return total / 2;\n}\n\ndouble density(int n) {\n    if (n < 2) return 0.0;\n    return (2.0 * countEdges(n)) / (n * (n - 1));\n}\n\nvoid bfs(int start) {\n    bool visited[MAXN] = {false};\n    queue<int> q;\n    visited[start] = true;\n    q.push(start);\n\n    cout << \"BFS from \" << start << \": \";\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        cout << u << \" \";\n        for (int i = 0; i < (int)adj[u].size(); i++) {\n            int v = adj[u][i];\n            if (!visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    cout << endl;\n}\n\nvoid printGraph(int n) {\n    for (int u = 0; u < n; u++) {\n        cout << \"  \" << u << \" -> \";\n        for (int i = 0; i < (int)adj[u].size(); i++) cout << adj[u][i] << \" \";\n        cout << endl;\n    }\n}\n\nint main() {\n    int n = 6;\n    addEdge(0, 1);\n    addEdge(0, 2);\n    addEdge(1, 3);\n    addEdge(2, 4);\n    addEdge(4, 5);\n\n    cout << \"Sparse Graph Adjacency List:\" << endl;\n    printGraph(n);\n    cout << fixed << setprecision(3);\n    cout << \"Edges: \" << countEdges(n) << \", Density: \" << density(n) << endl;\n\n    bfs(0);\n\n    removeEdge(2, 4);\n    cout << \"After removing edge (2, 4), Edges: \" << countEdges(n)\n         << \", Density: \" << density(n) << endl;\n    return 0;\n}",
    "scratchOutput": "Sparse Graph Adjacency List:\n  0 -> 1 2 \n  1 -> 0 3 \n  2 -> 0 4 \n  3 -> 1 \n  4 -> 2 5 \n  5 -> 4 \nEdges: 5, Density: 0.333\nBFS from 0: 0 1 2 3 4 5 \nAfter removing edge (2, 4), Edges: 4, Density: 0.267",
    "codeSections": [
      {
        "title": "adj[MAXN] & addEdge/removeEdge",
        "explanation": "Stores only existing neighbors per vertex, keeping memory proportional to `V + E`."
      },
      {
        "title": "countEdges & density",
        "explanation": "Computes undirected graph density `2E / (V*(V-1))`, confirming the graph is sparse."
      },
      {
        "title": "bfs(start)",
        "explanation": "Traverses only actual neighbors of each vertex without scanning empty pairs."
      },
      {
        "title": "printGraph(n)",
        "explanation": "Prints each vertex followed by its list of connected neighbors."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL provides no single graph class. Sparse graphs are canonically built using `std::vector<std::vector<int>>` (for dense `0..V-1` vertex IDs) or `std::unordered_map<int, std::vector<int>>` (for arbitrary vertex IDs).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Represent an undirected sparse graph (few edges compared to V^2) without wasting memory, measure its density, and run BFS.",
      "approach": [
        "Maintain a vector of neighbors `adj[u]` for every vertex `u`.",
        "For undirected edges, push `v` into `adj[u]` and `u` into `adj[v]` (skip duplicates and self-loops).",
        "Calculate density as `2E / (V*(V-1))` where `E` is half the sum of all adjacency list lengths.",
        "Use a queue and `visited[]` array for BFS, looping only over existing neighbors."
      ],
      "explanation": [
        {
          "line": "vector<int> adj[MAXN];",
          "note": "Adjacency list uses O(V + E) memory instead of O(V^2)."
        },
        {
          "line": "return total / 2;",
          "note": "Each undirected edge appears twice across the adjacency lists."
        },
        {
          "line": "return (2.0 * countEdges(n)) / (n * (n - 1));",
          "note": "Undirected density compares `E` to the max possible `V*(V-1)/2` edges."
        },
        {
          "line": "for (int i = 0; i < (int)adj[u].size(); i++)",
          "note": "BFS skips non-edges completely, running fast on sparse graphs."
        }
      ],
      "dryRun": [
        {
          "step": "Add 5 edges on 6 nodes",
          "detail": "Max edges = 6*5/2 = 15. With 5 edges, density = 10/30 = 0.333."
        },
        {
          "step": "BFS from 0",
          "detail": "Queue visits 0 -> neighbors 1, 2 -> then 3 (from 1), 4 (from 2) -> then 5 (from 4)."
        },
        {
          "step": "Remove (2, 4)",
          "detail": "Erases 4 from `adj[2]` and 2 from `adj[4]`. Edges drop to 4, density = 8/30 = 0.267."
        }
      ],
      "timeComplexity": "Space: O(V + E). Add/remove/check edge: O(deg(u)). BFS: O(V + E)."
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Constructs an empty adjacency map; creating `V` vertices upfront takes `O(V)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) vertex / O(deg(u)) edge",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Appending an edge checks for duplicates in `adj[u]`; without duplicate checks it is amortized O(1)."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Finds `u` in O(1) avg and linearly scans `adj[u]` for `v`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Retrieving the neighbor list reference for vertex `u` is O(1) average hash map lookup."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(deg(old))",
        "why": "Renaming a vertex must update every incoming edge reference across all neighbor vectors."
      },
      {
        "op": "Deletion",
        "best": "O(deg(u))",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "Edge removal scans `adj[u]`; vertex removal scans all vectors to remove incoming edges."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits each vertex and edge once (note: demo sorts neighbor copies for deterministic output)."
      }
    ],
    "note": "Because `E = O(V)` in sparse graphs, `O(V + E)` simplifies to nearly linear `O(V)` — orders of magnitude faster and leaner than `O(V²)` matrix methods."
  },
  "practicalUses": {
    "realWorld": [
      "Road and public transit routing graphs (Google Maps, OpenStreetMap)",
      "Social networks and recommendation graphs",
      "Web link crawlers and PageRank computation",
      "Electrical power grids and fiber-optic networks"
    ],
    "programming": [
      "Call graphs, module dependency trees, and garbage collector reference graphs",
      "Game navigation meshes and sparse tile/waypoint maps",
      "Compressed Sparse Row (CSR) formats in scientific computing"
    ],
    "competitive": [
      "Almost all competitive programming graphs (`N ≤ 10^5, M ≤ 2·10^5`) are sparse",
      "Dijkstra with min-heap runs in `O((V + E) log V)`",
      "Kruskal's MST and Tarjan's SCC/bridges/articulation points"
    ],
    "interviews": [
      "Justifying Adjacency List vs Adjacency Matrix based on `E` vs `V²`",
      "Graph cloning, bipartiteness check, connected components",
      "Shortest path problems using BFS or Dijkstra on sparse grids/graphs"
    ],
    "algorithms": [
      "BFS / DFS",
      "Dijkstra's Algorithm (Binary Heap)",
      "Kruskal's & Prim's (Heap) MST",
      "Tarjan's & Kosaraju's Strongly Connected Components"
    ],
    "problems": [
      "LeetCode 133 — Clone Graph",
      "LeetCode 743 — Network Delay Time",
      "LeetCode 785 — Is Graph Bipartite?",
      "LeetCode 1192 — Critical Connections in a Network",
      "LeetCode 1631 — Path With Minimum Effort"
    ]
  }
});
