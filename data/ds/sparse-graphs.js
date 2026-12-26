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
    "scratchCode": "#include <algorithm>\n#include <iomanip>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <unordered_map>\n#include <unordered_set>\n#include <vector>\n\nclass SparseGraph {\nprivate:\n    std::unordered_map<int, std::vector<int>> adj;\n    bool directed;\n\npublic:\n    explicit SparseGraph(bool isDirected = true) : directed(isDirected) {}\n\n    std::size_t vertexCount() const { return adj.size(); }\n\n    std::size_t edgeCount() const {\n        std::size_t total = 0;\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            total += it->second.size();\n        }\n        return directed ? total : total / 2;\n    }\n\n    // Density = E / (V * (V - 1)) for directed, or 2E / (V * (V - 1)) for undirected\n    double density() const {\n        std::size_t v = adj.size();\n        if (v < 2) return 0.0;\n        double e = static_cast<double>(edgeCount());\n        double maxE = static_cast<double>(v) * static_cast<double>(v - 1);\n        return directed ? (e / maxE) : ((2.0 * e) / maxE);\n    }\n\n    // CREATE: add vertex\n    bool addVertex(int v) {\n        if (adj.find(v) != adj.end()) return false;\n        adj[v] = std::vector<int>();\n        return true;\n    }\n\n    // CREATE: add edge\n    bool addEdge(int u, int v) {\n        if (adj.find(u) == adj.end() || adj.find(v) == adj.end()) return false;\n        std::vector<int>& nu = adj[u];\n        if (std::find(nu.begin(), nu.end(), v) != nu.end()) return false;\n        nu.push_back(v);\n        if (!directed && u != v) {\n            adj[v].push_back(u);\n        }\n        return true;\n    }\n\n    // READ: query vertex / edge\n    bool hasVertex(int v) const { return adj.find(v) != adj.end(); }\n\n    bool hasEdge(int u, int v) const {\n        std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();\n    }\n\n    // READ: BFS traversal\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (adj.find(start) == adj.end()) return order;\n        std::unordered_set<int> visited;\n        std::queue<int> q;\n        visited.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int curr = q.front();\n            q.pop();\n            order.push_back(curr);\n            std::vector<int> nbrs = adj.find(curr)->second;\n            std::sort(nbrs.begin(), nbrs.end());\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (visited.insert(nbrs[i]).second) {\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    // READ: Iterative DFS traversal\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (adj.find(start) == adj.end()) return order;\n        std::unordered_set<int> visited;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int curr = st.top();\n            st.pop();\n            if (!visited.insert(curr).second) continue;\n            order.push_back(curr);\n            std::vector<int> nbrs = adj.find(curr)->second;\n            std::sort(nbrs.rbegin(), nbrs.rend()); // push reverse for sorted visit order\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (visited.find(nbrs[i]) == visited.end()) {\n                    st.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    // UPDATE: rename vertex oldVal -> newVal\n    bool updateVertex(int oldVal, int newVal) {\n        if (adj.find(oldVal) == adj.end() || adj.find(newVal) != adj.end()) return false;\n        std::vector<int> outgoing = adj[oldVal];\n        adj.erase(oldVal);\n        adj[newVal] = outgoing;\n        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            std::vector<int>& nbrs = it->second;\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (nbrs[i] == oldVal) nbrs[i] = newVal;\n            }\n        }\n        return true;\n    }\n\n    // DELETE: remove edge\n    bool removeEdge(int u, int v) {\n        std::unordered_map<int, std::vector<int>>::iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        std::vector<int>& nu = it->second;\n        std::vector<int>::iterator pos = std::find(nu.begin(), nu.end(), v);\n        if (pos == nu.end()) return false;\n        nu.erase(pos);\n        if (!directed && u != v) {\n            std::vector<int>& nv = adj[v];\n            nv.erase(std::remove(nv.begin(), nv.end(), u), nv.end());\n        }\n        return true;\n    }\n\n    // DELETE: remove vertex and all incident edges\n    bool removeVertex(int v) {\n        if (adj.find(v) == adj.end()) return false;\n        adj.erase(v);\n        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            std::vector<int>& nbrs = it->second;\n            nbrs.erase(std::remove(nbrs.begin(), nbrs.end(), v), nbrs.end());\n        }\n        return true;\n    }\n\n    void display() const {\n        if (adj.empty()) {\n            std::cout << \"  (empty sparse graph)\\n\";\n            return;\n        }\n        std::vector<int> keys;\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            keys.push_back(it->first);\n        }\n        std::sort(keys.begin(), keys.end());\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            int u = keys[i];\n            std::vector<int> nbrs = adj.find(u)->second;\n            std::sort(nbrs.begin(), nbrs.end());\n            std::cout << \"  \" << u << \" -> [\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j];\n            }\n            std::cout << \"]\\n\";\n        }\n        std::cout << std::fixed << std::setprecision(3)\n                  << \"  V=\" << vertexCount() << \", E=\" << edgeCount()\n                  << \", Density=\" << density() << \"\\n\";\n    }\n};\n\nvoid printVec(const char* label, const std::vector<int>& v) {\n    std::cout << \"  \" << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" -> \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    SparseGraph g(true);\n    std::cout << \"=== Sparse Graph (Adjacency List) CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): V=\" << g.vertexCount() << \", E=\" << g.edgeCount()\n              << \", Density=\" << g.density() << \"\\n\";\n\n    // Step 2: Insert vertices 10..50 and only 4 edges (sparse: E << V*(V-1))\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20);\n    g.addEdge(10, 30);\n    g.addEdge(30, 40);\n    g.addEdge(40, 50);\n\n    std::cout << \"\\nStep 2 (After Inserts):\\n\";\n    g.display();\n\n    // Step 3: Read / Search / Traversals\n    std::cout << \"\\nStep 3 (Read & Traversals):\\n\";\n    std::cout << \"  hasEdge(10, 30): \" << (g.hasEdge(10, 30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  hasEdge(20, 50): \" << (g.hasEdge(20, 50) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    // Step 4: Update vertex 30 -> 35\n    g.updateVertex(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    g.display();\n\n    // Step 5: Delete vertex 20\n    g.removeVertex(20);\n    std::cout << \"\\nStep 5 (After Delete 20):\\n\";\n    g.display();\n\n    // Step 6: Final traversals\n    std::cout << \"\\nStep 6 (Final):\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    return 0;\n}\n",
    "scratchOutput": "=== Sparse Graph (Adjacency List) CRUD Demo ===\nStep 1 (Empty): V=0, E=0, Density=0\n\nStep 2 (After Inserts):\n  10 -> [20, 30]\n  20 -> []\n  30 -> [40]\n  40 -> [50]\n  50 -> []\n  V=5, E=4, Density=0.200\n\nStep 3 (Read & Traversals):\n  hasEdge(10, 30): true\n  hasEdge(20, 50): false\n  BFS(10): 10 -> 20 -> 30 -> 40 -> 50\n  DFS(10): 10 -> 20 -> 30 -> 40 -> 50\n\nStep 4 (After Update 30 -> 35):\n  10 -> [20, 35]\n  20 -> []\n  35 -> [40]\n  40 -> [50]\n  50 -> []\n  V=5, E=4, Density=0.200\n\nStep 5 (After Delete 20):\n  10 -> [35]\n  35 -> [40]\n  40 -> [50]\n  50 -> []\n  V=4, E=3, Density=0.250\n\nStep 6 (Final):\n  BFS(10): 10 -> 35 -> 40 -> 50",
    "codeSections": [
      {
        "title": "density()",
        "explanation": "Computes `E / (V*(V-1))` for directed graphs and `2E / (V*(V-1))` for undirected graphs, guarding `V < 2` to avoid division by zero."
      },
      {
        "title": "addVertex & addEdge",
        "explanation": "Maintains unique vertices and prevents duplicate edges inside each adjacency vector. Handles both directed and undirected modes."
      },
      {
        "title": "bfs(start) & dfs(start)",
        "explanation": "Iterative BFS (queue) and DFS (stack) over only existing outgoing edges, avoiding quadratic scans of absent pairs."
      },
      {
        "title": "updateVertex & removeVertex",
        "explanation": "Updates or removes vertex labels cleanly across all adjacency lists so no dangling neighbor IDs remain."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL provides no single graph class. Sparse graphs are canonically built using `std::vector<std::vector<int>>` (for dense `0..V-1` vertex IDs) or `std::unordered_map<int, std::vector<int>>` (for arbitrary vertex IDs).",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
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
