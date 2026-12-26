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
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass AdjacencyMatrixGraph {\n    static const int NO_EDGE;\n    bool directed;\n    int cap;\n    int V;\n    int* labels;\n    int** mat;\n\n    int indexOf(int label) const {\n        for (int i = 0; i < V; ++i) {\n            if (labels[i] == label) return i;\n        }\n        return -1;\n    }\n\n    void allocateStorage(int newCap) {\n        int* newLabels = new int[newCap];\n        int** newMat = new int*[newCap];\n        for (int i = 0; i < newCap; ++i) {\n            newMat[i] = new int[newCap];\n            for (int j = 0; j < newCap; ++j) newMat[i][j] = NO_EDGE;\n        }\n        for (int i = 0; i < V; ++i) {\n            newLabels[i] = labels[i];\n            for (int j = 0; j < V; ++j) newMat[i][j] = mat[i][j];\n        }\n        freeStorage();\n        labels = newLabels;\n        mat = newMat;\n        cap = newCap;\n    }\n\n    void freeStorage() {\n        if (mat != nullptr) {\n            for (int i = 0; i < cap; ++i) delete[] mat[i];\n            delete[] mat;\n            mat = nullptr;\n        }\n        delete[] labels;\n        labels = nullptr;\n    }\n\n    std::vector<int> sortedNeighborIndices(int u) const {\n        std::vector<int> nbrs;\n        for (int v = 0; v < V; ++v) {\n            if (mat[u][v] != NO_EDGE) nbrs.push_back(v);\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return labels[a] < labels[b];\n        });\n        return nbrs;\n    }\n\npublic:\n    explicit AdjacencyMatrixGraph(bool isDirected = false, int initialCap = 4)\n        : directed(isDirected), cap(initialCap < 1 ? 1 : initialCap), V(0), labels(nullptr), mat(nullptr) {\n        labels = new int[cap];\n        mat = new int*[cap];\n        for (int i = 0; i < cap; ++i) {\n            mat[i] = new int[cap];\n            for (int j = 0; j < cap; ++j) mat[i][j] = NO_EDGE;\n        }\n    }\n\n    ~AdjacencyMatrixGraph() {\n        freeStorage();\n    }\n\n    AdjacencyMatrixGraph(const AdjacencyMatrixGraph&) = delete;\n    AdjacencyMatrixGraph& operator=(const AdjacencyMatrixGraph&) = delete;\n\n    // --- Vertex CRUD (dynamically resizes V x V matrix) ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        if (V == cap) allocateStorage(cap * 2);\n        labels[V] = label;\n        for (int i = 0; i <= V; ++i) {\n            mat[V][i] = NO_EDGE;\n            mat[i][V] = NO_EDGE;\n        }\n        ++V;\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        labels[idx] = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n\n        // Shift rows up and columns left to remove row/col idx cleanly\n        for (int i = idx; i < V - 1; ++i) labels[i] = labels[i + 1];\n        for (int r = idx; r < V - 1; ++r) {\n            for (int c = 0; c < V; ++c) mat[r][c] = mat[r + 1][c];\n        }\n        for (int c = idx; c < V - 1; ++c) {\n            for (int r = 0; r < V - 1; ++r) mat[r][c] = mat[r][c + 1];\n        }\n        --V;\n        for (int i = 0; i <= V; ++i) {\n            mat[V][i] = NO_EDGE;\n            mat[i][V] = NO_EDGE;\n        }\n        return true;\n    }\n\n    // --- O(1) Matrix Edge CRUD (after locating indices) ---\n    bool addEdge(int u, int v, int weight = 1) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1 || mat[ui][vi] != NO_EDGE) return false;\n        mat[ui][vi] = weight;\n        if (!directed) mat[vi][ui] = weight;\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return mat[ui][vi] != NO_EDGE;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newWeight) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1 || mat[ui][vi] == NO_EDGE) return false;\n        mat[ui][vi] = newWeight;\n        if (!directed) mat[vi][ui] = newWeight;\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1 || mat[ui][vi] == NO_EDGE) return false;\n        mat[ui][vi] = NO_EDGE;\n        if (!directed) mat[vi][ui] = NO_EDGE;\n        return true;\n    }\n\n    // Direct O(1) indexed query when caller already knows internal indices\n    bool hasEdgeByIndex(int ui, int vi) const {\n        if (ui < 0 || ui >= V || vi < 0 || vi >= V) return false;\n        return mat[ui][vi] != NO_EDGE;\n    }\n\n    // --- Traversals (O(V^2) on Adjacency Matrix) ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(V, false);\n        std::queue<int> q;\n        vis[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(labels[u]);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!vis[nbrs[i]]) {\n                    vis[nbrs[i]] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(V, false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (vis[u]) continue;\n            vis[u] = true;\n            order.push_back(labels[u]);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::cout << \"    \";\n        for (int c = 0; c < V; ++c) {\n            std::cout.width(4);\n            std::cout << labels[c];\n        }\n        std::cout << \"\\n\";\n        for (int r = 0; r < V; ++r) {\n            std::cout.width(4);\n            std::cout << labels[r];\n            for (int c = 0; c < V; ++c) {\n                std::cout.width(4);\n                if (mat[r][c] == NO_EDGE) std::cout << \".\";\n                else std::cout << mat[r][c];\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nconst int AdjacencyMatrixGraph::NO_EDGE = std::numeric_limits<int>::max() / 4;\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    AdjacencyMatrixGraph g(false, 2); // starts small to demonstrate dynamic resize\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial adjacency matrix:\\n\";\n    g.display();\n    std::cout << \"hasEdge(10, 30): \" << (g.hasEdge(10, 30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"hasEdge(10, 50): \" << (g.hasEdge(10, 50) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    std::cout << \"\\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\\n\";\n    g.display();\n\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter deleteVertex(20) (row/col 20 removed):\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    return 0;\n}\n",
    "scratchOutput": "Initial adjacency matrix:\n      10  20  30  40  50\n  10   .   4   2   .   .\n  20   4   .   .   5   .\n  30   2   .   .   1   7\n  40   .   5   1   .   .\n  50   .   .   7   .   .\nhasEdge(10, 30): true\nhasEdge(10, 50): false\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n      10  20  35  40  50\n  10   .   4   9   .   .\n  20   4   .   .   5   .\n  35   9   .   .   1   7\n  40   .   5   1   .   .\n  50   .   .   7   .   .\n\nAfter deleteVertex(20) (row/col 20 removed):\n      10  35  40  50\n  10   .   9   .   .\n  35   9   .   1   7\n  40   .   1   .   .\n  50   .   7   .   .\nBFS(10): 10 35 40 50",
    "codeSections": [
      {
        "title": "Dynamic 2D Matrix & Capacity Doubling",
        "explanation": "`allocateStorage(cap * 2)` builds a larger square matrix, copies the active `V × V` submatrix, fills remaining cells with `NO_EDGE`, and frees the old grid — avoiding leaks."
      },
      {
        "title": "NO_EDGE Sentinel",
        "explanation": "Using `INT_MAX / 4` cleanly distinguishes missing edges from genuine zero-weight or negative-weight edges."
      },
      {
        "title": "Row/Column Compaction on deleteVertex",
        "explanation": "Shifting rows up and columns left removes row `idx` and column `idx` completely, purging every incident edge in one sweep."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<int>>",
    "stlNote": "The idiomatic C++17 Adjacency Matrix combines `std::vector<std::vector<int>>` with an `unordered_map<int, int>` label-to-index map (omitting the map if vertices are already `0..N-1`).",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <limits>\n#include <queue>\n#include <stack>\n#include <unordered_map>\n#include <vector>\n\nclass STLAdjacencyMatrix {\n    static const int NO_EDGE;\n    bool directed;\n    std::vector<int> labels;\n    std::unordered_map<int, int> toIdx;\n    std::vector<std::vector<int> > mat;\n\n    std::vector<int> sortedNbrs(int u) const {\n        std::vector<int> res;\n        for (std::size_t v = 0; v < mat[u].size(); ++v) {\n            if (mat[u][v] != NO_EDGE) res.push_back(static_cast<int>(v));\n        }\n        std::sort(res.begin(), res.end(), [&](int a, int b) {\n            return labels[a] < labels[b];\n        });\n        return res;\n    }\n\npublic:\n    explicit STLAdjacencyMatrix(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int label) {\n        if (toIdx.find(label) != toIdx.end()) return false;\n        int n = static_cast<int>(labels.size());\n        labels.push_back(label);\n        toIdx[label] = n;\n        for (int i = 0; i < n; ++i) mat[i].push_back(NO_EDGE);\n        mat.push_back(std::vector<int>(n + 1, NO_EDGE));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return toIdx.find(label) != toIdx.end();\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        if (!findVertex(oldLabel) || findVertex(newLabel)) return false;\n        int idx = toIdx[oldLabel];\n        toIdx.erase(oldLabel);\n        toIdx[newLabel] = idx;\n        labels[idx] = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        if (!findVertex(label)) return false;\n        int idx = toIdx[label];\n        toIdx.erase(label);\n        labels.erase(labels.begin() + idx);\n        mat.erase(mat.begin() + idx);\n        for (std::size_t r = 0; r < mat.size(); ++r) {\n            mat[r].erase(mat[r].begin() + idx);\n        }\n        for (std::size_t i = static_cast<std::size_t>(idx); i < labels.size(); ++i) {\n            toIdx[labels[i]] = static_cast<int>(i);\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v, int w = 1) {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        int ui = toIdx[u], vi = toIdx[v];\n        if (mat[ui][vi] != NO_EDGE) return false;\n        mat[ui][vi] = w;\n        if (!directed) mat[vi][ui] = w;\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        return mat[toIdx.at(u)][toIdx.at(v)] != NO_EDGE;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newW) {\n        if (!hasEdge(u, v)) return false;\n        int ui = toIdx[u], vi = toIdx[v];\n        mat[ui][vi] = newW;\n        if (!directed) mat[vi][ui] = newW;\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        int ui = toIdx[u], vi = toIdx[v];\n        mat[ui][vi] = NO_EDGE;\n        if (!directed) mat[vi][ui] = NO_EDGE;\n        return true;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::vector<bool> vis(labels.size(), false);\n        std::queue<int> q;\n        int s = toIdx.at(start);\n        vis[s] = true;\n        q.push(s);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(labels[u]);\n            std::vector<int> nbrs = sortedNbrs(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!vis[nbrs[i]]) { vis[nbrs[i]] = true; q.push(nbrs[i]); }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::vector<bool> vis(labels.size(), false);\n        std::stack<int> st;\n        st.push(toIdx.at(start));\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (vis[u]) continue;\n            vis[u] = true;\n            order.push_back(labels[u]);\n            std::vector<int> nbrs = sortedNbrs(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::cout << \"    \";\n        for (std::size_t c = 0; c < labels.size(); ++c) {\n            std::cout.width(4);\n            std::cout << labels[c];\n        }\n        std::cout << \"\\n\";\n        for (std::size_t r = 0; r < labels.size(); ++r) {\n            std::cout.width(4);\n            std::cout << labels[r];\n            for (std::size_t c = 0; c < labels.size(); ++c) {\n                std::cout.width(4);\n                if (mat[r][c] == NO_EDGE) std::cout << \".\";\n                else std::cout << mat[r][c];\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nconst int STLAdjacencyMatrix::NO_EDGE = std::numeric_limits<int>::max() / 4;\n\nint main() {\n    STLAdjacencyMatrix g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial STL adjacency matrix:\\n\";\n    g.display();\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35, w=9) & deleteVertex(20):\\n\";\n    g.display();\n\n    std::vector<int> b = g.bfs(10);\n    std::cout << \"BFS(10): \";\n    for (std::size_t i = 0; i < b.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << b[i];\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Initial STL adjacency matrix:\n      10  20  30  40  50\n  10   .   4   2   .   .\n  20   4   .   .   5   .\n  30   2   .   .   1   7\n  40   .   5   1   .   .\n  50   .   .   7   .   .\n\nAfter update(30->35, w=9) & deleteVertex(20):\n      10  35  40  50\n  10   .   9   .   .\n  35   9   .   1   7\n  40   .   1   .   .\n  50   .   7   .   .\nBFS(10): 10 35 40 50",
    "stlHighlights": [
      {
        "aspect": "RAII 2D Grid",
        "detail": "`std::vector<std::vector<int>>` eliminates manual `new[]`/`delete[]` row management and double-free risks."
      },
      {
        "aspect": "O(1) Indexed Edge Ops",
        "detail": "With direct `0..V-1` indices, `mat[u][v]` reads, writes, and checks edges in a single CPU instruction."
      },
      {
        "aspect": "Row/Col Deletion",
        "detail": "`mat.erase(mat.begin() + idx)` drops the row and erasing element `idx` from each remaining row drops the column — remember to refresh `toIdx` afterward."
      }
    ]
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
