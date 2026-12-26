window.DSA_REGISTER_DS({
  "id": "dense-graphs",
  "num": 47,
  "category": "D",
  "title": "Dense Graphs",
  "shortDesc": "Graphs where edge count E approaches V², optimizing edge lookups to O(1) and excelling with Adjacency Matrix storage.",
  "parentRelationship": "Density-based classification of **Graphs** (#36); its counterpart is **Sparse Graphs** (#46). Almost always stored using an **Adjacency Matrix** (#41).",
  "tags": [
    "Graph",
    "Dense",
    "Adjacency Matrix",
    "O(1) Edge Lookup",
    "High Density"
  ],
  "intro": {
    "what": "A Dense Graph is a graph in which the number of edges `E` is close to the maximum possible number of edges (`E = Θ(V²)`). Its density `D = E / (V(V - 1))` (directed) or `2E / (V(V - 1))` (undirected) is high (commonly `D ≥ 0.25`–`0.5` up to `1.0` for complete graphs).",
    "purpose": "To provide instantaneous `O(1)` edge existence and weight lookups, tight cache-friendly row scans, and direct compatibility with matrix-based graph algorithms.",
    "whyDeveloped": "When nearly every pair of vertices shares an edge, an adjacency list wastes extra overhead storing destination IDs and pointer metadata while losing `O(1)` random edge queries. A 2D adjacency matrix packs everything into a regular `V × V` grid that CPUs prefetch and vectorize efficiently.",
    "problemSolved": "Supports fast all-pairs shortest paths (Floyd-Warshall), dense Minimum Spanning Trees (`O(V²)` Prim's without a heap), transitive closure, and constant-time pairwise compatibility queries.",
    "whereUsed": [
      "Complete or near-complete airline/shipping distance tables between major hubs",
      "Correlation and covariance matrices in finance and machine learning",
      "All-pairs shortest path routing tables in small-to-medium networks (`V ≤ 500`)",
      "Constraint/similarity matrices in clustering and graph neural networks",
      "Tournament and round-robin sports scheduling"
    ],
    "whenToUse": [
      "Edge count `E` is a large fraction of `V²`",
      "You need frequent **`O(1)`** `hasEdge(u, v)` or `weight(u, v)` queries",
      "Running **Floyd-Warshall**, **Warshall's transitive closure**, or heapless **`O(V²)` Prim's / Dijkstra's**",
      "Vertex count `V` is small to moderate (typically `V ≤ 5,000` for `int` matrices)"
    ],
    "whenToAvoid": [
      "Large sparse graphs (`V = 10^5, E = 10^5`) — a `V × V` matrix exhausts RAM instantly (`~40 GB`)",
      "Frequent vertex insertions/deletions where resizing every row and column costs `O(V²)`",
      "Algorithms that only iterate existing edges on mostly empty graphs"
    ]
  },
  "internalWorking": {
    "overview": "Dense graphs are represented as a `V × V` **Adjacency Matrix** (`vector<vector<int>>`), where cell `mat[i][j]` holds `0` if no edge exists or a non-zero weight (`1` for unweighted) if an edge connects vertex `labels[i]` to `labels[j]`.",
    "memoryLayout": "A `labels[]` array maps internal matrix indices `0..V-1` to external vertex values. `mat` is a vector of `V` row vectors, each of length `V`, occupying `Θ(V²)` memory regardless of how many edges are present.",
    "organization": "For directed graphs, row `i` represents outgoing edges from `labels[i]` and column `j` represents incoming edges to `labels[j]`. For undirected graphs, `mat` is symmetric (`mat[i][j] == mat[j][i]`).",
    "accessMechanism": "Given internal indices `ui` and `vi`, checking or updating edge `(u, v)` is a single direct array dereference `mat[ui][vi]` in `O(1)` time. Iterating all neighbors of `u` scans row `ui` sequentially across `V` entries (excellent spatial cache locality).",
    "properties": [
      "Directed density: `D = E / (V · (V - 1))`; Undirected density: `D = 2E / (V · (V - 1))`",
      "Edge lookup and edge update take **`O(1)`** with known indices",
      "Memory footprint is always **`Θ(V²)`** (can be reduced 32x with bitsets for unweighted graphs)",
      "Undirected dense graphs store symmetric matrices (`mat[i][j] == mat[j][i]`)",
      "Ideal for **Floyd-Warshall** (`O(V³)`) and array-based **Prim's MST** (`O(V²)`)"
    ],
    "allocation": "Allocates `V` row vectors of size `V`. Adding a vertex appends 1 column to every row and 1 new row of length `V` (`O(V)` amortized per insert, `O(V²)` total for `V` vertices).",
    "pointersRefs": "Outer `vector<vector<int>>` holds pointers to each row buffer. Deleting a vertex shifts subsequent rows and columns left/up, invalidating cached index mappings.",
    "diagram": "  Dense Graph: V=5, E=14, Max Directed Edges=5*4=20\n  Density = 14 / 20 = 0.700 (70% full!)\n\n         10  20  30  40  50\n    10 |  0   1   1   0   1   (row 0: outgoing from 10)\n    20 |  1   0   0   1   1\n    30 |  1   0   0   1   0\n    40 |  0   1   1   0   1\n    50 |  1   1   0   1   0\n\n  mat[0][1] == 1  => O(1) edge check for 10 -> 20!"
  },
  "crud": {
    "create": {
      "summary": "Adding a vertex expands every row by 1 column and adds 1 new row; adding an edge sets `mat[ui][vi] = weight` in O(1) once indexed.",
      "details": [
        "`addVertex(v)` appends `v` to `labels`, appends `0` to all existing rows, and pushes a new zero-filled row of size `V`",
        "`addEdge(u, v, w)` directly writes `mat[ui][vi] = w` (and mirrors `mat[vi][ui]` if undirected)",
        "Duplicate edges overwrite the cell cleanly without growing memory"
      ]
    },
    "read": {
      "summary": "Instant matrix cell lookup for edge checks, live density reporting, and row-scanning BFS/DFS.",
      "details": [
        "`hasEdge(u, v)` reads `mat[ui][vi] != 0` in O(1) given indices (or O(V) with linear `indexOf` in the label-supporting demo)",
        "`density()` computes `E / (V*(V-1))` for directed graphs or `2E / (V*(V-1))` for undirected",
        "`bfs(start)` and `dfs(start)` scan row `u` across `0..V-1` in `O(V²)` total time"
      ]
    },
    "update": {
      "summary": "Updating a vertex label edits `labels[idx]` in place without touching the `V × V` matrix at all.",
      "details": [
        "`updateVertex(oldVal, newVal)` replaces the entry in `labels[]`; every edge stays intact automatically",
        "Updating an edge weight is simply overwriting `mat[ui][vi]`"
      ]
    },
    "deleteOp": {
      "summary": "Deleting an edge zeros a single cell; deleting a vertex removes its row and column, compacting the matrix.",
      "details": [
        "`removeEdge(u, v)` sets `mat[ui][vi] = 0` (and `mat[vi][ui] = 0` if undirected)",
        "`removeVertex(v)` erases `labels[idx]`, row `mat[idx]`, and column `idx` from every remaining row in `O(V²)`"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty DenseGraph(directed=true)",
        "state": "V=0, E=0, Density=0.000, mat=[]"
      },
      {
        "step": "2",
        "operation": "Insert 10..50 + edges where (i+j)%3 != 0 (14 edges)",
        "state": "5x5 matrix | V=5, E=14, Density=0.700"
      },
      {
        "step": "3",
        "operation": "hasEdge(10,20); hasEdge(10,30); bfs(10); dfs(10)",
        "state": "hasEdge(10,20)=true, (10,30)=true | BFS: 10->20->30->50->40 | DFS: 10->20->40->30->50"
      },
      {
        "step": "4",
        "operation": "updateVertex(30, 35)",
        "state": "labels=[10,20,35,40,50], matrix unchanged | V=5, E=14, D=0.700"
      },
      {
        "step": "5",
        "operation": "removeVertex(20)",
        "state": "4x4 matrix (row 1 & col 1 removed) | V=4, E=8, D=0.667"
      },
      {
        "step": "6",
        "operation": "Final BFS(10)",
        "state": "BFS: 10->35->50->40 | V=4, E=8"
      }
    ],
    "specialCases": {
      "summary": "Adjacency matrices dominate when `E ≈ V²` and `V` fits in memory, but degrade quickly on large or dynamic-vertex workloads.",
      "limitations": [
        {
          "title": "Quadratic Memory Wall (O(V²))",
          "explanation": "At `V = 50,000`, a `V × V` matrix of 4-byte `int`s requires 10 GB of RAM even before storing any extra metadata.",
          "workaround": "For unweighted graphs, pack rows into `std::bitset` / `uint64_t` words (32x–64x smaller + SIMD/bitset BFS). For large sparse graphs, switch to an Adjacency List.",
          "complexity": "O(V² / 64) with bitsets"
        },
        {
          "title": "O(V²) Vertex Deletion",
          "explanation": "Removing a vertex physically shifts all subsequent rows and columns, which is expensive inside tight loops.",
          "workaround": "Use a `deleted[]` boolean flag (tombstone) for O(1) lazy vertex deletion if matrix dimensions are capped.",
          "complexity": "O(1) lazy delete"
        },
        {
          "title": "Label Lookup Overhead in Demo Class",
          "explanation": "Mapping arbitrary vertex labels via linear scan `indexOf()` makes `hasEdge(u, v)` take O(V) instead of O(1).",
          "workaround": "Add an `unordered_map<int, int>` from label to index (or use direct `0..V-1` integer vertex IDs) for true O(1) edge access.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iomanip>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass DenseGraph {\nprivate:\n    std::vector<int> labels;\n    std::vector<std::vector<int>> mat;\n    bool directed;\n\n    int indexOf(int v) const {\n        for (std::size_t i = 0; i < labels.size(); ++i) {\n            if (labels[i] == v) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\npublic:\n    explicit DenseGraph(bool isDirected = true) : directed(isDirected) {}\n\n    std::size_t vertexCount() const { return labels.size(); }\n\n    std::size_t edgeCount() const {\n        std::size_t count = 0;\n        for (std::size_t i = 0; i < mat.size(); ++i) {\n            for (std::size_t j = 0; j < mat[i].size(); ++j) {\n                if (mat[i][j] != 0) ++count;\n            }\n        }\n        return directed ? count : count / 2;\n    }\n\n    double density() const {\n        std::size_t v = labels.size();\n        if (v < 2) return 0.0;\n        double e = static_cast<double>(edgeCount());\n        double maxE = static_cast<double>(v) * static_cast<double>(v - 1);\n        return directed ? (e / maxE) : ((2.0 * e) / maxE);\n    }\n\n    // CREATE: add vertex (expands matrix by 1 row and 1 column)\n    bool addVertex(int v) {\n        if (indexOf(v) != -1) return false;\n        labels.push_back(v);\n        for (std::size_t i = 0; i < mat.size(); ++i) {\n            mat[i].push_back(0);\n        }\n        mat.push_back(std::vector<int>(labels.size(), 0));\n        return true;\n    }\n\n    // CREATE: add edge in O(1) once indices are known\n    bool addEdge(int u, int v, int weight = 1) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1 || weight == 0) return false;\n        mat[ui][vi] = weight;\n        if (!directed && ui != vi) {\n            mat[vi][ui] = weight;\n        }\n        return true;\n    }\n\n    // READ: O(1) edge check with indices\n    bool hasVertex(int v) const { return indexOf(v) != -1; }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return mat[ui][vi] != 0;\n    }\n\n    // READ: BFS traversal\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        int si = indexOf(start);\n        if (si == -1) return order;\n        std::vector<bool> visited(labels.size(), false);\n        std::queue<int> q;\n        visited[si] = true;\n        q.push(si);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(labels[u]);\n            for (std::size_t v = 0; v < labels.size(); ++v) {\n                if (mat[u][v] != 0 && !visited[v]) {\n                    visited[v] = true;\n                    q.push(static_cast<int>(v));\n                }\n            }\n        }\n        return order;\n    }\n\n    // READ: Iterative DFS traversal\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        int si = indexOf(start);\n        if (si == -1) return order;\n        std::vector<bool> visited(labels.size(), false);\n        std::stack<int> st;\n        st.push(si);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (visited[u]) continue;\n            visited[u] = true;\n            order.push_back(labels[u]);\n            for (int v = static_cast<int>(labels.size()) - 1; v >= 0; --v) {\n                if (mat[u][v] != 0 && !visited[v]) {\n                    st.push(v);\n                }\n            }\n        }\n        return order;\n    }\n\n    // UPDATE: rename vertex label in place (matrix untouched)\n    bool updateVertex(int oldVal, int newVal) {\n        int idx = indexOf(oldVal);\n        if (idx == -1 || indexOf(newVal) != -1) return false;\n        labels[idx] = newVal;\n        return true;\n    }\n\n    // DELETE: remove edge\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1 || mat[ui][vi] == 0) return false;\n        mat[ui][vi] = 0;\n        if (!directed && ui != vi) {\n            mat[vi][ui] = 0;\n        }\n        return true;\n    }\n\n    // DELETE: remove vertex (deletes corresponding row and column)\n    bool removeVertex(int v) {\n        int idx = indexOf(v);\n        if (idx == -1) return false;\n        labels.erase(labels.begin() + idx);\n        mat.erase(mat.begin() + idx);\n        for (std::size_t i = 0; i < mat.size(); ++i) {\n            mat[i].erase(mat[i].begin() + idx);\n        }\n        return true;\n    }\n\n    void display() const {\n        if (labels.empty()) {\n            std::cout << \"  (empty dense graph)\\n\";\n            return;\n        }\n        std::cout << \"      \";\n        for (std::size_t j = 0; j < labels.size(); ++j) {\n            std::cout << std::setw(4) << labels[j];\n        }\n        std::cout << \"\\n\";\n        for (std::size_t i = 0; i < labels.size(); ++i) {\n            std::cout << std::setw(4) << labels[i] << \" |\";\n            for (std::size_t j = 0; j < mat[i].size(); ++j) {\n                std::cout << std::setw(4) << mat[i][j];\n            }\n            std::cout << \"\\n\";\n        }\n        std::cout << std::fixed << std::setprecision(3)\n                  << \"  V=\" << vertexCount() << \", E=\" << edgeCount()\n                  << \", Density=\" << density() << \"\\n\";\n    }\n};\n\nvoid printVec(const char* label, const std::vector<int>& v) {\n    std::cout << \"  \" << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" -> \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    DenseGraph g(true);\n    std::cout << \"=== Dense Graph (Adjacency Matrix) CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): V=\" << g.vertexCount() << \", E=\" << g.edgeCount()\n              << \", Density=\" << g.density() << \"\\n\";\n\n    // Step 2: Insert 5 vertices and 14 directed edges (high density: 14/20 = 0.700)\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    for (int i = 0; i < 5; ++i) {\n        for (int j = 0; j < 5; ++j) {\n            if (i != j && (i + j) % 3 != 0) {\n                g.addEdge(vals[i], vals[j]);\n            }\n        }\n    }\n\n    std::cout << \"\\nStep 2 (After Inserts):\\n\";\n    g.display();\n\n    // Step 3: Read / O(1) edge checks / Traversals\n    std::cout << \"\\nStep 3 (Read & Traversals):\\n\";\n    std::cout << \"  hasEdge(10, 20): \" << (g.hasEdge(10, 20) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  hasEdge(10, 30): \" << (g.hasEdge(10, 30) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    // Step 4: Update vertex 30 -> 35\n    g.updateVertex(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    g.display();\n\n    // Step 5: Delete vertex 20\n    g.removeVertex(20);\n    std::cout << \"\\nStep 5 (After Delete 20):\\n\";\n    g.display();\n\n    // Step 6: Final BFS\n    std::cout << \"\\nStep 6 (Final):\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    return 0;\n}\n",
    "scratchOutput": "=== Dense Graph (Adjacency Matrix) CRUD Demo ===\nStep 1 (Empty): V=0, E=0, Density=0\n\nStep 2 (After Inserts):\n        10  20  30  40  50\n  10 |   0   1   1   0   1\n  20 |   1   0   0   1   1\n  30 |   1   0   0   1   0\n  40 |   0   1   1   0   1\n  50 |   1   1   0   1   0\n  V=5, E=14, Density=0.700\n\nStep 3 (Read & Traversals):\n  hasEdge(10, 20): true\n  hasEdge(10, 30): true\n  BFS(10): 10 -> 20 -> 30 -> 50 -> 40\n  DFS(10): 10 -> 20 -> 40 -> 30 -> 50\n\nStep 4 (After Update 30 -> 35):\n        10  20  35  40  50\n  10 |   0   1   1   0   1\n  20 |   1   0   0   1   1\n  35 |   1   0   0   1   0\n  40 |   0   1   1   0   1\n  50 |   1   1   0   1   0\n  V=5, E=14, Density=0.700\n\nStep 5 (After Delete 20):\n        10  35  40  50\n  10 |   0   1   0   1\n  35 |   1   0   1   0\n  40 |   0   1   0   1\n  50 |   1   0   1   0\n  V=4, E=8, Density=0.667\n\nStep 6 (Final):\n  BFS(10): 10 -> 35 -> 50 -> 40",
    "codeSections": [
      {
        "title": "labels + mat (V×V grid)",
        "explanation": "Separates external vertex labels from internal matrix indices `0..V-1`, allowing arbitrary integers like 10..50 and O(1)-matrix-touch vertex renaming."
      },
      {
        "title": "density()",
        "explanation": "Calculates `E / (V*(V-1))` for directed or `2E / (V*(V-1))` for undirected graphs, confirming high density (0.700 in the demo)."
      },
      {
        "title": "addEdge / hasEdge / removeEdge",
        "explanation": "Directly reads or mutates `mat[ui][vi]` (and mirrors `mat[vi][ui]` when undirected) in constant time once indices are resolved."
      },
      {
        "title": "bfs(start) & dfs(start)",
        "explanation": "Scans row `u` sequentially across all columns `0..V-1` — cache-friendly and naturally deterministic in label order."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in graph container. Dense graphs are normally stored as a flat `std::vector<int>(V * V)` (for maximum cache locality), `std::vector<std::vector<int>>`, or `std::vector<std::bitset<MAXV>>` for unweighted bit-packed graphs.",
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
        "why": "Starts empty; pre-allocating a `V × V` matrix upfront takes `O(V²)` time and space."
      },
      {
        "op": "Insertion",
        "best": "O(1) edge",
        "avg": "O(V) vertex / O(1) edge*",
        "worst": "O(V)",
        "space": "O(V) per vertex",
        "why": "Adding a vertex grows every row by 1 and appends a new row. (*Edge insert is O(1) with known indices; O(V) with linear label lookup.)"
      },
      {
        "op": "Searching",
        "best": "O(1)*",
        "avg": "O(1)*",
        "worst": "O(V) label lookup",
        "space": "O(1)",
        "why": "`mat[ui][vi]` is O(1) direct indexing; resolving arbitrary labels linearly adds O(V) unless indexed directly or via hash map."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Matrix cell access by index `mat[i][j]` is a single pointer arithmetic + dereference."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1) weight",
        "worst": "O(V) label lookup",
        "space": "O(1)",
        "why": "Updating edge weight mutates one cell; renaming a vertex updates only `labels[idx]`."
      },
      {
        "op": "Deletion",
        "best": "O(1) edge*",
        "avg": "O(V²) vertex",
        "worst": "O(V²)",
        "space": "O(1)",
        "why": "Zeroing an edge is O(1) indexed; erasing a vertex shifts all remaining rows and columns."
      },
      {
        "op": "Traversal",
        "best": "O(V²)",
        "avg": "O(V²)",
        "worst": "O(V²)",
        "space": "O(V)",
        "why": "BFS/DFS must scan the entire length-`V` row for every visited vertex regardless of edge count."
      }
    ],
    "note": "In dense graphs where `E = Θ(V²)`, `O(V²)` traversal and heapless `O(V²)` Dijkstra/Prim are actually **asymptotically optimal** and often beat heap-based `O(E log V) = O(V² log V)` implementations!"
  },
  "practicalUses": {
    "realWorld": [
      "All-pairs distance matrices between airports, warehouses, or city hubs",
      "Financial asset correlation and portfolio covariance graphs",
      "Round-robin tournament and pairwise matchup matrices",
      "Social/recommendation similarity matrices over small cohorts"
    ],
    "programming": [
      "Transitive closure of finite-state transitions or access control matrices",
      "Bit-parallel reachability and graph coloring solvers",
      "Small fixed-size game boards and complete-graph TSP dynamic programming"
    ],
    "competitive": [
      "Floyd-Warshall all-pairs shortest path (`V ≤ 400–500`)",
      "Bitmask TSP DP (`V ≤ 20`, stored in `dist[20][20]`)",
      "Heapless `O(V²)` Dijkstra or Prim's MST on complete Euclidean graphs"
    ],
    "interviews": [
      "Explaining when `O(V²)` Prim's/Dijkstra beats `O((V + E) log V)`",
      "Find the Celebrity / Graph reachability queries with O(1) edge checks",
      "Space-time trade-offs comparing Adjacency Matrix vs Adjacency List"
    ],
    "algorithms": [
      "Floyd-Warshall All-Pairs Shortest Path",
      "Warshall's Transitive Closure",
      "Prim's MST (`O(V²)` array version)",
      "Bitmask Held-Karp TSP DP"
    ],
    "problems": [
      "LeetCode 277 — Find the Celebrity",
      "LeetCode 1334 — Find the City With the Smallest Number of Neighbors at a Threshold Distance",
      "LeetCode 1584 — Min Cost to Connect All Points",
      "LeetCode 847 — Shortest Path Visiting All Nodes",
      "LeetCode 943 — Find the Shortest Superstring"
    ]
  }
});
