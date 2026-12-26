window.DSA_REGISTER_DS({
  "id": "graphs",
  "num": 36,
  "category": "D",
  "title": "Graphs",
  "shortDesc": "Non-linear network ADT consisting of vertices (nodes) and edges connecting pairs of entities, forming the foundation of all graph types and representations.",
  "parentRelationship": "Root abstraction of Category D (Graph Data Structures). **Directed**, **Undirected**, **Weighted**, **Unweighted**, **Sparse**, **Dense**, and **DAG** are *types/classifications* of graphs; **Adjacency Matrix**, **Adjacency List**, and **Edge List** are *memory representations* of graphs. Trees are connected, acyclic graphs.",
  "tags": [
    "Non-Linear",
    "Network ADT",
    "Vertices & Edges",
    "BFS / DFS",
    "Category D Root"
  ],
  "intro": {
    "what": "A **Graph** `G = (V, E)` is a non-linear data structure made of a finite set of **vertices** (or nodes) `V` and a set of **edges** `E` connecting pairs of vertices. Unlike linear structures or trees, a graph imposes no hierarchy, root, or single path constraint: any vertex may connect to any number of other vertices, cycles may exist, and the graph may even be disconnected.",
    "purpose": "To model arbitrary many-to-many relationships between discrete entities — such as cities connected by roads, users connected by friendships, web pages connected by hyperlinks, or tasks constrained by prerequisites.",
    "whyDeveloped": "Early computing relied on sequential arrays and hierarchical trees, which cannot naturally represent cyclic networks or arbitrary pairwise links. Leonhard Euler formalized graph theory in 1736 with the Seven Bridges of Königsberg problem, and computer science adopted graphs to solve routing, scheduling, matching, and connectivity problems.",
    "problemSolved": "Represents complex interconnected systems without duplicating shared nodes, enabling systematic algorithms for reachability, shortest paths, cycle detection, topological ordering, clustering, and minimum-cost spanning networks.",
    "whereUsed": [
      "GPS navigation, road networks, flight route planners, and transit maps",
      "Social networks (friends, followers, recommendations, community detection)",
      "Internet routing (BGP/OSPF), computer networks, and peer-to-peer topologies",
      "Compiler dependency graphs, build systems, package managers, and garbage collectors",
      "Knowledge graphs, recommendation engines, and neural computation graphs"
    ],
    "whenToUse": [
      "Data naturally forms many-to-many pairwise relationships",
      "Connections can form cycles or multiple alternate paths between items",
      "You need reachability, shortest path, connectivity, flow, or clustering queries",
      "No single root or strict parent-child hierarchy fits the domain"
    ],
    "whenToAvoid": [
      "Data is strictly sequential — prefer arrays, vectors, or linked lists",
      "Data is strictly hierarchical with no cycles — a tree is simpler and uses `V - 1` edges",
      "You only need fast key-value lookup without relationships — use a hash map or balanced BST"
    ]
  },
  "internalWorking": {
    "overview": "A graph is an **abstract mathematical model**; in memory, it must be encoded using a concrete representation such as an **Adjacency List** (best general default for sparse graphs), **Adjacency Matrix** (O(1) edge lookup for dense graphs), or **Edge List** (flat edge array ideal for Kruskal's MST and Bellman-Ford). Below, our from-scratch implementation uses a vertex vector storing custom linked-list adjacency chains.",
    "memoryLayout": "The `vertices` dynamic array stores `{label, head}` records contiguously in memory. Each `head` points to a heap-allocated singly linked list of `AdjNode{toIdx, weight, next}` nodes representing incident edges.",
    "organization": "Each vertex owns a unique integer index `0..V-1` internally. Edges reference neighbors by `toIdx` (not raw label), so renaming a vertex label (`updateVertex`) works in O(1) once located, without rewriting every edge node.",
    "accessMechanism": "Vertex lookup scans the `vertices` vector (or uses a hash/tree map in the STL version). Neighbor iteration follows `head -> next` pointers. Breadth-First Search (BFS) uses a FIFO queue for layer-by-layer exploration; Depth-First Search (DFS) uses a LIFO stack (or recursion) for branch-by-branch exploration.",
    "properties": [
      "Notation: `|V|` (or `V`, `n`) denotes vertex count; `|E|` (or `E`, `m`) denotes edge count.",
      "Classifications by direction: **Directed** (`u -> v`) vs **Undirected** (`u -- v`).",
      "Classifications by cost: **Weighted** (edge carries numeric cost `w`) vs **Unweighted** (all edges equal).",
      "Classifications by density: **Sparse** (`E << V^2`, prefer Adjacency List) vs **Dense** (`E ≈ V^2`, prefer Adjacency Matrix).",
      "Special structures: **Simple graph** (no self-loops or parallel edges), **DAG** (directed acyclic graph), **Tree** (connected acyclic undirected graph with `E = V - 1`).",
      "Graph memory for Adjacency List is `O(V + E)`; Adjacency Matrix is `O(V^2)`; Edge List is `O(E)`."
    ],
    "allocation": "Vertices grow dynamically via `std::vector` doubling capacity. Each edge allocates one `AdjNode` on the heap (directed) or two symmetric `AdjNode`s (undirected), freed explicitly by the destructor and `deleteVertex`.",
    "pointersRefs": "Each `AdjNode*` forms a singly linked chain per vertex. Storing integer `toIdx` instead of `Vertex*` prevents dangling pointers when `std::vector<Vertex>` reallocates — only `deleteVertex` shifts indices above the removed slot.",
    "diagram": "Logical Undirected Weighted Graph:\n    10 --(4)-- 20 --(5)-- 40\n     |                    |\n    (2)                  (1)\n     |                    |\n    30 --------(7)------ 50\n\nIn-Memory Representation (Vertex Table + Linked AdjNodes):\nidx 0: [10 | head] -> [toIdx:2, w:2] -> [toIdx:1, w:4] -> null\nidx 1: [20 | head] -> [toIdx:3, w:5] -> [toIdx:0, w:4] -> null\nidx 2: [30 | head] -> [toIdx:4, w:7] -> [toIdx:3, w:1] -> [toIdx:0, w:2] -> null\nidx 3: [40 | head] -> [toIdx:2, w:1] -> [toIdx:1, w:5] -> null\nidx 4: [50 | head] -> [toIdx:2, w:7] -> null"
  },
  "crud": {
    "create": {
      "summary": "Construct an empty graph (choosing directed or undirected mode), then insert vertices and connect them with edges.",
      "details": [
        "`addVertex(label)`: verifies the label does not already exist and appends a new `{label, nullptr}` entry.",
        "`addEdge(u, v, w)`: verifies both endpoints exist and the edge is not duplicated; prepends `AdjNode` at `u`'s list (and symmetrically at `v` when undirected).",
        "Self-loops (`u == v`) are only inserted once even in undirected mode to avoid duplicate adjacency entries."
      ]
    },
    "read": {
      "summary": "Inspect vertex existence, edge presence, neighbor lists, or traverse reachable vertices via BFS and DFS.",
      "details": [
        "`findVertex(label)`: checks whether a vertex exists in the graph.",
        "`hasEdge(u, v)`: searches `u`'s adjacency list for `toIdx(v)`.",
        "`bfs(start)`: explores vertices level by level using a queue and `visited` array.",
        "`dfs(start)`: explores as deep as possible along each branch using a stack and `visited` array."
      ]
    },
    "update": {
      "summary": "Rename a vertex label or modify an existing edge's weight without breaking graph connectivity.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: checks that `oldLabel` exists and `newLabel` is unused, then overwrites `vertices[idx].label` in place (all `toIdx` links remain valid!).",
        "`updateEdgeWeight(u, v, newWeight)`: locates the `AdjNode` in `u`'s list (and `v`'s list if undirected) and updates its `weight` field."
      ]
    },
    "deleteOp": {
      "summary": "Remove a single edge or delete a vertex along with every incident edge referencing it.",
      "details": [
        "`removeEdge(u, v)`: unlinks and frees `toIdx(v)` from `u`'s list (and `toIdx(u)` from `v`'s list if undirected).",
        "`deleteVertex(label)`: frees the vertex's own adjacency list, scans all remaining vertices to delete any edge pointing to `idx`, decrements every `toIdx > idx`, and erases the vertex entry."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "Graph g(false)",
        "state": "V = {}, E = {}"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10,20,30,40,50); addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "10:[20(4),30(2)] 20:[10(4),40(5)] 30:[10(2),40(1),50(7)] 40:[20(5),30(1)] 50:[30(7)]"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "findVertex(30), hasEdge(10,30), bfs(10), dfs(10)",
        "state": "found, true | BFS: 10 20 30 40 50 | DFS: 10 20 40 30 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "10:[20(4),35(9)] 20:[10(4),40(5)] 35:[10(9),40(1),50(7)] 40:[20(5),35(1)] 50:[35(7)]"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10, 20); deleteVertex(20)",
        "state": "Vertex 20 & edge (20,40) removed; 10:[35(9)] 35:[10(9),40(1),50(7)] 40:[35(1)] 50:[35(7)]"
      },
      {
        "step": "6. Final",
        "operation": "bfs(10)",
        "state": "V = {10,35,40,50}, E = 3 | BFS(10): 10 35 40 50"
      }
    ],
    "specialCases": {
      "summary": "Graphs introduce edge cases absent from trees and linear arrays — disconnected components, cycles, self-loops, parallel edges, and index invalidation on deletion.",
      "limitations": [
        {
          "title": "Disconnected Graphs",
          "explanation": "A single BFS or DFS from one start vertex only visits its own connected component and silently misses isolated vertices or separate subgraphs.",
          "workaround": "Loop over all vertices `0..V-1`; whenever `!visited[i]`, launch a new BFS/DFS from `i`.",
          "complexity": "O(V + E)"
        },
        {
          "title": "Cycles & Infinite Traversal",
          "explanation": "Without tracking visited vertices, BFS/DFS loops forever around any cycle (or even a single undirected edge `u -> v -> u`).",
          "workaround": "Always mark vertices visited (`visited[v] = true`). For BFS, mark on *enqueue* (not dequeue) to prevent pushing duplicates.",
          "complexity": "O(V) space"
        },
        {
          "title": "Deleting a Vertex with Incident Edges",
          "explanation": "Removing a vertex while leaving incoming edges causes dangling references or crashes during traversal.",
          "workaround": "Sweep all vertices to delete edges referencing `idx` and remap indices above `idx` (or use a label-keyed map in STL).",
          "complexity": "O(V + E)"
        },
        {
          "title": "Dense Graphs Slow Down List Scans",
          "explanation": "When `E` approaches `V^2`, scanning linked adjacency lists for `hasEdge(u, v)` degrades to `O(V)` and pointer overhead exceeds a flat matrix.",
          "workaround": "Switch to an Adjacency Matrix for `O(1)` edge lookup when the graph is dense.",
          "complexity": "O(1) lookup / O(V^2) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass Graph {\n    struct AdjNode {\n        int toIdx;\n        int weight;\n        AdjNode* next;\n        AdjNode(int t, int w, AdjNode* n) : toIdx(t), weight(w), next(n) {}\n    };\n\n    struct Vertex {\n        int label;\n        AdjNode* head;\n        Vertex(int l) : label(l), head(nullptr) {}\n    };\n\n    bool directed;\n    std::vector<Vertex> vertices;\n\n    int indexOf(int label) const {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (vertices[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static bool removeFromList(AdjNode*& head, int targetIdx) {\n        AdjNode* prev = nullptr;\n        AdjNode* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeList(AdjNode*& head) {\n        while (head != nullptr) {\n            AdjNode* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    static AdjNode* findInList(AdjNode* head, int targetIdx) {\n        AdjNode* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) return curr;\n            curr = curr->next;\n        }\n        return nullptr;\n    }\n\n    std::vector<int> sortedNeighborIndices(int idx) const {\n        std::vector<int> nbrs;\n        AdjNode* curr = vertices[idx].head;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toIdx);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        return nbrs;\n    }\n\npublic:\n    explicit Graph(bool isDirected = false) : directed(isDirected) {}\n\n    ~Graph() {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            freeList(vertices[i].head);\n        }\n    }\n\n    Graph(const Graph&) = delete;\n    Graph& operator=(const Graph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        vertices.push_back(Vertex(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        vertices[idx].label = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n\n        // Free target vertex's own outgoing edge list\n        freeList(vertices[idx].head);\n\n        // Remove all edges pointing to idx and decrement indices > idx\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            removeFromList(vertices[i].head, idx);\n            AdjNode* curr = vertices[i].head;\n            while (curr != nullptr) {\n                if (curr->toIdx > idx) curr->toIdx -= 1;\n                curr = curr->next;\n            }\n        }\n\n        vertices.erase(vertices.begin() + idx);\n        return true;\n    }\n\n    // --- Edge CRUD ---\n    bool addEdge(int u, int v, int weight = 1) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        if (findInList(vertices[ui].head, vi) != nullptr) return false;\n\n        vertices[ui].head = new AdjNode(vi, weight, vertices[ui].head);\n        if (!directed && ui != vi) {\n            vertices[vi].head = new AdjNode(ui, weight, vertices[vi].head);\n        }\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return findInList(vertices[ui].head, vi) != nullptr;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newWeight) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        AdjNode* e1 = findInList(vertices[ui].head, vi);\n        if (e1 == nullptr) return false;\n        e1->weight = newWeight;\n        if (!directed && ui != vi) {\n            AdjNode* e2 = findInList(vertices[vi].head, ui);\n            if (e2 != nullptr) e2->weight = newWeight;\n        }\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        bool ok = removeFromList(vertices[ui].head, vi);\n        if (ok && !directed && ui != vi) {\n            removeFromList(vertices[vi].head, ui);\n        }\n        return ok;\n    }\n\n    // --- Traversals (deterministic sorted label order) ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n\n        std::vector<bool> visited(vertices.size(), false);\n        std::queue<int> q;\n        visited[start] = true;\n        q.push(start);\n\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                int v = nbrs[i];\n                if (!visited[v]) {\n                    visited[v] = true;\n                    q.push(v);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n\n        std::vector<bool> visited(vertices.size(), false);\n        std::stack<int> st;\n        st.push(start);\n\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (visited[u]) continue;\n            visited[u] = true;\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                int v = nbrs[i - 1];\n                if (!visited[v]) st.push(v);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << vertices[u].label << \" -> \";\n            std::vector<std::pair<int, int> > nbrs;\n            AdjNode* curr = vertices[u].head;\n            while (curr != nullptr) {\n                nbrs.push_back(std::make_pair(vertices[curr->toIdx].label, curr->weight));\n                curr = curr->next;\n            }\n            std::sort(nbrs.begin(), nbrs.end());\n            if (nbrs.empty()) {\n                std::cout << \"(none)\";\n            } else {\n                for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                    if (j > 0) std::cout << \", \";\n                    std::cout << nbrs[j].first << \"(w=\" << nbrs[j].second << \")\";\n                }\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& vec) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < vec.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << vec[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    Graph g(false); // undirected graph\n\n    // Create vertices 10, 20, 30, 40, 50\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n\n    // Add edges\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial graph:\\n\";\n    g.display();\n\n    // Read & traverse\n    std::cout << \"findVertex(30): \" << (g.findVertex(30) ? \"found\" : \"missing\") << \"\\n\";\n    std::cout << \"hasEdge(10, 30): \" << (g.hasEdge(10, 30) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    // Update vertex 30 -> 35 and edge weight (10, 35) -> 9\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    std::cout << \"\\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\\n\";\n    g.display();\n\n    // Remove edge (10, 20) then delete vertex 20 (cleans up all incident edges)\n    g.removeEdge(10, 20);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter removeEdge(10,20) & deleteVertex(20):\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n\n    return 0;\n}\n",
    "scratchOutput": "Initial graph:\n10 -> 20(w=4), 30(w=2)\n20 -> 10(w=4), 40(w=5)\n30 -> 10(w=2), 40(w=1), 50(w=7)\n40 -> 20(w=5), 30(w=1)\n50 -> 30(w=7)\nfindVertex(30): found\nhasEdge(10, 30): true\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n10 -> 20(w=4), 35(w=9)\n20 -> 10(w=4), 40(w=5)\n35 -> 10(w=9), 40(w=1), 50(w=7)\n40 -> 20(w=5), 35(w=1)\n50 -> 35(w=7)\n\nAfter removeEdge(10,20) & deleteVertex(20):\n10 -> 35(w=9)\n35 -> 10(w=9), 40(w=1), 50(w=7)\n40 -> 35(w=1)\n50 -> 35(w=7)\nBFS(10): 10 35 40 50",
    "codeSections": [
      {
        "title": "AdjNode & Vertex Table",
        "explanation": "Each `Vertex` stores an external integer `label` and a raw pointer `head` to its singly linked list of `AdjNode{toIdx, weight, next}`. Storing internal indices protects edges against `std::vector` reallocation."
      },
      {
        "title": "Memory Safety (RAII Destructor)",
        "explanation": "The destructor walks every vertex's list calling `freeList` so all heap-allocated `AdjNode` objects are freed deterministically with zero leaks. Copy operations are deleted to prevent accidental double-free."
      },
      {
        "title": "Vertex CRUD & Safe Index Shifting",
        "explanation": "`deleteVertex` frees the target vertex's outgoing chain, scans remaining vertices to unlink incoming edges pointing to `idx`, and decrements any `toIdx > idx` before erasing the vertex slot."
      },
      {
        "title": "Edge CRUD (Directed vs Undirected)",
        "explanation": "`addEdge`, `updateEdgeWeight`, and `removeEdge` respect the `directed` flag automatically, mirroring updates when undirected and avoiding double-insertion on self-loops."
      },
      {
        "title": "Deterministic BFS & DFS",
        "explanation": "Both traversals sort each vertex's neighbors by label before exploring so output order is completely deterministic and independent of edge insertion order."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::map<int, int>>",
    "stlNote": "C++17 has no dedicated `std::graph` container (though Graph Library proposals exist). The cleanest STL composition for a general label-keyed graph is `std::map<int, std::map<int, int>>` (ordered adjacency map) or `std::unordered_map<int, std::vector<std::pair<int, int>>>` (faster average lookup).",
    "stlCode": "#include <iostream>\n#include <map>\n#include <queue>\n#include <set>\n#include <stack>\n#include <vector>\n\nclass STLGraph {\n    bool directed;\n    std::map<int, std::map<int, int> > adj; // sorted vertex -> (neighbor -> weight)\n\npublic:\n    explicit STLGraph(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int v) {\n        return adj.insert(std::make_pair(v, std::map<int, int>())).second;\n    }\n\n    bool findVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::map<int, int> oldNbrs = adj[oldV];\n        adj.erase(oldV);\n        adj[newV] = std::map<int, int>();\n\n        for (std::map<int, int>::const_iterator it = oldNbrs.begin(); it != oldNbrs.end(); ++it) {\n            int nbr = (it->first == oldV) ? newV : it->first;\n            adj[newV][nbr] = it->second;\n            if (!directed && nbr != newV) {\n                adj[nbr].erase(oldV);\n                adj[nbr][newV] = it->second;\n            }\n        }\n        if (directed) {\n            for (std::map<int, std::map<int, int> >::iterator it = adj.begin(); it != adj.end(); ++it) {\n                if (it->first == newV) continue;\n                std::map<int, int>::iterator e = it->second.find(oldV);\n                if (e != it->second.end()) {\n                    int w = e->second;\n                    it->second.erase(e);\n                    it->second[newV] = w;\n                }\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::map<int, std::map<int, int> >::iterator it = adj.find(v);\n        if (it == adj.end()) return false;\n        adj.erase(it);\n        for (std::map<int, std::map<int, int> >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {\n            vit->second.erase(v);\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v, int w = 1) {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        if (adj[u].find(v) != adj[u].end()) return false;\n        adj[u][v] = w;\n        if (!directed && u != v) adj[v][u] = w;\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        std::map<int, std::map<int, int> >::const_iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        return it->second.find(v) != it->second.end();\n    }\n\n    bool updateEdgeWeight(int u, int v, int newW) {\n        if (!hasEdge(u, v)) return false;\n        adj[u][v] = newW;\n        if (!directed && u != v) adj[v][u] = newW;\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        adj[u].erase(v);\n        if (!directed && u != v) adj[v].erase(u);\n        return true;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> visited;\n        std::queue<int> q;\n        visited.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            const std::map<int, int>& nbrs = adj.at(u);\n            for (std::map<int, int>::const_iterator it = nbrs.begin(); it != nbrs.end(); ++it) {\n                if (visited.insert(it->first).second) q.push(it->first);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> visited;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!visited.insert(u).second) continue;\n            order.push_back(u);\n            const std::map<int, int>& nbrs = adj.at(u);\n            for (std::map<int, int>::const_reverse_iterator it = nbrs.rbegin(); it != nbrs.rend(); ++it) {\n                if (visited.find(it->first) == visited.end()) st.push(it->first);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        for (std::map<int, std::map<int, int> >::const_iterator vit = adj.begin(); vit != adj.end(); ++vit) {\n            std::cout << vit->first << \" -> \";\n            if (vit->second.empty()) {\n                std::cout << \"(none)\";\n            } else {\n                bool first = true;\n                for (std::map<int, int>::const_iterator eit = vit->second.begin(); eit != vit->second.end(); ++eit) {\n                    if (!first) std::cout << \", \";\n                    std::cout << eit->first << \"(w=\" << eit->second << \")\";\n                    first = false;\n                }\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& name, const std::vector<int>& v) {\n    std::cout << name << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial STL graph:\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35, w=9) & deleteVertex(20):\\n\";\n    g.display();\n    printVec(\"DFS(10)\", g.dfs(10));\n    return 0;\n}\n",
    "stlOutput": "Initial STL graph:\n10 -> 20(w=4), 30(w=2)\n20 -> 10(w=4), 40(w=5)\n30 -> 10(w=2), 40(w=1), 50(w=7)\n40 -> 20(w=5), 30(w=1)\n50 -> 30(w=7)\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter update(30->35, w=9) & deleteVertex(20):\n10 -> 35(w=9)\n35 -> 10(w=9), 40(w=1), 50(w=7)\n40 -> 35(w=1)\n50 -> 35(w=7)\nDFS(10): 10 35 40 50",
    "stlHighlights": [
      {
        "aspect": "Sorted Deterministic Storage",
        "detail": "`std::map` keeps vertices and neighbor lists sorted automatically, giving deterministic prints and traversals without extra sorting steps."
      },
      {
        "aspect": "O(log V + log deg) Edge Lookup",
        "detail": "`adj[u].find(v)` avoids scanning long neighbor lists when vertices have high degree."
      },
      {
        "aspect": "Zero Manual Memory Management",
        "detail": "Deleting a vertex or edge uses `erase()`, freeing internal tree nodes automatically with full RAII safety."
      },
      {
        "aspect": "Trade-off vs Vector-of-Vectors",
        "detail": "For competitive programming with vertices `0..N-1`, `std::vector<std::vector<std::pair<int,int>>>` is dramatically faster due to cache locality and zero tree-node overhead."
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
        "why": "Empty graph initializes in O(1); adding V vertices and E edges allocates one node per vertex and 1–2 nodes per edge."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`addVertex` scans labels for duplicates in O(V) (O(1) avg with hash map); `addEdge` checks endpoint existence and duplicate edge."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "`findVertex` scans V labels; reachability search (BFS/DFS) explores up to all V vertices and E edges."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Checking `hasEdge(u, v)` scans `u`'s adjacency list (O(1) in an Adjacency Matrix or O(log deg) in `std::map`)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(deg(u) + V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`updateVertex` edits the label once located; `updateEdgeWeight` finds and mutates the target `AdjNode` weight."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` scans `deg(u) + deg(v)`; `deleteVertex` must scan all remaining adjacency lists to purge incoming edges."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS and DFS visit every reachable vertex once and examine every incident edge (plus neighbor sorting in this deterministic demo)."
      }
    ],
    "note": "Complexities above assume our general Adjacency List implementation. For fixed dense graphs, an **Adjacency Matrix** reduces `hasEdge` / `updateEdgeWeight` to `O(1)` at the cost of `O(V^2)` space. Note that calling `std::sort` on neighbor lists inside the demo's BFS/DFS adds `O(deg log deg)` per vertex strictly for deterministic output."
  },
  "practicalUses": {
    "realWorld": [
      "Mapping and GPS routing apps computing fastest paths between intersections",
      "Social networking platforms modeling friendships, follows, and mutual connections",
      "E-commerce recommendation systems linking users, products, and purchase events",
      "Supply chain and airline scheduling networks optimizing hubs and transfers"
    ],
    "programming": [
      "Dependency resolution in package managers (npm, pip, apt, Cargo)",
      "Garbage collection mark-and-sweep over object reference graphs",
      "Build systems (Make, Bazel, CMake) ordering compilation targets",
      "State machines and workflow orchestration engines"
    ],
    "competitive": [
      "Most contest graph problems assume 0-indexed or 1-indexed vertices using `vector<vector<int>>`",
      "Identifying whether the problem is directed/undirected, weighted/unweighted, cyclic/acyclic before choosing the algorithm",
      "Multi-source BFS, connected components, bipartiteness checking, and cycle detection"
    ],
    "interviews": [
      "Clone Graph (deep copying a graph with cycles using a hash map)",
      "Modeling implicit graphs (2D grids, word ladders, lock states) as vertices and edges",
      "Explaining trade-offs between Adjacency Matrix, Adjacency List, and Edge List"
    ],
    "algorithms": [
      "Breadth-First Search (BFS) and Depth-First Search (DFS)",
      "Dijkstra's, Bellman-Ford, and Floyd-Warshall shortest paths",
      "Kruskal's and Prim's Minimum Spanning Tree (MST)",
      "Topological Sort (Kahn's & DFS), Tarjan's SCC, and Union-Find (DSU)"
    ],
    "problems": [
      "LeetCode 133 — Clone Graph",
      "LeetCode 200 — Number of Islands (implicit grid graph)",
      "LeetCode 547 — Number of Provinces",
      "LeetCode 797 — All Paths From Source to Target",
      "LeetCode 1971 — Find if Path Exists in Graph"
    ]
  }
});
