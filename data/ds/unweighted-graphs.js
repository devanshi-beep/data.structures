window.DSA_REGISTER_DS({
  "id": "unweighted-graphs",
  "num": 40,
  "category": "D",
  "title": "Unweighted Graphs",
  "shortDesc": "Graphs whose edges carry no weights — representing pure binary connectivity where every edge counts as 1 step and BFS yields optimal shortest paths.",
  "parentRelationship": "A **type of Graph** (#36) classified by edge cost. Contrasts with **Weighted Graphs** (#39). Can be **Directed** (#37) or **Undirected** (#38), and stored as an **Adjacency List** (#42), **Adjacency Matrix** (#41, ideal for `bool`/bitset), or **Edge List** (#43).",
  "tags": [
    "Binary Connectivity",
    "Hop Count",
    "BFS Shortest Path",
    "Minimum Overhead",
    "Graph Type"
  ],
  "intro": {
    "what": "An **Unweighted Graph** is a graph `G = (V, E)` where edges store **only presence/absence** — no cost, distance, or weight attribute. Equivalently, every edge can be viewed as having an implicit uniform weight of `1`.",
    "purpose": "To represent pure relationships (connected vs not connected) with minimal memory footprint and linear-time shortest-path discovery via BFS.",
    "whyDeveloped": "Many problems care only whether entities are linked and how many hops separate them — dropping edge weights shrinks node memory and eliminates the `O(log V)` priority-queue cost of Dijkstra.",
    "problemSolved": "Answers reachability, minimum-hop shortest paths, degrees of separation, connectivity, and topological ordering in strict `O(V + E)` linear time.",
    "whereUsed": [
      "Social network 'degrees of separation' (LinkedIn 1st/2nd/3rd connections)",
      "Word ladder transformations and puzzle state-space solvers (Rubik's cube, sliding tile)",
      "Unweighted maze / 2D grid shortest-path solving",
      "Dependency graphs, web link connectivity, and peer-to-peer hop counting"
    ],
    "whenToUse": [
      "All edges represent equal steps, hops, or pure yes/no relationships",
      "You need guaranteed shortest path in `O(V + E)` without Dijkstra overhead",
      "You want compact adjacency storage (even a bitset per row in a dense matrix!)"
    ],
    "whenToAvoid": [
      "Edges have unequal real-world costs, distances, or capacities — use a Weighted Graph (#39)"
    ]
  },
  "internalWorking": {
    "overview": "Each edge entry stores **only the destination index** (`Node{toIdx, next}`). No weight field exists, so every `addEdge` inserts pure connectivity, and there is no `updateEdgeWeight` operation.",
    "memoryLayout": "Compact `Node{toIdx, next}` list nodes (often half the size of weighted nodes). In an unweighted Adjacency Matrix, each cell needs only 1 bit (`std::bitset` or `bool`), slashing space by 32x compared to `int` matrices.",
    "organization": "Because every edge has identical cost `1`, a FIFO **queue** inside BFS visits vertices in strictly non-decreasing distance order (`dist = 0, 1, 2, ...`). The **first time** BFS discovers vertex `v` is mathematically guaranteed to be its shortest path from `src`.",
    "accessMechanism": "Checking `hasEdge(u, v)` scans `u`'s list in `O(deg(u))`. Reconstructing the shortest path records `parent[v] = u` during BFS and walks backwards from `dst` to `src`.",
    "properties": [
      "Implicit uniform cost: every edge represents exactly `1` hop.",
      "BFS solves Single-Source Shortest Path (SSSP) in strict **`O(V + E)`** — strictly faster than Dijkstra's `O((V + E) log V)`.",
      "Multi-source BFS (pushing all starting nodes at distance 0 simultaneously) finds nearest distance to *any* source in `O(V + E)`.",
      "For **unweighted directed** graphs with no cycles (DAG), DP over topological order also finds shortest and longest paths in `O(V + E)`.",
      "No `updateEdgeWeight` operation exists because edges have no weight."
    ],
    "allocation": "One `Node{toIdx, next}` per edge (directed) or two per edge (undirected). Zero extra memory for cost/weight metadata.",
    "pointersRefs": "Standard linked-list adjacency pointers (`Node* next`) paired with index-based `toIdx`.",
    "diagram": "Unweighted Graph (all edges = 1 hop):\n        10\n       /  \\\n     20    30\n      |     |\n     40 -- 50\n\nBFS Layers from 10 (FIFO queue guarantees shortest hops):\n  Layer 0 (0 hops):  10\n  Layer 1 (1 hop):   20, 30\n  Layer 2 (2 hops):  40, 50  --> Shortest(10->50): 10 -> 30 -> 50 (2 hops)"
  },
  "crud": {
    "create": {
      "summary": "Add vertices and connect them with pure unweighted edges.",
      "details": [
        "`addVertex(label)`: appends a vertex with an empty neighbor list.",
        "`addEdge(u, v)`: inserts `toIdx(v)` into `u`'s list (and symmetrically into `v` if undirected)."
      ]
    },
    "read": {
      "summary": "Verify edge existence, traverse with BFS/DFS, or compute exact minimum-hop shortest paths with `shortestPathBFS`.",
      "details": [
        "`shortestPathBFS(src, dst, outPath)`: returns minimum hop count and reconstructs the actual path via the `parent` array."
      ]
    },
    "update": {
      "summary": "Relabel an existing vertex (there are no edge weights to update).",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: renames the vertex label in place while preserving every neighbor link."
      ]
    },
    "deleteOp": {
      "summary": "Remove an edge or delete a vertex along with every incident edge.",
      "details": [
        "`removeEdge(u, v)`: removes the binary link from `u` (and `v` if undirected).",
        "`deleteVertex(label)`: frees the vertex's list, strips all incoming references, and shifts indices `> idx`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "UnweightedGraph g(false)",
        "state": "V = {}, E = {}"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20),(10,30),(20,40),(30,50),(40,50)",
        "state": "10:[20,30] 20:[10,40] 30:[10,50] 40:[20,50] 50:[30,40]"
      },
      {
        "step": "3. Read & BFS Shortest Path",
        "operation": "bfs(10), dfs(10), shortestPathBFS(10, 50)",
        "state": "BFS: 10 20 30 40 50 | DFS: 10 20 40 50 30 | Path: 10->30->50 (2 hops)"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35)",
        "state": "10:[20,35] 35:[10,50] ..."
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10,20); deleteVertex(20)",
        "state": "Edges (10,20),(20,40) removed; graph is now path 10-35-50-40"
      },
      {
        "step": "6. Final",
        "operation": "shortestPathBFS(10, 40)",
        "state": "3 hops via 10 -> 35 -> 50 -> 40"
      }
    ],
    "specialCases": {
      "summary": "Even simple unweighted graphs have key algorithmic subtleties around DFS vs BFS shortest paths and unreachable targets.",
      "limitations": [
        {
          "title": "DFS Does NOT Find Shortest Paths",
          "explanation": "DFS dives blindly down one branch and may reach `dst` via a long detour (e.g., 4 hops) before exploring a 1-hop direct neighbor.",
          "workaround": "Always use **BFS** (FIFO queue) for minimum-hop shortest paths in unweighted graphs.",
          "complexity": "O(V + E)"
        },
        {
          "title": "Unreachable Target Handling",
          "explanation": "If `dst` lies in a different connected component (or is unreachable along directed edges), `dist[dst]` stays `-1`.",
          "workaround": "Check `if (dist[dst] == -1) return -1;` before following `parent[]` pointers.",
          "complexity": "O(1)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass UnweightedGraph {\n    struct Node {\n        int toIdx;\n        Node* next;\n        Node(int t, Node* n) : toIdx(t), next(n) {}\n    };\n\n    struct Vertex {\n        int label;\n        Node* head;\n        Vertex(int l) : label(l), head(nullptr) {}\n    };\n\n    bool directed;\n    std::vector<Vertex> vertices;\n\n    int indexOf(int label) const {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (vertices[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static bool contains(Node* head, int targetIdx) {\n        while (head != nullptr) {\n            if (head->toIdx == targetIdx) return true;\n            head = head->next;\n        }\n        return false;\n    }\n\n    static bool unlink(Node*& head, int targetIdx) {\n        Node* prev = nullptr;\n        Node* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeList(Node*& head) {\n        while (head != nullptr) {\n            Node* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    std::vector<int> sortedNbrs(int u) const {\n        std::vector<int> nbrs;\n        Node* curr = vertices[u].head;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toIdx);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        return nbrs;\n    }\n\npublic:\n    explicit UnweightedGraph(bool isDirected = false) : directed(isDirected) {}\n\n    ~UnweightedGraph() {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            freeList(vertices[i].head);\n        }\n    }\n\n    UnweightedGraph(const UnweightedGraph&) = delete;\n    UnweightedGraph& operator=(const UnweightedGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        vertices.push_back(Vertex(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        vertices[idx].label = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n        freeList(vertices[idx].head);\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            unlink(vertices[i].head, idx);\n            Node* curr = vertices[i].head;\n            while (curr != nullptr) {\n                if (curr->toIdx > idx) curr->toIdx -= 1;\n                curr = curr->next;\n            }\n        }\n        vertices.erase(vertices.begin() + idx);\n        return true;\n    }\n\n    // --- Unweighted Edge CRUD (pure binary connection) ---\n    bool addEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        if (contains(vertices[ui].head, vi)) return false;\n        vertices[ui].head = new Node(vi, vertices[ui].head);\n        if (!directed && ui != vi) {\n            vertices[vi].head = new Node(ui, vertices[vi].head);\n        }\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return contains(vertices[ui].head, vi);\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        bool ok = unlink(vertices[ui].head, vi);\n        if (ok && !directed && ui != vi) unlink(vertices[vi].head, ui);\n        return ok;\n    }\n\n    // --- Traversals & Exact Shortest Path (minimum edge hops) ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vertices.size(), false);\n        std::queue<int> q;\n        vis[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNbrs(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!vis[nbrs[i]]) {\n                    vis[nbrs[i]] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vertices.size(), false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (vis[u]) continue;\n            vis[u] = true;\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNbrs(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    int shortestPathBFS(int srcLabel, int dstLabel, std::vector<int>& outPath) const {\n        outPath.clear();\n        int src = indexOf(srcLabel);\n        int dst = indexOf(dstLabel);\n        if (src == -1 || dst == -1) return -1;\n\n        std::vector<int> dist(vertices.size(), -1);\n        std::vector<int> parent(vertices.size(), -1);\n        std::queue<int> q;\n        dist[src] = 0;\n        q.push(src);\n\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            if (u == dst) break;\n            std::vector<int> nbrs = sortedNbrs(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                int v = nbrs[i];\n                if (dist[v] == -1) {\n                    dist[v] = dist[u] + 1;\n                    parent[v] = u;\n                    q.push(v);\n                }\n            }\n        }\n        if (dist[dst] == -1) return -1;\n        for (int curr = dst; curr != -1; curr = parent[curr]) {\n            outPath.push_back(vertices[curr].label);\n        }\n        std::reverse(outPath.begin(), outPath.end());\n        return dist[dst];\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << vertices[u].label << \" -> \";\n            std::vector<int> nbrs = sortedNbrs(u);\n            if (nbrs.empty()) std::cout << \"(none)\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << vertices[nbrs[j]].label;\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    UnweightedGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n\n    g.addEdge(10, 20);\n    g.addEdge(10, 30);\n    g.addEdge(20, 40);\n    g.addEdge(30, 50);\n    g.addEdge(40, 50);\n\n    std::cout << \"Initial unweighted graph:\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    std::vector<int> path;\n    int hops = g.shortestPathBFS(10, 50, path);\n    std::cout << \"Shortest hops(10 -> 50) = \" << hops << \" | \";\n    printVec(\"Path\", path);\n\n    g.updateVertex(30, 35);\n    g.removeEdge(10, 20);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter updateVertex(30->35), removeEdge(10,20) & deleteVertex(20):\\n\";\n    g.display();\n\n    hops = g.shortestPathBFS(10, 40, path);\n    std::cout << \"Shortest hops(10 -> 40) = \" << hops << \" | \";\n    printVec(\"Path\", path);\n    return 0;\n}\n",
    "scratchOutput": "Initial unweighted graph:\n10 -> 20, 30\n20 -> 10, 40\n30 -> 10, 50\n40 -> 20, 50\n50 -> 30, 40\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 50 30\nShortest hops(10 -> 50) = 2 | Path: 10 30 50\n\nAfter updateVertex(30->35), removeEdge(10,20) & deleteVertex(20):\n10 -> 35\n35 -> 10, 50\n40 -> 50\n50 -> 35, 40\nShortest hops(10 -> 40) = 3 | Path: 10 35 50 40",
    "codeSections": [
      {
        "title": "Minimal Node Struct",
        "explanation": "Contains only `toIdx` and `next` — no weight field — illustrating the leanest adjacency-list memory footprint."
      },
      {
        "title": "shortestPathBFS with Path Reconstruction",
        "explanation": "Tracks `dist[]` (initialized to `-1`) and `parent[]` to return both the exact hop count and the full vertex sequence from `src` to `dst`."
      },
      {
        "title": "Full Vertex & Edge CRUD",
        "explanation": "Supports adding, checking, relabeling, and deleting vertices/edges cleanly with index adjustment on `deleteVertex`."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::set<int>>",
    "stlNote": "For unweighted graphs with arbitrary labels, `std::map<int, std::set<int>>` gives sorted deterministic traversal and automatic edge deduplication. In contests with `0..N-1` vertices, use `std::vector<std::vector<int>>`.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <queue>\n#include <set>\n#include <stack>\n#include <vector>\n\nclass STLUnweightedGraph {\n    bool directed;\n    std::map<int, std::set<int> > adj;\n\npublic:\n    explicit STLUnweightedGraph(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int v) {\n        return adj.insert(std::make_pair(v, std::set<int>())).second;\n    }\n\n    bool findVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::set<int> oldNbrs = adj[oldV];\n        adj.erase(oldV);\n        std::set<int> newSet;\n        for (std::set<int>::const_iterator it = oldNbrs.begin(); it != oldNbrs.end(); ++it) {\n            int x = (*it == oldV) ? newV : *it;\n            newSet.insert(x);\n            if (!directed && x != newV) {\n                adj[x].erase(oldV);\n                adj[x].insert(newV);\n            }\n        }\n        adj[newV] = newSet;\n        if (directed) {\n            for (std::map<int, std::set<int> >::iterator it = adj.begin(); it != adj.end(); ++it) {\n                if (it->first != newV && it->second.erase(oldV) > 0) it->second.insert(newV);\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::map<int, std::set<int> >::iterator it = adj.find(v);\n        if (it == adj.end()) return false;\n        adj.erase(it);\n        for (std::map<int, std::set<int> >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {\n            vit->second.erase(v);\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v) {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        bool added = adj[u].insert(v).second;\n        if (added && !directed && u != v) adj[v].insert(u);\n        return added;\n    }\n\n    bool hasEdge(int u, int v) const {\n        std::map<int, std::set<int> >::const_iterator it = adj.find(u);\n        return it != adj.end() && it->second.find(v) != it->second.end();\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        adj[u].erase(v);\n        if (!directed && u != v) adj[v].erase(u);\n        return true;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            const std::set<int>& nbrs = adj.at(u);\n            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {\n                if (vis.insert(*nit).second) q.push(*nit);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            const std::set<int>& nbrs = adj.at(u);\n            for (std::set<int>::const_reverse_iterator rit = nbrs.rbegin(); rit != nbrs.rend(); ++rit) {\n                if (vis.find(*rit) == vis.end()) st.push(*rit);\n            }\n        }\n        return order;\n    }\n\n    std::map<int, int> shortestDistancesBFS(int src) const {\n        std::map<int, int> dist;\n        if (!findVertex(src)) return dist;\n        std::queue<int> q;\n        dist[src] = 0;\n        q.push(src);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            const std::set<int>& nbrs = adj.at(u);\n            for (std::set<int>::const_iterator nit = nbrs.begin(); nit != nbrs.end(); ++nit) {\n                if (dist.find(*nit) == dist.end()) {\n                    dist[*nit] = dist[u] + 1;\n                    q.push(*nit);\n                }\n            }\n        }\n        return dist;\n    }\n\n    void display() const {\n        for (std::map<int, std::set<int> >::const_iterator it = adj.begin(); it != adj.end(); ++it) {\n            std::cout << it->first << \" -> \";\n            if (it->second.empty()) std::cout << \"(none)\";\n            bool first = true;\n            for (std::set<int>::const_iterator nit = it->second.begin(); nit != it->second.end(); ++nit) {\n                if (!first) std::cout << \", \";\n                std::cout << *nit;\n                first = false;\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nint main() {\n    STLUnweightedGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20);\n    g.addEdge(10, 30);\n    g.addEdge(20, 40);\n    g.addEdge(30, 50);\n    g.addEdge(40, 50);\n\n    std::cout << \"Initial STL unweighted graph:\\n\";\n    g.display();\n\n    std::map<int, int> dist = g.shortestDistancesBFS(10);\n    std::cout << \"BFS distances from 10: \";\n    for (std::map<int, int>::const_iterator it = dist.begin(); it != dist.end(); ++it) {\n        std::cout << it->first << \":\" << it->second << \" \";\n    }\n    std::cout << \"\\n\";\n\n    g.updateVertex(30, 35);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35) & deleteVertex(20):\\n\";\n    g.display();\n    return 0;\n}\n",
    "stlOutput": "Initial STL unweighted graph:\n10 -> 20, 30\n20 -> 10, 40\n30 -> 10, 50\n40 -> 20, 50\n50 -> 30, 40\nBFS distances from 10: 10:0 20:1 30:1 40:2 50:2 \n\nAfter update(30->35) & deleteVertex(20):\n10 -> 35\n35 -> 10, 50\n40 -> 50\n50 -> 35, 40",
    "stlHighlights": [
      {
        "aspect": "Shortest Distances Map",
        "detail": "`shortestDistancesBFS` uses `dist.find(nbr) == dist.end()` simultaneously as both the visited check and distance store."
      },
      {
        "aspect": "No Weight Overhead",
        "detail": "Plain `int` neighbor entries maximize cache density compared to `std::pair<int, int>`."
      },
      {
        "aspect": "Bitset Matrix Option",
        "detail": "For dense unweighted graphs, `std::vector<std::bitset<N>>` enables `O(V / 64)` transitive closure and common-neighbor intersections via bitwise `&`."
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
        "why": "Minimal edge nodes without weight fields."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Uniqueness scan for vertex labels (O(1) avg with hash map); edge insert prepends node."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS finds exact minimum-hop shortest path in linear O(V + E) time."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans `u`'s list (O(1) with a `bool`/bitset Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Only vertex relabeling applies; there are no edge weights to update."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` unlinks node(s); `deleteVertex` removes all incident references."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits each reachable vertex and edge once."
      }
    ],
    "note": "Always prefer **BFS** over Dijkstra for unweighted graphs — both give the exact same shortest path, but BFS saves the `O(log V)` priority-queue factor."
  },
  "practicalUses": {
    "realWorld": [
      "Social network degrees of separation (1st, 2nd, 3rd connections)",
      "Maze solving, robotics grid step-counting, and puzzle solvers",
      "Counting minimum web clicks or flight layovers between two endpoints"
    ],
    "programming": [
      "Dependency reachability and garbage collection object tracing",
      "Unit-cost state-space search in AI and automated testing"
    ],
    "competitive": [
      "Standard BFS, multi-source BFS (rotting oranges / nearest exit), and bidirectional BFS",
      "Bipartiteness checking, connected components, and cycle detection"
    ],
    "interviews": [
      "Word Ladder (shortest transformation sequence = unweighted BFS)",
      "Rotting Oranges / 01 Matrix (multi-source BFS)",
      "Shortest Path in Binary Matrix (8-directional grid BFS)"
    ],
    "algorithms": [
      "Breadth-First Search (BFS) & Multi-Source BFS",
      "Bidirectional BFS (cuts search space exponentially on huge graphs)",
      "Depth-First Search (DFS) & Topological Sort"
    ],
    "problems": [
      "LeetCode 127 — Word Ladder",
      "LeetCode 994 — Rotting Oranges",
      "LeetCode 542 — 01 Matrix",
      "LeetCode 1091 — Shortest Path in Binary Matrix",
      "LeetCode 752 — Open the Lock"
    ]
  }
});
