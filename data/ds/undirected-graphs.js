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
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass UndirectedGraph {\n    struct NeighborNode {\n        int toIdx;\n        NeighborNode* next;\n        NeighborNode(int t, NeighborNode* n) : toIdx(t), next(n) {}\n    };\n\n    struct Vertex {\n        int label;\n        NeighborNode* head;\n        Vertex(int l) : label(l), head(nullptr) {}\n    };\n\n    std::vector<Vertex> vertices;\n\n    int indexOf(int label) const {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (vertices[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static bool contains(NeighborNode* head, int targetIdx) {\n        while (head != nullptr) {\n            if (head->toIdx == targetIdx) return true;\n            head = head->next;\n        }\n        return false;\n    }\n\n    static bool unlink(NeighborNode*& head, int targetIdx) {\n        NeighborNode* prev = nullptr;\n        NeighborNode* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeList(NeighborNode*& head) {\n        while (head != nullptr) {\n            NeighborNode* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    std::vector<int> sortedNeighbors(int u) const {\n        std::vector<int> nbrs;\n        NeighborNode* curr = vertices[u].head;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toIdx);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        return nbrs;\n    }\n\npublic:\n    UndirectedGraph() {}\n\n    ~UndirectedGraph() {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            freeList(vertices[i].head);\n        }\n    }\n\n    UndirectedGraph(const UndirectedGraph&) = delete;\n    UndirectedGraph& operator=(const UndirectedGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        vertices.push_back(Vertex(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        vertices[idx].label = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n\n        // Every neighbor of idx has a symmetric edge back to idx -> unlink those!\n        NeighborNode* curr = vertices[idx].head;\n        while (curr != nullptr) {\n            if (curr->toIdx != idx) {\n                unlink(vertices[curr->toIdx].head, idx);\n            }\n            curr = curr->next;\n        }\n        freeList(vertices[idx].head);\n\n        // Shift indices > idx down by 1 in remaining lists\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            NeighborNode* p = vertices[i].head;\n            while (p != nullptr) {\n                if (p->toIdx > idx) p->toIdx -= 1;\n                p = p->next;\n            }\n        }\n\n        vertices.erase(vertices.begin() + idx);\n        return true;\n    }\n\n    // --- Symmetric Edge CRUD ({u, v}) ---\n    bool addEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        if (contains(vertices[ui].head, vi)) return false;\n\n        vertices[ui].head = new NeighborNode(vi, vertices[ui].head);\n        if (ui != vi) {\n            vertices[vi].head = new NeighborNode(ui, vertices[vi].head);\n        }\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return contains(vertices[ui].head, vi);\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        bool ok = unlink(vertices[ui].head, vi);\n        if (ok && ui != vi) unlink(vertices[vi].head, ui);\n        return ok;\n    }\n\n    int degree(int label) const {\n        int idx = indexOf(label);\n        if (idx == -1) return -1;\n        int deg = 0;\n        NeighborNode* curr = vertices[idx].head;\n        while (curr != nullptr) {\n            deg += (curr->toIdx == idx) ? 2 : 1; // self-loop contributes 2 by Handshaking Lemma\n            curr = curr->next;\n        }\n        return deg;\n    }\n\n    int countComponents() const {\n        std::vector<bool> visited(vertices.size(), false);\n        int components = 0;\n        for (std::size_t s = 0; s < vertices.size(); ++s) {\n            if (visited[s]) continue;\n            ++components;\n            std::queue<int> q;\n            visited[s] = true;\n            q.push(static_cast<int>(s));\n            while (!q.empty()) {\n                int u = q.front();\n                q.pop();\n                NeighborNode* curr = vertices[u].head;\n                while (curr != nullptr) {\n                    if (!visited[curr->toIdx]) {\n                        visited[curr->toIdx] = true;\n                        q.push(curr->toIdx);\n                    }\n                    curr = curr->next;\n                }\n            }\n        }\n        return components;\n    }\n\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> visited(vertices.size(), false);\n        std::queue<int> q;\n        visited[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighbors(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!visited[nbrs[i]]) {\n                    visited[nbrs[i]] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> visited(vertices.size(), false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (visited[u]) continue;\n            visited[u] = true;\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighbors(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!visited[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << vertices[u].label << \" (deg=\" << degree(vertices[u].label) << \") -- \";\n            std::vector<int> nbrs = sortedNeighbors(u);\n            if (nbrs.empty()) {\n                std::cout << \"(isolated)\";\n            } else {\n                for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                    if (j > 0) std::cout << \", \";\n                    std::cout << vertices[nbrs[j]].label;\n                }\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    UndirectedGraph ug;\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) ug.addVertex(vals[i]);\n\n    ug.addEdge(10, 20);\n    ug.addEdge(10, 30);\n    ug.addEdge(20, 40);\n    ug.addEdge(30, 40);\n    ug.addEdge(20, 50);\n\n    std::cout << \"Initial undirected graph (components=\" << ug.countComponents() << \"):\\n\";\n    ug.display();\n\n    std::cout << \"hasEdge(10, 20): \" << (ug.hasEdge(10, 20) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"hasEdge(20, 10): \" << (ug.hasEdge(20, 10) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", ug.bfs(10));\n    printVec(\"DFS(10)\", ug.dfs(10));\n\n    ug.updateVertex(30, 35);\n    std::cout << \"\\nAfter updateVertex(30->35):\\n\";\n    ug.display();\n\n    ug.deleteVertex(20); // isolates 50 -> components becomes 2!\n    std::cout << \"\\nAfter deleteVertex(20) (components=\" << ug.countComponents() << \"):\\n\";\n    ug.display();\n    printVec(\"BFS(10)\", ug.bfs(10));\n    return 0;\n}\n",
    "scratchOutput": "Initial undirected graph (components=1):\n10 (deg=2) -- 20, 30\n20 (deg=3) -- 10, 40, 50\n30 (deg=2) -- 10, 40\n40 (deg=2) -- 20, 30\n50 (deg=1) -- 20\nhasEdge(10, 20): true\nhasEdge(20, 10): true\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter updateVertex(30->35):\n10 (deg=2) -- 20, 35\n20 (deg=3) -- 10, 40, 50\n35 (deg=2) -- 10, 40\n40 (deg=2) -- 20, 35\n50 (deg=1) -- 20\n\nAfter deleteVertex(20) (components=2):\n10 (deg=1) -- 35\n35 (deg=2) -- 10, 40\n40 (deg=1) -- 35\n50 (deg=0) -- (isolated)\nBFS(10): 10 35 40",
    "codeSections": [
      {
        "title": "Symmetric NeighborNode Lists",
        "explanation": "`addEdge(u, v)` mirrors the edge into both `u` and `v`'s linked lists while inserting a self-loop only once to avoid duplicates."
      },
      {
        "title": "Smart Symmetric Cleanup in deleteVertex",
        "explanation": "Because every edge is mirrored, `deleteVertex` only unlinks neighbors listed in `vertices[idx].head` before shifting indices above `idx`."
      },
      {
        "title": "Handshaking Degree & Connected Components",
        "explanation": "`degree` adds 2 for self-loops (matching `sum(deg) = 2E`). `countComponents` demonstrates iterating across all vertices to catch isolated nodes like vertex `50` after deletion of `20`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map<int, std::set<int>>",
    "stlNote": "Pairing `unordered_map` with `std::set<int>` automatically prevents duplicate edges, keeps every neighbor list sorted for deterministic traversals, and gives `O(log deg)` edge checks and deletions.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <set>\n#include <stack>\n#include <unordered_map>\n#include <vector>\n\nclass STLUndirectedGraph {\n    std::unordered_map<int, std::set<int> > adj; // sorted unique neighbors\n\npublic:\n    bool addVertex(int v) {\n        return adj.insert(std::make_pair(v, std::set<int>())).second;\n    }\n\n    bool findVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::set<int> nbrs = adj[oldV];\n        adj.erase(oldV);\n        std::set<int> newSet;\n        for (std::set<int>::const_iterator it = nbrs.begin(); it != nbrs.end(); ++it) {\n            int x = *it;\n            if (x == oldV) {\n                newSet.insert(newV);\n            } else {\n                newSet.insert(x);\n                adj[x].erase(oldV);\n                adj[x].insert(newV);\n            }\n        }\n        adj[newV] = newSet;\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::unordered_map<int, std::set<int> >::iterator it = adj.find(v);\n        if (it == adj.end()) return false;\n        for (std::set<int>::const_iterator nit = it->second.begin(); nit != it->second.end(); ++nit) {\n            if (*nit != v) adj[*nit].erase(v);\n        }\n        adj.erase(it);\n        return true;\n    }\n\n    bool addEdge(int u, int v) {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        bool added = adj[u].insert(v).second;\n        if (added && u != v) adj[v].insert(u);\n        return added;\n    }\n\n    bool hasEdge(int u, int v) const {\n        std::unordered_map<int, std::set<int> >::const_iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        return it->second.find(v) != it->second.end();\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        adj[u].erase(v);\n        if (u != v) adj[v].erase(u);\n        return true;\n    }\n\n    int degree(int v) const {\n        if (!findVertex(v)) return -1;\n        int d = static_cast<int>(adj.at(v).size());\n        if (adj.at(v).find(v) != adj.at(v).end()) ++d;\n        return d;\n    }\n\n    int countComponents() const {\n        std::set<int> vis;\n        int comps = 0;\n        for (std::unordered_map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {\n            if (vis.find(it->first) != vis.end()) continue;\n            ++comps;\n            std::queue<int> q;\n            vis.insert(it->first);\n            q.push(it->first);\n            while (!q.empty()) {\n                int u = q.front();\n                q.pop();\n                const std::set<int>& nbrs = adj.at(u);\n                for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {\n                    if (vis.insert(*nit).second) q.push(*nit);\n                }\n            }\n        }\n        return comps;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            const std::set<int>& nbrs = adj.at(u);\n            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {\n                if (vis.insert(*nit).second) q.push(*nit);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            const std::set<int>& nbrs = adj.at(u);\n            for (std::set<int>::const_reverse_iterator rit = nbrs.rbegin(); rit != nbrs.rend(); ++rit) {\n                if (vis.find(*rit) == vis.end()) st.push(*rit);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> keys;\n        for (std::unordered_map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {\n            keys.push_back(it->first);\n        }\n        std::sort(keys.begin(), keys.end());\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            int u = keys[i];\n            std::cout << u << \" (deg=\" << degree(u) << \") -- \";\n            const std::set<int>& nbrs = adj.at(u);\n            if (nbrs.empty()) std::cout << \"(isolated)\";\n            bool first = true;\n            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {\n                if (!first) std::cout << \", \";\n                std::cout << *nit;\n                first = false;\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLUndirectedGraph ug;\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) ug.addVertex(vals[i]);\n    ug.addEdge(10, 20);\n    ug.addEdge(10, 30);\n    ug.addEdge(20, 40);\n    ug.addEdge(30, 40);\n    ug.addEdge(20, 50);\n\n    std::cout << \"Initial STL undirected graph (components=\" << ug.countComponents() << \"):\\n\";\n    ug.display();\n    printVec(\"BFS(10)\", ug.bfs(10));\n    printVec(\"DFS(10)\", ug.dfs(10));\n\n    ug.updateVertex(30, 35);\n    ug.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35) & deleteVertex(20) (components=\" << ug.countComponents() << \"):\\n\";\n    ug.display();\n    return 0;\n}\n",
    "stlOutput": "Initial STL undirected graph (components=1):\n10 (deg=2) -- 20, 30\n20 (deg=3) -- 10, 40, 50\n30 (deg=2) -- 10, 40\n40 (deg=2) -- 20, 30\n50 (deg=1) -- 20\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter update(30->35) & deleteVertex(20) (components=2):\n10 (deg=1) -- 35\n35 (deg=2) -- 10, 40\n40 (deg=1) -- 35\n50 (deg=0) -- (isolated)",
    "stlHighlights": [
      {
        "aspect": "Automatic Deduplication",
        "detail": "`adj[u].insert(v)` returns `pair<iterator, bool>` indicating whether the edge was newly added — no manual duplicate scan needed."
      },
      {
        "aspect": "Fast Symmetric Deletion",
        "detail": "`deleteVertex(v)` iterates only `adj[v]` and calls `adj[nbr].erase(v)` in `O(deg(v) * log deg)`."
      },
      {
        "aspect": "Sorted Neighbors",
        "detail": "`std::set` yields sorted BFS/DFS neighbor order natively without calling `std::sort`."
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
