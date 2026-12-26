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
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <iomanip>\nusing namespace std;\n\nconst int MAXN = 10;\nint mat[MAXN][MAXN];\n\nvoid addEdge(int u, int v) {\n    if (u == v) return;\n    mat[u][v] = 1;\n    mat[v][u] = 1;\n}\n\nvoid removeEdge(int u, int v) {\n    mat[u][v] = 0;\n    mat[v][u] = 0;\n}\n\nbool hasEdge(int u, int v) {\n    return mat[u][v] == 1;\n}\n\nint countEdges(int n) {\n    int e = 0;\n    for (int i = 0; i < n; i++) {\n        for (int j = i + 1; j < n; j++) {\n            if (mat[i][j] == 1) e++;\n        }\n    }\n    return e;\n}\n\ndouble density(int n) {\n    if (n < 2) return 0.0;\n    return (2.0 * countEdges(n)) / (n * (n - 1));\n}\n\nvoid printMatrix(int n) {\n    for (int i = 0; i < n; i++) {\n        cout << \"  \";\n        for (int j = 0; j < n; j++) {\n            cout << mat[i][j] << \" \";\n        }\n        cout << endl;\n    }\n}\n\nvoid bfs(int start, int n) {\n    bool visited[MAXN] = {false};\n    queue<int> q;\n    visited[start] = true;\n    q.push(start);\n\n    cout << \"BFS from \" << start << \": \";\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        cout << u << \" \";\n        for (int v = 0; v < n; v++) {\n            if (mat[u][v] == 1 && !visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    cout << endl;\n}\n\nint main() {\n    int n = 5;\n    addEdge(0, 1);\n    addEdge(0, 2);\n    addEdge(0, 3);\n    addEdge(1, 2);\n    addEdge(1, 4);\n    addEdge(2, 3);\n    addEdge(3, 4);\n\n    cout << \"Dense Graph Adjacency Matrix:\" << endl;\n    printMatrix(n);\n    cout << fixed << setprecision(3);\n    cout << \"Edges: \" << countEdges(n) << \", Density: \" << density(n) << endl;\n    cout << \"hasEdge(1, 3): \" << (hasEdge(1, 3) ? \"true\" : \"false\") << endl;\n    cout << \"hasEdge(2, 3): \" << (hasEdge(2, 3) ? \"true\" : \"false\") << endl;\n\n    bfs(0, n);\n\n    removeEdge(0, 3);\n    cout << \"After removing (0, 3), Edges: \" << countEdges(n)\n         << \", Density: \" << density(n) << endl;\n    return 0;\n}",
    "scratchOutput": "Dense Graph Adjacency Matrix:\n  0 1 1 1 0 \n  1 0 1 0 1 \n  1 1 0 1 0 \n  1 0 1 0 1 \n  0 1 0 1 0 \nEdges: 7, Density: 0.700\nhasEdge(1, 3): false\nhasEdge(2, 3): true\nBFS from 0: 0 1 2 3 4 \nAfter removing (0, 3), Edges: 6, Density: 0.600",
    "codeSections": [
      {
        "title": "mat[MAXN][MAXN]",
        "explanation": "Stores a `1` at `mat[u][v]` if an edge exists and `0` otherwise, giving O(1) edge lookup."
      },
      {
        "title": "addEdge / removeEdge / hasEdge",
        "explanation": "Updates or reads both `mat[u][v]` and `mat[v][u]` in constant time for undirected graphs."
      },
      {
        "title": "countEdges & density",
        "explanation": "Scans the upper triangle `j > i` to count undirected edges and computes `2E / (V*(V-1))`."
      },
      {
        "title": "bfs(start, n)",
        "explanation": "Scans each row `0..n-1` sequentially, which is cache-friendly on dense graphs."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "C++17 STL has no built-in graph container. Dense graphs are normally stored as a flat `std::vector<int>(V * V)` (for maximum cache locality), `std::vector<std::vector<int>>`, or `std::vector<std::bitset<MAXV>>` for unweighted bit-packed graphs.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Represent a dense undirected graph (many edges relative to V^2) with fast O(1) edge checks, compute its density, and perform BFS.",
      "approach": [
        "Use a 2D array `mat[MAXN][MAXN]` initialized to 0.",
        "Set both `mat[u][v]` and `mat[v][u]` to 1 when adding an undirected edge (and 0 when removing).",
        "Count edges by scanning `j = i + 1` to `n - 1`, then compute `2E / (V*(V-1))`.",
        "Run BFS by scanning all columns `0..n-1` of the popped vertex's row."
      ],
      "explanation": [
        {
          "line": "int mat[MAXN][MAXN];",
          "note": "Global array starts zero-initialized; uses O(V^2) space."
        },
        {
          "line": "mat[u][v] = 1; mat[v][u] = 1;",
          "note": "Symmetry keeps an undirected adjacency matrix consistent."
        },
        {
          "line": "for (int j = i + 1; j < n; j++)",
          "note": "Only checks upper triangle so each undirected edge is counted once."
        },
        {
          "line": "if (mat[u][v] == 1 && !visited[v])",
          "note": "Row scan checks every possible neighbor in ascending vertex order."
        }
      ],
      "dryRun": [
        {
          "step": "Add 7 edges on 5 nodes",
          "detail": "Max edges = 5*4/2 = 10. With 7 edges, density = 14/20 = 0.700."
        },
        {
          "step": "Edge lookups",
          "detail": "`mat[1][3]` is 0 (false); `mat[2][3]` is 1 (true) in O(1)."
        },
        {
          "step": "BFS from 0",
          "detail": "Row 0 has 1, 2, 3 -> queue visits 0, 1, 2, 3 -> row 1 discovers 4."
        },
        {
          "step": "Remove (0, 3)",
          "detail": "Sets `mat[0][3] = mat[3][0] = 0`. Edges become 6, density = 0.600."
        }
      ],
      "timeComplexity": "Space: O(V^2). Add/remove/hasEdge: O(1). Count edges & BFS: O(V^2)."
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
