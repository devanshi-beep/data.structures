window.DSA_REGISTER_DS({
  "id": "edge-list",
  "num": 43,
  "category": "D",
  "title": "Edge List",
  "shortDesc": "The simplest graph representation storing a flat contiguous array of explicit Edge{u, v, w} structs — ideal for Kruskal's MST, Bellman-Ford, and input parsing.",
  "parentRelationship": "One of the three core **Graph Representations** (alongside **Adjacency Matrix** #41 and **Adjacency List** #42) used to store any **Graph** (#36). Directly powers **Kruskal's MST** (with **DSU** #45) and **Bellman-Ford**.",
  "tags": [
    "Graph Representation",
    "Flat Edge Array",
    "Kruskal's MST",
    "Bellman-Ford",
    "O(E) Space"
  ],
  "intro": {
    "what": "An **Edge List** stores a graph as a flat array/vector of edge records `Edge{u, v, w}` (plus optionally a vertex set if isolated vertices exist). Every edge appears exactly **once** — even in undirected graphs.",
    "purpose": "To provide minimal, cache-friendly, sortable storage for algorithms that repeatedly sweep through **every edge globally** rather than exploring neighbors of one vertex.",
    "whyDeveloped": "When algorithms like Kruskal's MST or Bellman-Ford don't care about per-vertex neighbor lists, building an adjacency matrix or list wastes memory and indirection. Most graph input formats (CSVs, competitive programming stdin, LeetCode `edges[][]`) are already Edge Lists!",
    "problemSolved": "Allows `std::sort` on all edges in `O(E log E)` and blazingly sequential, zero-pointer-chasing iteration over all edges in `O(E)`.",
    "whereUsed": [
      "Kruskal's Minimum Spanning Tree (sort edges by weight + Disjoint Set Union)",
      "Bellman-Ford shortest path algorithm (`V - 1` sequential passes over all edges)",
      "Standard serialization, CSV/file storage, and interview/contest input format",
      "Offline dynamic graph algorithms and edge-batch processing"
    ],
    "whenToUse": [
      "Running **Kruskal's MST** (sort edges by weight) or **Bellman-Ford** (relax all edges `V - 1` times)",
      "Reading, serializing, or passing graph inputs cleanly",
      "Graph has minimal vertex metadata and you need minimum possible edge storage (`O(E)`)"
    ],
    "whenToAvoid": [
      "Running BFS, DFS, Dijkstra, or frequent neighbor queries directly — scanning the entire edge list per vertex turns `O(V + E)` into **`O(V * E)`**!",
      "Frequent `hasEdge(u, v)` lookups — scanning takes `O(E)` vs `O(1)` in a matrix"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch class stores two flat heap arrays (`int* vertices` and `Edge* edges`), doubling capacity whenever full. Unlike an Adjacency List, undirected edges are stored **once** as `{u, v, w}`; lookup helpers check both `(u, v)` and `(v, u)` when `!directed`.",
    "memoryLayout": "Every `Edge{u, v, w}` is just 12 contiguous bytes (three 32-bit `int`s) packed back-to-back in memory with zero pointer overhead — maximizing CPU L1/L2 cache line utilization during full-list scans and `std::sort`.",
    "organization": "No ordering is required on insert (`O(1)` append without duplicate checks), though `sortByWeight()` puts edges in ascending weight order ready for Kruskal's MST. Notice isolated vertices (degree 0) would be invisible without the separate `vertices` array!",
    "accessMechanism": "Appending is `O(1)` amortized. Checking `hasEdge(u, v)`, finding neighbors of `u`, or deleting incident edges performs a linear scan over `edges[0..eCount-1]` in `O(E)` time.",
    "properties": [
      "Stores each edge **exactly once** (even for undirected graphs): `12 * E` bytes for `int` endpoints & weights.",
      "Supports **parallel edges** (multigraphs) and **self-loops** natively.",
      "Isolated vertices MUST be tracked separately (since they appear in zero `Edge` records).",
      "Running BFS/DFS directly on an Edge List takes **`O(V * E)`** — convert to an Adjacency List first in `O(V + E)` if you need traversals!",
      "Sorting the entire graph by weight is a single `std::sort(edges.begin(), edges.end(), cmp)` call."
    ],
    "allocation": "Raw contiguous dynamic buffers (`vertices` and `edges`) double capacity via `growVertices()` / `growEdges()`. Freed completely in the destructor.",
    "pointersRefs": "Zero per-edge pointers! All edges live in a single flat array block, giving exceptional memory density and zero heap fragmentation.",
    "diagram": "Undirected Weighted Graph (V = 5, E = 5):\n  (10,20,4), (10,30,2), (20,40,5), (30,40,1), (30,50,7)\n\nFlat Edge Array in Memory (contiguous 12-byte structs, NO pointers!):\n  idx 0: { u:10, v:20, w:4 }\n  idx 1: { u:10, v:30, w:2 }\n  idx 2: { u:20, v:40, w:5 }\n  idx 3: { u:30, v:40, w:1 }\n  idx 4: { u:30, v:50, w:7 }\n\nAfter sortByWeight() -> Kruskal's MST picks: (30,40,1), (10,30,2), (10,20,4), (30,50,7)"
  },
  "crud": {
    "create": {
      "summary": "Track vertices in the vertex array and append explicit `Edge{u, v, w}` structs to the flat edge buffer.",
      "details": [
        "`addVertex(label)`: inserts a unique vertex so isolated nodes are preserved.",
        "`addEdge(u, v, w)`: validates endpoints, checks duplicates, doubles capacity if full, and appends `Edge{u, v, w}` (stored only once even when undirected)."
      ]
    },
    "read": {
      "summary": "Scan the flat array for `hasEdge`, sort globally by weight, or run BFS/DFS (which scans edges per popped vertex).",
      "details": [
        "`hasEdge(u, v)`: checks both `(u, v)` and `(v, u)` in undirected mode.",
        "`sortByWeight()`: orders edges ascending by weight for Kruskal's MST."
      ]
    },
    "update": {
      "summary": "Rewrite matching vertex labels across all edges, or mutate an edge's weight in place.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates the vertex array and scans `edges[]` replacing `oldLabel` in both `.u` and `.v` fields.",
        "`updateEdgeWeight(u, v, newWeight)`: locates the single `Edge` record and updates `.w` directly."
      ]
    },
    "deleteOp": {
      "summary": "Remove a single edge by shifting subsequent entries, or delete a vertex and compact out every incident edge in one pass.",
      "details": [
        "`removeEdge(u, v)`: finds the edge and shifts trailing records left.",
        "`deleteVertex(label)`: removes `label` from `vertices[]`, then uses a two-pointer `read`/`write` compaction loop to discard every edge where `u == label || v == label` in `O(E)`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "EdgeListGraph g(false)",
        "state": "vertices=[], edges=[]"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "5 vertices, 5 contiguous Edge structs"
      },
      {
        "step": "3. Sort & Traverse",
        "operation": "sortByWeight(); bfs(10); dfs(10)",
        "state": "Order: (30,40,1),(10,30,2),(10,20,4),(20,40,5),(30,50,7) | BFS: 10 20 30 40 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "All 30 endpoints -> 35; (10,35) weight 2->9"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10,20); deleteVertex(20)",
        "state": "Compacted to 3 edges: (35,40,1), (35,50,7), (10,35,9)"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "V = {10,35,40,50}, E = 3 flat Edge structs"
      }
    ],
    "specialCases": {
      "summary": "Edge Lists trade neighbor-lookup speed for extreme simplicity and global-edge performance.",
      "limitations": [
        {
          "title": "Slow Neighbor Iteration & BFS/DFS",
          "explanation": "Finding the neighbors of a single vertex requires scanning ALL `E` edges, degrading BFS/DFS from `O(V + E)` to `O(V * E)`.",
          "workaround": "Keep the Edge List for input/Kruskal/Bellman-Ford, and convert to an **Adjacency List** (`O(V + E)`) before running BFS, DFS, or Dijkstra.",
          "complexity": "O(V * E) direct / O(V + E) converted"
        },
        {
          "title": "Isolated Vertices Are Invisible Without a Vertex List",
          "explanation": "A degree-0 vertex never appears in any `Edge{u, v, w}` struct.",
          "workaround": "Explicitly store `V` or a `vertices` set/array alongside `edges` (as done in both implementations here).",
          "complexity": "O(V) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nstruct Edge {\n    int u;\n    int v;\n    int w;\n    Edge() : u(0), v(0), w(0) {}\n    Edge(int from, int to, int weight) : u(from), v(to), w(weight) {}\n};\n\nclass EdgeListGraph {\n    bool directed;\n    int* vertices;\n    int vCount;\n    int vCap;\n    Edge* edges;\n    int eCount;\n    int eCap;\n\n    int findVertexIdx(int label) const {\n        for (int i = 0; i < vCount; ++i) {\n            if (vertices[i] == label) return i;\n        }\n        return -1;\n    }\n\n    void growVertices() {\n        int newCap = vCap * 2;\n        int* next = new int[newCap];\n        for (int i = 0; i < vCount; ++i) next[i] = vertices[i];\n        delete[] vertices;\n        vertices = next;\n        vCap = newCap;\n    }\n\n    void growEdges() {\n        int newCap = eCap * 2;\n        Edge* next = new Edge[newCap];\n        for (int i = 0; i < eCount; ++i) next[i] = edges[i];\n        delete[] edges;\n        edges = next;\n        eCap = newCap;\n    }\n\n    int findEdgeIdx(int u, int v) const {\n        for (int i = 0; i < eCount; ++i) {\n            bool match = (edges[i].u == u && edges[i].v == v) ||\n                         (!directed && edges[i].u == v && edges[i].v == u);\n            if (match) return i;\n        }\n        return -1;\n    }\n\n    std::vector<int> neighborsOf(int u) const {\n        std::vector<int> nbrs;\n        for (int i = 0; i < eCount; ++i) {\n            if (edges[i].u == u) {\n                nbrs.push_back(edges[i].v);\n            } else if (!directed && edges[i].v == u) {\n                nbrs.push_back(edges[i].u);\n            }\n        }\n        std::sort(nbrs.begin(), nbrs.end());\n        return nbrs;\n    }\n\npublic:\n    explicit EdgeListGraph(bool isDirected = false)\n        : directed(isDirected), vCount(0), vCap(4), eCount(0), eCap(4) {\n        vertices = new int[vCap];\n        edges = new Edge[eCap];\n    }\n\n    ~EdgeListGraph() {\n        delete[] vertices;\n        delete[] edges;\n    }\n\n    EdgeListGraph(const EdgeListGraph&) = delete;\n    EdgeListGraph& operator=(const EdgeListGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (findVertexIdx(label) != -1) return false;\n        if (vCount == vCap) growVertices();\n        vertices[vCount++] = label;\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return findVertexIdx(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = findVertexIdx(oldLabel);\n        if (idx == -1 || findVertexIdx(newLabel) != -1) return false;\n        vertices[idx] = newLabel;\n        for (int i = 0; i < eCount; ++i) {\n            if (edges[i].u == oldLabel) edges[i].u = newLabel;\n            if (edges[i].v == oldLabel) edges[i].v = newLabel;\n        }\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = findVertexIdx(label);\n        if (idx == -1) return false;\n        // Shift vertex array\n        for (int i = idx; i < vCount - 1; ++i) vertices[i] = vertices[i + 1];\n        --vCount;\n\n        // Compact edge list, dropping every edge incident to label\n        int write = 0;\n        for (int read = 0; read < eCount; ++read) {\n            if (edges[read].u != label && edges[read].v != label) {\n                edges[write++] = edges[read];\n            }\n        }\n        eCount = write;\n        return true;\n    }\n\n    // --- Edge CRUD ---\n    bool addEdge(int u, int v, int weight = 1) {\n        if (!findVertex(u) || !findVertex(v) || findEdgeIdx(u, v) != -1) return false;\n        if (eCount == eCap) growEdges();\n        edges[eCount++] = Edge(u, v, weight);\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        return findEdgeIdx(u, v) != -1;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newWeight) {\n        int idx = findEdgeIdx(u, v);\n        if (idx == -1) return false;\n        edges[idx].w = newWeight;\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        int idx = findEdgeIdx(u, v);\n        if (idx == -1) return false;\n        for (int i = idx; i < eCount - 1; ++i) edges[i] = edges[i + 1];\n        --eCount;\n        return true;\n    }\n\n    // --- Kruskal-ready Edge Sorting ---\n    void sortByWeight() {\n        std::sort(edges, edges + eCount, [](const Edge& a, const Edge& b) {\n            if (a.w != b.w) return a.w < b.w;\n            if (a.u != b.u) return a.u < b.u;\n            return a.v < b.v;\n        });\n    }\n\n    // --- Traversals (each step scans edge list -> O(V * E)) ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = findVertexIdx(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vCount, false);\n        std::queue<int> q;\n        vis[start] = true;\n        q.push(startLabel);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            std::vector<int> nbrs = neighborsOf(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                int vi = findVertexIdx(nbrs[i]);\n                if (vi != -1 && !vis[vi]) {\n                    vis[vi] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = findVertexIdx(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vCount, false);\n        std::stack<int> st;\n        st.push(startLabel);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            int ui = findVertexIdx(u);\n            if (ui == -1 || vis[ui]) continue;\n            vis[ui] = true;\n            order.push_back(u);\n            std::vector<int> nbrs = neighborsOf(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                int vi = findVertexIdx(nbrs[i - 1]);\n                if (vi != -1 && !vis[vi]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> vCopy(vertices, vertices + vCount);\n        std::sort(vCopy.begin(), vCopy.end());\n        std::cout << \"Vertices: \";\n        for (std::size_t i = 0; i < vCopy.size(); ++i) {\n            if (i > 0) std::cout << \", \";\n            std::cout << vCopy[i];\n        }\n        std::cout << \"\\nEdges (\" << eCount << \"):\\n\";\n        for (int i = 0; i < eCount; ++i) {\n            std::cout << \"  (\" << edges[i].u << (directed ? \" -> \" : \" -- \")\n                      << edges[i].v << \", w=\" << edges[i].w << \")\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    EdgeListGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial edge list:\\n\";\n    g.display();\n\n    g.sortByWeight();\n    std::cout << \"\\nAfter sortByWeight() (Kruskal-ready):\\n\";\n    g.display();\n\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    std::cout << \"\\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\\n\";\n    g.display();\n\n    g.removeEdge(10, 20);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter removeEdge(10,20) & deleteVertex(20):\\n\";\n    g.display();\n    return 0;\n}\n",
    "scratchOutput": "Initial edge list:\nVertices: 10, 20, 30, 40, 50\nEdges (5):\n  (10 -- 20, w=4)\n  (10 -- 30, w=2)\n  (20 -- 40, w=5)\n  (30 -- 40, w=1)\n  (30 -- 50, w=7)\n\nAfter sortByWeight() (Kruskal-ready):\nVertices: 10, 20, 30, 40, 50\nEdges (5):\n  (30 -- 40, w=1)\n  (10 -- 30, w=2)\n  (10 -- 20, w=4)\n  (20 -- 40, w=5)\n  (30 -- 50, w=7)\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\nVertices: 10, 20, 35, 40, 50\nEdges (5):\n  (35 -- 40, w=1)\n  (10 -- 35, w=9)\n  (10 -- 20, w=4)\n  (20 -- 40, w=5)\n  (35 -- 50, w=7)\n\nAfter removeEdge(10,20) & deleteVertex(20):\nVertices: 10, 35, 40, 50\nEdges (3):\n  (35 -- 40, w=1)\n  (10 -- 35, w=9)\n  (35 -- 50, w=7)",
    "codeSections": [
      {
        "title": "Explicit Edge{u, v, w} Struct",
        "explanation": "Packs endpoints and weight into a flat 12-byte POD struct stored inside a contiguous doubling dynamic array."
      },
      {
        "title": "Two-Pointer Edge Compaction on deleteVertex",
        "explanation": "Uses `read` and `write` indices to filter out every edge incident to the deleted vertex in a single `O(E)` pass without reallocating."
      },
      {
        "title": "Kruskal-Ready sortByWeight()",
        "explanation": "Sorts the contiguous edge array ascending by weight (tie-breaking on `u`, then `v` for determinism)."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<Edge> + std::set<int>",
    "stlNote": "In C++17, `std::vector<Edge>` (or `std::vector<std::array<int, 3>>` / `std::vector<std::tuple<int, int, int>>`) is the universal Edge List, paired with `std::set<int>` when isolated vertices must be tracked.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <set>\n#include <stack>\n#include <vector>\n\nstruct STLEdge {\n    int u;\n    int v;\n    int w;\n    STLEdge(int from, int to, int weight) : u(from), v(to), w(weight) {}\n};\n\nclass STLEdgeListGraph {\n    bool directed;\n    std::set<int> vertices;\n    std::vector<STLEdge> edges;\n\n    std::vector<int> neighborsOf(int u) const {\n        std::vector<int> nbrs;\n        for (std::size_t i = 0; i < edges.size(); ++i) {\n            if (edges[i].u == u) nbrs.push_back(edges[i].v);\n            else if (!directed && edges[i].v == u) nbrs.push_back(edges[i].u);\n        }\n        std::sort(nbrs.begin(), nbrs.end());\n        return nbrs;\n    }\n\npublic:\n    explicit STLEdgeListGraph(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int v) {\n        return vertices.insert(v).second;\n    }\n\n    bool findVertex(int v) const {\n        return vertices.find(v) != vertices.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        vertices.erase(oldV);\n        vertices.insert(newV);\n        for (std::size_t i = 0; i < edges.size(); ++i) {\n            if (edges[i].u == oldV) edges[i].u = newV;\n            if (edges[i].v == oldV) edges[i].v = newV;\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        if (vertices.erase(v) == 0) return false;\n        edges.erase(std::remove_if(edges.begin(), edges.end(),\n            [v](const STLEdge& e) { return e.u == v || e.v == v; }), edges.end());\n        return true;\n    }\n\n    bool addEdge(int u, int v, int w = 1) {\n        if (!findVertex(u) || !findVertex(v) || hasEdge(u, v)) return false;\n        edges.push_back(STLEdge(u, v, w));\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        for (std::size_t i = 0; i < edges.size(); ++i) {\n            if ((edges[i].u == u && edges[i].v == v) ||\n                (!directed && edges[i].u == v && edges[i].v == u)) return true;\n        }\n        return false;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newW) {\n        for (std::size_t i = 0; i < edges.size(); ++i) {\n            if ((edges[i].u == u && edges[i].v == v) ||\n                (!directed && edges[i].u == v && edges[i].v == u)) {\n                edges[i].w = newW;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    bool removeEdge(int u, int v) {\n        std::size_t oldSz = edges.size();\n        bool dir = directed;\n        edges.erase(std::remove_if(edges.begin(), edges.end(),\n            [u, v, dir](const STLEdge& e) {\n                return (e.u == u && e.v == v) || (!dir && e.u == v && e.v == u);\n            }), edges.end());\n        return edges.size() < oldSz;\n    }\n\n    void sortByWeight() {\n        std::sort(edges.begin(), edges.end(), [](const STLEdge& a, const STLEdge& b) {\n            if (a.w != b.w) return a.w < b.w;\n            if (a.u != b.u) return a.u < b.u;\n            return a.v < b.v;\n        });\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            std::vector<int> nbrs = neighborsOf(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (vis.insert(nbrs[i]).second) q.push(nbrs[i]);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            std::vector<int> nbrs = neighborsOf(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (vis.find(nbrs[i - 1]) == vis.end()) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::cout << \"Vertices: \";\n        bool first = true;\n        for (std::set<int>::const_iterator it = vertices.begin(); it != vertices.end(); ++it) {\n            if (!first) std::cout << \", \";\n            std::cout << *it;\n            first = false;\n        }\n        std::cout << \"\\nEdges (\" << edges.size() << \"):\\n\";\n        for (std::size_t i = 0; i < edges.size(); ++i) {\n            std::cout << \"  (\" << edges[i].u << (directed ? \" -> \" : \" -- \")\n                      << edges[i].v << \", w=\" << edges[i].w << \")\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLEdgeListGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    g.sortByWeight();\n    std::cout << \"Sorted STL edge list:\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35, w=9) & deleteVertex(20):\\n\";\n    g.display();\n    return 0;\n}\n",
    "stlOutput": "Sorted STL edge list:\nVertices: 10, 20, 30, 40, 50\nEdges (5):\n  (30 -- 40, w=1)\n  (10 -- 30, w=2)\n  (10 -- 20, w=4)\n  (20 -- 40, w=5)\n  (30 -- 50, w=7)\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter update(30->35, w=9) & deleteVertex(20):\nVertices: 10, 35, 40, 50\nEdges (3):\n  (35 -- 40, w=1)\n  (10 -- 35, w=9)\n  (35 -- 50, w=7)",
    "stlHighlights": [
      {
        "aspect": "Erase-Remove_if Compaction",
        "detail": "`edges.erase(std::remove_if(...), edges.end())` drops all edges touching a deleted vertex in one idiomatic `O(E)` pass."
      },
      {
        "aspect": "One-Line Kruskal Preparation",
        "detail": "`std::sort(edges.begin(), edges.end(), ...)` sorts all edges in `O(E log E)` with optimal cache performance."
      },
      {
        "aspect": "Instant Conversion to Adj List",
        "detail": "A 3-line loop over `edges` builds `vector<vector<pair<int, int>>>` whenever BFS/DFS/Dijkstra is needed."
      }
    ]
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V + E)",
        "why": "Flat vertex array + one `Edge{u, v, w}` per edge (O(E) if vertices are just `0..V-1`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "Unchecked append is O(1) amortized; checking duplicate edges scans `E` entries."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` performs a linear scan over the edge buffer."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "Accessing edge #i is O(1), but finding edge `(u, v)` scans up to E edges."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`updateVertex` and `updateEdgeWeight` sweep the flat array once."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`removeEdge` shifts trailing edges; `deleteVertex` compacts out incident edges in one O(E) pass."
      },
      {
        "op": "Traversal",
        "best": "O(V * E)",
        "avg": "O(V * E)",
        "worst": "O(V * E)",
        "space": "O(V)",
        "why": "Scanning all E edges per popped vertex is quadratic — convert to Adjacency List for O(V + E)!"
      }
    ],
    "note": "An **Edge List** shines for **edge-centric algorithms** (Kruskal's MST `O(E log E)`, Bellman-Ford `O(V * E)`). Never run BFS/DFS/Dijkstra directly on it in production — build a temporary Adjacency List first."
  },
  "practicalUses": {
    "realWorld": [
      "Database tables, CSV exports, and REST API payloads representing network links",
      "Transport, flight, and transaction log streams arriving edge by edge"
    ],
    "programming": [
      "Intermediate input format parsed into Adjacency List or Matrix",
      "Offline edge sorting, filtering, and deduplication pipelines"
    ],
    "competitive": [
      "Kruskal's MST paired with Disjoint Set Union (DSU) (#45)",
      "Bellman-Ford shortest paths and negative-cycle detection",
      "Most problem statements give edges as `vector<vector<int>> edges`"
    ],
    "interviews": [
      "Min Cost to Connect All Points (Kruskal's on generated Edge List)",
      "Cheapest Flights Within K Stops (Bellman-Ford relaxes edge list `K+1` times!)",
      "Redundant Connection (feed edge list directly into Union-Find)"
    ],
    "algorithms": [
      "Kruskal's Minimum Spanning Tree (with DSU)",
      "Bellman-Ford Shortest Paths & Negative Cycle Detection",
      "Borůvka's MST & Edge-Sorting Offline Queries"
    ],
    "problems": [
      "LeetCode 787 — Cheapest Flights Within K Stops",
      "LeetCode 684 — Redundant Connection",
      "LeetCode 1584 — Min Cost to Connect All Points",
      "LeetCode 1135 — Connecting Cities With Minimum Cost",
      "LeetCode 1489 — Find Critical and Pseudo-Critical Edges in MST"
    ]
  }
});
