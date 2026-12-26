window.DSA_REGISTER_DS({
  "id": "adjacency-matrix",
  "num": 41,
  "category": "D",
  "title": "Adjacency Matrix",
  "shortDesc": "A V × V 2D grid graph representation where cell mat[u][v] stores edge presence or weight, granting true O(1) edge lookup and update at O(V²) space cost.",
  "parentRelationship": "One of the three core **Graph Representations** (alongside **Adjacency List** #42 and **Edge List** #43) used to store any **Graph** (#36) — directed, undirected, weighted, or unweighted. Best suited for **Dense Graphs** (#47) and small `V`.",
  "tags": [
    "Graph Representation",
    "2D Matrix",
    "O(1) Edge Query",
    "O(V²) Space",
    "Dense Graphs"
  ],
  "intro": {
    "what": "An **Adjacency Matrix** represents a graph of `V` vertices as a `V × V` 2D array `mat`, where `mat[u][v]` holds `1`/`true` (unweighted) or edge weight `w` (weighted) if edge `(u, v)` exists, and `0` or an `INF` sentinel (`NO_EDGE`) otherwise.",
    "purpose": "To provide instant `O(1)` edge existence checks, weight reads, updates, and deletions via direct array indexing — plus effortless cache locality and matrix-algebra operations.",
    "whyDeveloped": "When graphs are dense (`E ≈ V^2`) or require frequent edge-existence queries (like Floyd-Warshall or matrix exponentiation), linked lists and vector scans waste time searching neighbor chains and overhead bytes on pointers.",
    "problemSolved": "Turns `hasEdge(u, v)`, `addEdge(u, v)`, `updateEdgeWeight(u, v, w)`, and `removeEdge(u, v)` into single `O(1)` memory accesses (given integer vertex indices).",
    "whereUsed": [
      "Dense networks with small-to-medium vertex counts (`V <= 1,000–5,000`)",
      "Floyd-Warshall all-pairs shortest path algorithm",
      "Counting walks of length `k` via matrix exponentiation (`A^k`)",
      "Transitive closure (Warshall's algorithm) and bitset-accelerated reachability",
      "Graph neural networks and linear-algebraic spectral graph theory"
    ],
    "whenToUse": [
      "Graph is **dense** (`E` close to `V^2`) so `O(V^2)` memory is well utilized",
      "You perform millions of `hasEdge(u, v)` / `updateEdgeWeight(u, v, w)` lookups",
      "`V` is small (`V <= 500` for Floyd-Warshall, `<= ~10^4` for a `bool` or bitset matrix)"
    ],
    "whenToAvoid": [
      "Graph is **sparse** with large `V` (e.g., `V = 10^5, E = 10^5`): a matrix demands `10^10` cells (~40 GB of `int`s!), crashing with MLE/OOM",
      "Vertices are added and deleted constantly — resizing/shifting rows & columns costs `O(V^2)`"
    ]
  },
  "internalWorking": {
    "overview": "Each vertex maps to a row and column index `0..V-1`. Our from-scratch class dynamically manages `int* labels` and a heap-allocated `int** mat` of capacity `cap × cap`, doubling capacity on overflow and compacting rows/columns on `deleteVertex`.",
    "memoryLayout": "Each row `mat[r]` is a contiguous `int[cap]` block. For undirected graphs, `mat[u][v] == mat[v][u]` (symmetric across the main diagonal). For unweighted graphs, a `bool` or `std::bitset` matrix drastically reduces RAM.",
    "organization": "A dedicated sentinel `NO_EDGE = INT_MAX / 4` marks absent edges so valid `0` or negative weights can be stored unambiguously without needing a parallel `exists[][]` boolean table.",
    "accessMechanism": "Edge operations simply index `mat[ui][vi]` in `O(1)` time (plus label lookup if passing arbitrary vertex labels rather than `0..V-1` indices). Finding all neighbors of vertex `u` MUST scan the entire row `0..V-1` in **`O(V)`** even if `u` has only 1 edge!",
    "properties": [
      "Space is **always `O(V^2)`** regardless of how few edges exist.",
      "Undirected graphs produce a **symmetric** matrix (`mat[u][v] == mat[v][u]`).",
      "Self-loops appear on the **main diagonal** (`mat[u][u] != NO_EDGE`).",
      "Matrix power `A^k[u][v]` counts the exact number of walks of length `k` from `u` to `v` (unweighted `0/1` matrix).",
      "Cannot naturally represent **parallel edges** (multiedges) without storing a list or counter per cell."
    ],
    "allocation": "Allocates `cap` row pointers plus `cap` rows of `cap` integers (`O(cap^2)`). Capacity doubles when `V == cap`, keeping amortized row-expansion proportional to total final size `O(V^2)`. Freed completely in the destructor.",
    "pointersRefs": "`int** mat` points to an array of row pointers. Notice row-major traversal (`for r: for c: mat[r][c]`) is cache-friendly, whereas column scans jump across rows.",
    "diagram": "Undirected Weighted Graph (V = 5):\n  (10,20,w=4), (10,30,w=2), (20,40,w=5), (30,40,w=1), (30,50,w=7)\n\nAdjacency Matrix ('.' = NO_EDGE sentinel):\n       10   20   30   40   50\n  10    .    4    2    .    .\n  20    4    .    .    5    .\n  30    2    .    .    1    7\n  40    .    5    1    .    .\n  50    .    .    7    .    .\n\nSymmetric across main diagonal! mat[10][30] == mat[30][10] == 2 in O(1)."
  },
  "crud": {
    "create": {
      "summary": "Allocate a `cap × cap` matrix filled with `NO_EDGE`, add vertices (growing capacity dynamically), and assign edges in `O(1)`.",
      "details": [
        "`addVertex(label)`: doubles matrix capacity (`cap -> 2*cap`) if full, stores label, and initializes new row/column to `NO_EDGE`.",
        "`addEdge(u, v, w)`: writes `mat[ui][vi] = w` (and `mat[vi][ui] = w` if undirected)."
      ]
    },
    "read": {
      "summary": "Query edge existence/weight in `O(1)` by index, or scan full rows for neighbor enumeration and BFS/DFS.",
      "details": [
        "`hasEdgeByIndex(ui, vi)`: single array access `mat[ui][vi] != NO_EDGE` in strict `O(1)`.",
        "`bfs` / `dfs`: scan all `V` columns per popped vertex, yielding **`O(V^2)`** traversal time even on sparse graphs."
      ]
    },
    "update": {
      "summary": "Overwrite vertex label or edge weight directly in place.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates `labels[idx]` without touching the matrix.",
        "`updateEdgeWeight(u, v, newWeight)`: assigns `mat[ui][vi] = newWeight` (and symmetric cell if undirected) in `O(1)`."
      ]
    },
    "deleteOp": {
      "summary": "Clear a cell to `NO_EDGE` to remove an edge, or compact rows and columns to delete a vertex.",
      "details": [
        "`removeEdge(u, v)`: sets `mat[ui][vi] = NO_EDGE` in `O(1)`.",
        "`deleteVertex(label)`: shifts rows up and columns left over `idx`, automatically purging every incident edge in `O(V^2)`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "AdjacencyMatrixGraph g(false, 2)",
        "state": "V=0, cap=2, 2×2 matrix filled with '.'"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50) [resizes 2->4->8]; addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "5×5 symmetric matrix populated"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "hasEdge(10,30), hasEdge(10,50), bfs(10), dfs(10)",
        "state": "true, false | BFS: 10 20 30 40 50 | DFS: 10 20 40 30 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "labels[2]=35; mat[0][2]=mat[2][0]=9"
      },
      {
        "step": "5. Delete",
        "operation": "deleteVertex(20)",
        "state": "Row 1 & Col 1 shifted out; edges (10,20) & (20,40) gone"
      },
      {
        "step": "6. Final",
        "operation": "bfs(10)",
        "state": "4×4 matrix [10,35,40,50] | BFS(10): 10 35 40 50"
      }
    ],
    "specialCases": {
      "summary": "Memory explosion on sparse graphs and `O(V^2)` resizing/traversal are the Adjacency Matrix's biggest trade-offs.",
      "limitations": [
        {
          "title": "O(V²) Memory Blowup on Sparse Graphs",
          "explanation": "A graph with `V = 100,000` and `E = 100,000` needs `10^10` integer cells (~40 GB RAM) even though 99.999% are empty.",
          "workaround": "Switch to an **Adjacency List** (#42) using `O(V + E)` space.",
          "complexity": "O(V²)"
        },
        {
          "title": "O(V²) BFS & DFS Traversal",
          "explanation": "To find neighbors of `u`, you must scan all `V` columns of row `u`, making BFS/DFS `O(V²)` instead of `O(V + E)`.",
          "workaround": "Use an Adjacency List for traversal-heavy algorithms on sparse graphs.",
          "complexity": "O(V²)"
        },
        {
          "title": "Cannot Store Parallel Edges Directly",
          "explanation": "Each cell `(u, v)` holds only one scalar value, overwriting any prior parallel edge.",
          "workaround": "Keep only the min/max weight (sufficient for shortest path/MST), or use an Adjacency List / Edge List for multigraphs.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <iomanip>\n#include <queue>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nint mat[MAX][MAX];\nint label[MAX] = {10, 20, 30, 40, 50};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v, int w) {\n    mat[u][v] = w;\n    mat[v][u] = w;\n}\n\nbool hasEdge(int u, int v) {\n    return active[u] && active[v] && mat[u][v] != 0;\n}\n\nvoid updateEdge(int u, int v, int w) {\n    if (hasEdge(u, v)) mat[u][v] = mat[v][u] = w;\n}\n\nvoid removeEdge(int u, int v) {\n    mat[u][v] = mat[v][u] = 0;\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (int i = 0; i < n; i++) mat[v][i] = mat[i][v] = 0;\n}\n\nvoid display() {\n    cout << \"    \";\n    for (int j = 0; j < n; j++) if (active[j]) cout << setw(4) << label[j];\n    cout << \"\\n\";\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << setw(4) << label[i];\n        for (int j = 0; j < n; j++) {\n            if (!active[j]) continue;\n            if (mat[i][j] == 0) cout << setw(4) << \".\";\n            else cout << setw(4) << mat[i][j];\n        }\n        cout << \"\\n\";\n    }\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false}; queue<int> q;\n    visited[start] = true; q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << label[u] << \" \";\n        for (int v = 0; v < n; v++)\n            if (active[v] && mat[u][v] != 0 && !visited[v]) { visited[v] = true; q.push(v); }\n    }\n    cout << \"\\n\";\n}\n\nvoid dfsHelper(int u, bool visited[]) {\n    visited[u] = true; cout << label[u] << \" \";\n    for (int v = 0; v < n; v++)\n        if (active[v] && mat[u][v] != 0 && !visited[v]) dfsHelper(v, visited);\n}\n\nint main() {\n    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);\n    addEdge(2, 3, 1); addEdge(2, 4, 7);\n    cout << \"Initial Adjacency Matrix:\\n\"; display();\n    cout << \"hasEdge(10, 30): \" << (hasEdge(0, 2) ? \"true\" : \"false\")\n         << \" | hasEdge(10, 50): \" << (hasEdge(0, 4) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0);\n    bool vis[MAX] = {false};\n    cout << \"DFS(10): \"; dfsHelper(0, vis); cout << \"\\n\";\n    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);\n    cout << \"\\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\\n\";\n    display(); bfs(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Adjacency Matrix:\n      10  20  30  40  50\n  10   .   4   2   .   .\n  20   4   .   .   5   .\n  30   2   .   .   1   7\n  40   .   5   1   .   .\n  50   .   .   7   .   .\nhasEdge(10, 30): true | hasEdge(10, 50): false\nBFS(10): 10 20 30 40 50 \nDFS(10): 10 20 40 30 50 \n\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\n      10  20  30  50\n  10   .   4   9   .\n  20   4   .   .   .\n  30   9   .   .   7\n  50   .   .   7   .\nBFS(10): 10 20 30 50 \n",
    "codeSections": [
      {
        "title": "2D Grid Storage (mat[20][20])",
        "explanation": "Cell `mat[u][v]` directly stores the edge weight between `u` and `v`, or `0` when no edge exists."
      },
      {
        "title": "O(1) Edge Operations",
        "explanation": "`addEdge`, `hasEdge`, `updateEdge`, and `removeEdge` index straight into `mat[u][v]` and `mat[v][u]` in constant time."
      },
      {
        "title": "Formatted Matrix Print",
        "explanation": "`display()` uses `setw(4)` to print a neat V×V grid with `.` for absent edges, skipping deleted vertices."
      },
      {
        "title": "Row-Scanning BFS & DFS",
        "explanation": "Finding neighbors of `u` scans row `u` from `0` to `n-1`, giving O(V²) traversal time."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<int>>",
    "stlNote": "`vector<vector<int>>(n, vector<int>(n, 0))` replaces fixed arrays with a clean runtime-sized 2D matrix with zero manual memory management.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    vector<vector<int>> mat(n, vector<int>(n, 0));\n    mat[0][1] = mat[1][0] = 4;\n    mat[0][2] = mat[2][0] = 2;\n    mat[1][3] = mat[3][1] = 5;\n    mat[2][3] = mat[3][2] = 1;\n    mat[2][4] = mat[4][2] = 7;\n\n    cout << \"hasEdge(0,2): \" << (mat[0][2] != 0) << \"\\n\";\n    mat[0][2] = mat[2][0] = 9;\n    mat[1][3] = mat[3][1] = 0;\n\n    for (int i = 0; i < n; i++) {\n        for (int j = 0; j < n; j++) cout << setw(3) << mat[i][j];\n        cout << \"\\n\";\n    }\n    vector<bool> vis(n, false); queue<int> q;\n    vis[0] = true; q.push(0);\n    cout << \"BFS(0): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (int v = 0; v < n; v++) if (mat[u][v] && !vis[v]) { vis[v] = true; q.push(v); }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "hasEdge(0,2): 1\n  0  4  9  0  0\n  4  0  0  0  0\n  9  0  0  1  7\n  0  0  1  0  0\n  0  0  7  0  0\nBFS(0): 0 1 2 3 4 \n",
    "stlHighlights": [
      {
        "aspect": "One-Line 2D Allocation",
        "detail": "`vector<vector<int>> mat(n, vector<int>(n, 0))` creates a zero-filled `n × n` grid safely."
      },
      {
        "aspect": "True O(1) Access",
        "detail": "`mat[u][v]` reads, checks, and updates edges in a single array lookup."
      },
      {
        "aspect": "Zero Memory Leaks",
        "detail": "No `new[]`/`delete[]` required when resizing or exiting."
      }
    ],
    "codeGuide": {
      "problem": "Represent a graph as a 2D adjacency matrix with formatted grid output, O(1) edge lookup, vertex deletion, BFS, and DFS.",
      "approach": [
        "Use global `int mat[20][20]` (0 = no edge, >0 = weight) with vertex labels in `label[]`.",
        "Mark deleted vertices in `active[]` and clear their row & column.",
        "Scan row `u` during BFS and DFS to discover connected vertices."
      ],
      "explanation": [
        {
          "line": "return active[u] && active[v] && mat[u][v] != 0;",
          "note": "Checks edge existence in O(1) direct array indexing."
        },
        {
          "line": "for (int i = 0; i < n; i++) mat[v][i] = mat[i][v] = 0;",
          "note": "Clears row `v` and column `v` when removing vertex `v`."
        },
        {
          "line": "if (mat[i][j] == 0) cout << setw(4) << \".\";",
          "note": "Prints a dot for empty cells so the matrix stays readable."
        },
        {
          "line": "for (int v = 0; v < n; v++) if (active[v] && mat[u][v] != 0 && !visited[v])",
          "note": "Row scan checks every possible neighbor in O(V) per vertex."
        }
      ],
      "dryRun": [
        {
          "step": "Initial grid",
          "detail": "5×5 symmetric matrix with diagonal `.` and weights 4, 2, 5, 1, 7."
        },
        {
          "step": "Edge checks",
          "detail": "`mat[0][2]` is 2 (true); `mat[0][4]` is 0 (false)."
        },
        {
          "step": "After mutations",
          "detail": "Row/col 40 disappears, 10-30 updates to 9, BFS(10) prints `10 20 30 50`."
        }
      ],
      "timeComplexity": "Add/Check/Update/Remove edge: O(1) | Remove vertex: O(V) | Display/BFS/DFS: O(V²) | Space: O(V²)"
    },
    "stlGuide": {
      "problem": "Create and traverse a dynamic V×V adjacency matrix using `std::vector<std::vector<int>>`.",
      "approach": [
        "Initialize `mat` with `n` rows of `n` zeros.",
        "Set/update/clear `mat[u][v]` and `mat[v][u]` directly.",
        "Run BFS by scanning row `u` inside a queue loop."
      ],
      "explanation": [
        {
          "line": "vector<vector<int>> mat(n, vector<int>(n, 0));",
          "note": "Allocates an `n × n` matrix filled with 0 (no edge)."
        },
        {
          "line": "mat[0][2] = mat[2][0] = 9;",
          "note": "Updates edge weight in O(1)."
        },
        {
          "line": "if (mat[u][v] && !vis[v])",
          "note": "Treats any non-zero cell as an existing edge."
        }
      ],
      "dryRun": [
        {
          "step": "Check & mutate",
          "detail": "`hasEdge(0,2)` prints 1; weight becomes 9; edge 1-3 resets to 0."
        },
        {
          "step": "BFS(0)",
          "detail": "Visits 0 -> 1, 2 -> 3, 4 and prints `0 1 2 3 4`."
        }
      ],
      "timeComplexity": "Add/Check/Update/Remove edge: O(1) | Display/BFS: O(V²) | Space: O(V²)"
    }
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(V²)",
        "avg": "O(V²)",
        "worst": "O(V²)",
        "space": "O(V²)",
        "why": "All V × V cells must be initialized to `NO_EDGE`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) edge / O(V) vtx",
        "worst": "O(V²)",
        "space": "O(V²)",
        "why": "Edge insert is `O(1)` by index; `addVertex` reallocates the full matrix when `V == cap`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V²)",
        "worst": "O(V²)",
        "space": "O(V)",
        "why": "Edge existence check is O(1); full BFS/DFS reachability scans V columns per vertex."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "`mat[u][v]` directly accesses any edge weight or status (given vertex indices)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Overwriting `mat[u][v] = newWeight` takes constant time."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(1) edge / O(V²) vtx",
        "worst": "O(V²)",
        "space": "O(1)",
        "why": "`removeEdge` sets cell to `NO_EDGE` in O(1); `deleteVertex` compacts rows & columns in O(V²)."
      },
      {
        "op": "Traversal",
        "best": "O(V²)",
        "avg": "O(V²)",
        "worst": "O(V²)",
        "space": "O(V)",
        "why": "Scanning each vertex's full row inspects all V² cells even if E is tiny."
      }
    ],
    "note": "If vertices are known ahead of time as `0..V-1` and you skip label mapping, edge insert/lookup/update/delete are all strict **`O(1)`**. Compare side-by-side with **Adjacency List** (#42) in the Comparisons section."
  },
  "practicalUses": {
    "realWorld": [
      "Airfare / road-distance lookup tables between major hubs",
      "Dense correlation matrices in finance, bioinformatics, and ML",
      "Pixel/patch affinity matrices in computer vision"
    ],
    "programming": [
      "Small state-transition tables and finite-state machine matrices",
      "Fast `O(1)` conflict checking in graph coloring & scheduling"
    ],
    "competitive": [
      "Floyd-Warshall all-pairs shortest path (`V <= 500`)",
      "Matrix exponentiation counting paths of length `k`",
      "Bitset transitive closure (`bitset<N> reach[N]`)"
    ],
    "interviews": [
      "Find the Celebrity (`O(N)` using `knows(a, b)` adjacency matrix oracle)",
      "Number of Provinces (LeetCode 547 literally gives an `isConnected` adjacency matrix!)",
      "Explaining when Matrix beats List (dense graphs + `O(1)` edge queries)"
    ],
    "algorithms": [
      "Floyd-Warshall & Warshall's Transitive Closure",
      "Matrix-Tree Theorem (counting spanning trees)",
      "Dense Prim's MST (`O(V²)` without a heap!)"
    ],
    "problems": [
      "LeetCode 547 — Number of Provinces",
      "LeetCode 277 — Find the Celebrity",
      "LeetCode 1334 — Find the City With the Smallest Number of Neighbors",
      "LeetCode 1615 — Maximal Network Rank"
    ]
  }
});
