window.DSA_REGISTER_DS({
  "id": "adjacency-list",
  "num": 42,
  "category": "D",
  "title": "Adjacency List",
  "shortDesc": "The default space-efficient O(V + E) graph representation mapping each vertex to a list of its actual neighbors — ideal for sparse graphs and BFS/DFS/Dijkstra.",
  "parentRelationship": "One of the three core **Graph Representations** (alongside **Adjacency Matrix** #41 and **Edge List** #43) used to store any **Graph** (#36). Strongly preferred for **Sparse Graphs** (#46) and nearly all real-world and competitive programming graphs.",
  "tags": [
    "Graph Representation",
    "O(V + E) Space",
    "Sparse Default",
    "Neighbor Iteration",
    "BFS / DFS / Dijkstra"
  ],
  "intro": {
    "what": "An **Adjacency List** stores an array, vector, or hash map indexed by vertex `u`, where entry `u` holds a dynamic list (linked list or `std::vector`) containing **only the actual neighbors** of `u` (and edge weights if weighted).",
    "purpose": "To store graphs in memory strictly proportional to existing vertices and edges (`O(V + E)`), while iterating over a vertex's neighbors in optimal `O(deg(u))` time.",
    "whyDeveloped": "Real-world graphs (road maps, social networks, the web) are overwhelmingly sparse — each node connects to only a handful of other nodes out of millions. Storing `V^2` empty matrix slots is impossible at scale.",
    "problemSolved": "Eliminates wasted empty slots, handles millions of vertices and edges effortlessly, supports parallel edges natively, and makes BFS, DFS, Topological Sort, and Dijkstra optimal.",
    "whereUsed": [
      "Default representation for almost every competitive programming graph problem (`vector<vector<int>>`)",
      "Large-scale social networks, road maps, and web graphs (billions of vertices, low average degree)",
      "BFS, DFS, Dijkstra, Prim, Kahn's Topological Sort, and Tarjan's SCC",
      "Dependency resolution and call graphs in compilers"
    ],
    "whenToUse": [
      "Graph is **sparse** (`E << V^2`) — the vast majority of practical graphs",
      "Algorithms frequently iterate over `for (auto v : adj[u])`",
      "Dynamic vertex additions and deletions happen frequently",
      "Parallel edges (multiedges) need to be represented naturally"
    ],
    "whenToAvoid": [
      "Graph is **very dense** (`E ≈ V^2`) and you need constant `O(1)` `hasEdge(u, v)` lookups — use an **Adjacency Matrix** (#41)",
      "Algorithm exclusively sorts/iterates all global edges (e.g., Kruskal's MST, Bellman-Ford) — an **Edge List** (#43) is simpler and faster"
    ]
  },
  "internalWorking": {
    "overview": "Each vertex owns a bucket `{label, head}` pointing to a chain of `AdjNode{toLabel, weight, next}` records. In STL practice, `std::vector` replaces the linked list for dramatically better CPU cache locality, and `std::unordered_map` maps arbitrary vertex labels in `O(1)` average time.",
    "memoryLayout": "From scratch: `V` contiguous bucket structs + `E` (directed) or `2E` (undirected) heap-allocated `AdjNode` nodes scattered across the heap. With `std::vector<std::vector<int>>`: each vertex's neighbors sit contiguously in memory, turning neighbor loops into blazing-fast sequential reads.",
    "organization": "Notice the design contrast vs #36: here each `AdjNode` stores **`toLabel` directly** rather than `toIdx`. That means `deleteVertex` does **not** need to shift integer indices in every list, while `updateVertex` rewrites matching `toLabel` values.",
    "accessMechanism": "Adding a new edge prepends to `head` in `O(1)` (once vertex lookup and duplicate check finish). Finding all neighbors walks only `deg(u)` nodes. Checking `hasEdge(u, v)` scans `u`'s chain in `O(deg(u))`.",
    "properties": [
      "Space complexity is optimal: **`O(V + E)`** (specifically `O(V + 2E)` for undirected graphs).",
      "Iterating over all edges across all vertices takes exact **`O(V + E)`** time.",
      "Supports **multigraphs** (parallel edges) and **self-loops** cleanly.",
      "Using `std::vector` buckets instead of linked lists gives ~5–10× faster real-world traversal due to cache locality.",
      "Using `std::set` or `std::unordered_set` per vertex upgrades `hasEdge(u, v)` from `O(deg(u))` to `O(log deg)` or `O(1)` avg."
    ],
    "allocation": "Grows incrementally with each added vertex and edge — zero pre-allocated `V^2` waste.",
    "pointersRefs": "Raw `AdjNode* next` pointers form singly linked lists per bucket; destructor calls `freeChain` on every bucket. Because edges hold `toLabel` (not `Bucket*`), `std::vector<Bucket>` reallocation never invalidates edges!",
    "diagram": "Undirected Weighted Graph (V = 5, E = 5):\n  (10,20,4), (10,30,2), (20,40,5), (30,40,1), (30,50,7)\n\nBucket Table          Linked Edge Chains (only real edges stored!)\n  [10] --------> 30(2) -> 20(4) -> null\n  [20] --------> 40(5) -> 10(4) -> null\n  [30] --------> 50(7) -> 40(1) -> 10(2) -> null\n  [40] --------> 30(1) -> 20(5) -> null\n  [50] --------> 30(7) -> null\n\nOnly 10 AdjNodes allocated instead of 25 matrix cells (and for V=10^5, E=10^5:\n200K nodes vs 10 BILLION matrix cells!)"
  },
  "crud": {
    "create": {
      "summary": "Create a bucket for each vertex and prepend `AdjNode` records for each edge.",
      "details": [
        "`addVertex(label)`: appends `{label, nullptr}` to `buckets`.",
        "`addEdge(u, v, w)`: prepends `AdjNode{v, w, head}` to `u` (and `{u, w, head}` to `v` if undirected)."
      ]
    },
    "read": {
      "summary": "Inspect vertex buckets, check edge membership by scanning `u`'s chain, and traverse optimally in `O(V + E)`.",
      "details": [
        "`hasEdge(u, v)`: walks only `u`'s neighbor list (`O(deg(u))`).",
        "`bfs` / `dfs`: inspect only real incident edges."
      ]
    },
    "update": {
      "summary": "Rename a vertex across buckets & edge labels, or update an edge's weight.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates `buckets[idx].label` and replaces `oldLabel` inside any `AdjNode` referencing it.",
        "`updateEdgeWeight(u, v, newWeight)`: mutates the weight node in `u`'s list (and `v`'s mirror list if undirected)."
      ]
    },
    "deleteOp": {
      "summary": "Unlink a single edge or delete a vertex bucket and purge all references to its label.",
      "details": [
        "`removeEdge(u, v)`: unlinks and deletes the `AdjNode` from `u` (and `v` if undirected).",
        "`deleteVertex(label)`: frees the vertex's chain, unlinks `label` from every other bucket, and erases the bucket."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "AdjacencyListGraph g(false)",
        "state": "buckets = []"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "5 buckets, 10 AdjNodes total"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "bfs(10), dfs(10)",
        "state": "BFS: 10 20 30 40 50 | DFS: 10 20 40 30 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "[10]->20(4),35(9) | [35]->10(9),40(1),50(7)"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10, 20); deleteVertex(20)",
        "state": "Bucket [20] freed; refs to 20 removed from [10] & [40]"
      },
      {
        "step": "6. Final",
        "operation": "dfs(10)",
        "state": "4 buckets [10,35,40,50], 6 AdjNodes | DFS(10): 10 35 40 50"
      }
    ],
    "specialCases": {
      "summary": "Adjacency Lists excel at sparse traversal, with minor trade-offs on edge-existence queries and linked-list pointer locality.",
      "limitations": [
        {
          "title": "O(deg(u)) Edge Existence Lookup",
          "explanation": "For a 'hub' vertex connected to nearly all other vertices (like a celebrity account), `hasEdge(u, v)` scans up to `O(V)` entries.",
          "workaround": "Use `std::unordered_set` / `std::set` per bucket, or switch to an Adjacency Matrix for dense graphs.",
          "complexity": "O(1) avg / O(log deg)"
        },
        {
          "title": "Linked List Cache Misses",
          "explanation": "Heap-allocated `AdjNode` objects scatter across RAM, causing pointer-chasing cache misses during tight BFS/Dijkstra loops.",
          "workaround": "Use `std::vector<std::vector<pair<int, int>>>` (or a Compressed Sparse Row / forward-star array) in performance-critical C++.",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass AdjacencyListGraph {\n    struct AdjNode {\n        int toLabel;\n        int weight;\n        AdjNode* next;\n        AdjNode(int t, int w, AdjNode* n) : toLabel(t), weight(w), next(n) {}\n    };\n\n    struct Bucket {\n        int label;\n        AdjNode* head;\n        Bucket(int l) : label(l), head(nullptr) {}\n    };\n\n    bool directed;\n    std::vector<Bucket> buckets;\n\n    int findBucket(int label) const {\n        for (std::size_t i = 0; i < buckets.size(); ++i) {\n            if (buckets[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static AdjNode* findEdge(AdjNode* head, int toLabel) {\n        while (head != nullptr) {\n            if (head->toLabel == toLabel) return head;\n            head = head->next;\n        }\n        return nullptr;\n    }\n\n    static bool unlinkEdge(AdjNode*& head, int toLabel) {\n        AdjNode* prev = nullptr;\n        AdjNode* curr = head;\n        while (curr != nullptr) {\n            if (curr->toLabel == toLabel) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeChain(AdjNode*& head) {\n        while (head != nullptr) {\n            AdjNode* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    std::vector<int> sortedNeighbors(int bucketIdx) const {\n        std::vector<int> nbrs;\n        AdjNode* curr = buckets[bucketIdx].head;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toLabel);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end());\n        return nbrs;\n    }\n\npublic:\n    explicit AdjacencyListGraph(bool isDirected = false) : directed(isDirected) {}\n\n    ~AdjacencyListGraph() {\n        for (std::size_t i = 0; i < buckets.size(); ++i) {\n            freeChain(buckets[i].head);\n        }\n    }\n\n    AdjacencyListGraph(const AdjacencyListGraph&) = delete;\n    AdjacencyListGraph& operator=(const AdjacencyListGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (findBucket(label) != -1) return false;\n        buckets.push_back(Bucket(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return findBucket(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = findBucket(oldLabel);\n        if (idx == -1 || findBucket(newLabel) != -1) return false;\n        buckets[idx].label = newLabel;\n        // Rewrite toLabel references inside every adjacency chain\n        for (std::size_t i = 0; i < buckets.size(); ++i) {\n            AdjNode* curr = buckets[i].head;\n            while (curr != nullptr) {\n                if (curr->toLabel == oldLabel) curr->toLabel = newLabel;\n                curr = curr->next;\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = findBucket(label);\n        if (idx == -1) return false;\n        freeChain(buckets[idx].head);\n        for (std::size_t i = 0; i < buckets.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            unlinkEdge(buckets[i].head, label);\n        }\n        buckets.erase(buckets.begin() + idx);\n        return true;\n    }\n\n    // --- Edge CRUD ---\n    bool addEdge(int u, int v, int weight = 1) {\n        int ui = findBucket(u);\n        int vi = findBucket(v);\n        if (ui == -1 || vi == -1) return false;\n        if (findEdge(buckets[ui].head, v) != nullptr) return false;\n        buckets[ui].head = new AdjNode(v, weight, buckets[ui].head);\n        if (!directed && u != v) {\n            buckets[vi].head = new AdjNode(u, weight, buckets[vi].head);\n        }\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = findBucket(u);\n        if (ui == -1) return false;\n        return findEdge(buckets[ui].head, v) != nullptr;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newWeight) {\n        int ui = findBucket(u);\n        int vi = findBucket(v);\n        if (ui == -1 || vi == -1) return false;\n        AdjNode* e = findEdge(buckets[ui].head, v);\n        if (e == nullptr) return false;\n        e->weight = newWeight;\n        if (!directed && u != v) {\n            AdjNode* rev = findEdge(buckets[vi].head, u);\n            if (rev != nullptr) rev->weight = newWeight;\n        }\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = findBucket(u);\n        int vi = findBucket(v);\n        if (ui == -1 || vi == -1) return false;\n        bool ok = unlinkEdge(buckets[ui].head, v);\n        if (ok && !directed && u != v) unlinkEdge(buckets[vi].head, u);\n        return ok;\n    }\n\n    // --- O(V + E) Traversals ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = findBucket(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(buckets.size(), false);\n        std::queue<int> q;\n        vis[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int ui = q.front();\n            q.pop();\n            order.push_back(buckets[ui].label);\n            std::vector<int> nbrs = sortedNeighbors(ui);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                int vi = findBucket(nbrs[i]);\n                if (vi != -1 && !vis[vi]) {\n                    vis[vi] = true;\n                    q.push(vi);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = findBucket(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(buckets.size(), false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int ui = st.top();\n            st.pop();\n            if (vis[ui]) continue;\n            vis[ui] = true;\n            order.push_back(buckets[ui].label);\n            std::vector<int> nbrs = sortedNeighbors(ui);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                int vi = findBucket(nbrs[i - 1]);\n                if (vi != -1 && !vis[vi]) st.push(vi);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < buckets.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return buckets[a].label < buckets[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << \"[\" << buckets[u].label << \"] -> \";\n            std::vector<std::pair<int, int> > nbrs;\n            AdjNode* curr = buckets[u].head;\n            while (curr != nullptr) {\n                nbrs.push_back(std::make_pair(curr->toLabel, curr->weight));\n                curr = curr->next;\n            }\n            std::sort(nbrs.begin(), nbrs.end());\n            if (nbrs.empty()) std::cout << \"null\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                std::cout << nbrs[j].first << \"(\" << nbrs[j].second << \") -> \";\n            }\n            if (!nbrs.empty()) std::cout << \"null\";\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    AdjacencyListGraph g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial adjacency list:\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    std::cout << \"\\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\\n\";\n    g.display();\n\n    g.removeEdge(10, 20);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter removeEdge(10,20) & deleteVertex(20):\\n\";\n    g.display();\n    printVec(\"DFS(10)\", g.dfs(10));\n    return 0;\n}\n",
    "scratchOutput": "Initial adjacency list:\n[10] -> 20(4) -> 30(2) -> null\n[20] -> 10(4) -> 40(5) -> null\n[30] -> 10(2) -> 40(1) -> 50(7) -> null\n[40] -> 20(5) -> 30(1) -> null\n[50] -> 30(7) -> null\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter updateVertex(30->35) & updateEdgeWeight(10,35->9):\n[10] -> 20(4) -> 35(9) -> null\n[20] -> 10(4) -> 40(5) -> null\n[35] -> 10(9) -> 40(1) -> 50(7) -> null\n[40] -> 20(5) -> 35(1) -> null\n[50] -> 35(7) -> null\n\nAfter removeEdge(10,20) & deleteVertex(20):\n[10] -> 35(9) -> null\n[35] -> 10(9) -> 40(1) -> 50(7) -> null\n[40] -> 35(1) -> null\n[50] -> 35(7) -> null\nDFS(10): 10 35 40 50",
    "codeSections": [
      {
        "title": "Bucket Table + Linked AdjNode Chains",
        "explanation": "Manually implements classic textbook adjacency lists: a dynamic array of vertex buckets where each bucket heads a singly linked list of edges."
      },
      {
        "title": "Label-Based Edges vs Index-Based Edges",
        "explanation": "Storing `toLabel` directly avoids index-shifting bugs when `deleteVertex` erases a bucket; `updateVertex` rewrites matching `toLabel` values cleanly."
      },
      {
        "title": "RAII Cleanup",
        "explanation": "The destructor frees every linked chain via `freeChain`, guaranteeing zero memory leaks."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map<int, std::vector<std::pair<int, int>>>",
    "stlNote": "The go-to dynamic Adjacency List in C++17 for arbitrary vertex IDs! When vertices are contiguous `0..N-1`, simplify to `std::vector<std::vector<std::pair<int, int>>>` for peak speed.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <set>\n#include <stack>\n#include <unordered_map>\n#include <vector>\n\nclass STLAdjacencyList {\n    bool directed;\n    std::unordered_map<int, std::vector<std::pair<int, int> > > adj; // label -> [(nbr, weight)]\n\n    std::vector<std::pair<int, int> > sortedNbrs(int u) const {\n        std::vector<std::pair<int, int> > res = adj.at(u);\n        std::sort(res.begin(), res.end());\n        return res;\n    }\n\npublic:\n    explicit STLAdjacencyList(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int v) {\n        return adj.insert(std::make_pair(v, std::vector<std::pair<int, int> >())).second;\n    }\n\n    bool findVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::vector<std::pair<int, int> > list = adj[oldV];\n        adj.erase(oldV);\n        for (std::size_t i = 0; i < list.size(); ++i) {\n            if (list[i].first == oldV) list[i].first = newV;\n        }\n        adj[newV] = list;\n        for (std::unordered_map<int, std::vector<std::pair<int, int> > >::iterator it = adj.begin(); it != adj.end(); ++it) {\n            if (it->first == newV) continue;\n            for (std::size_t i = 0; i < it->second.size(); ++i) {\n                if (it->second[i].first == oldV) it->second[i].first = newV;\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::unordered_map<int, std::vector<std::pair<int, int> > >::iterator it = adj.find(v);\n        if (it == adj.end()) return false;\n        adj.erase(it);\n        for (std::unordered_map<int, std::vector<std::pair<int, int> > >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {\n            std::vector<std::pair<int, int> >& vec = vit->second;\n            vec.erase(std::remove_if(vec.begin(), vec.end(),\n                [v](const std::pair<int, int>& p) { return p.first == v; }), vec.end());\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v, int w = 1) {\n        if (!findVertex(u) || !findVertex(v) || hasEdge(u, v)) return false;\n        adj[u].push_back(std::make_pair(v, w));\n        if (!directed && u != v) adj[v].push_back(std::make_pair(u, w));\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        if (!findVertex(u)) return false;\n        const std::vector<std::pair<int, int> >& vec = adj.at(u);\n        for (std::size_t i = 0; i < vec.size(); ++i) {\n            if (vec[i].first == v) return true;\n        }\n        return false;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newW) {\n        if (!hasEdge(u, v)) return false;\n        for (std::size_t i = 0; i < adj[u].size(); ++i) {\n            if (adj[u][i].first == v) { adj[u][i].second = newW; break; }\n        }\n        if (!directed && u != v) {\n            for (std::size_t i = 0; i < adj[v].size(); ++i) {\n                if (adj[v][i].first == u) { adj[v][i].second = newW; break; }\n            }\n        }\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        std::vector<std::pair<int, int> >& vu = adj[u];\n        vu.erase(std::remove_if(vu.begin(), vu.end(),\n            [v](const std::pair<int, int>& p) { return p.first == v; }), vu.end());\n        if (!directed && u != v) {\n            std::vector<std::pair<int, int> >& vv = adj[v];\n            vv.erase(std::remove_if(vv.begin(), vv.end(),\n                [u](const std::pair<int, int>& p) { return p.first == u; }), vv.end());\n        }\n        return true;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (vis.insert(nbrs[i].first).second) q.push(nbrs[i].first);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (vis.find(nbrs[i - 1].first) == vis.end()) st.push(nbrs[i - 1].first);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> keys;\n        for (std::unordered_map<int, std::vector<std::pair<int, int> > >::const_iterator it = adj.begin(); it != adj.end(); ++it) {\n            keys.push_back(it->first);\n        }\n        std::sort(keys.begin(), keys.end());\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            int u = keys[i];\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);\n            std::cout << \"[\" << u << \"] -> \";\n            if (nbrs.empty()) std::cout << \"(empty)\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j].first << \"(\" << nbrs[j].second << \")\";\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLAdjacencyList g(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) g.addVertex(vals[i]);\n    g.addEdge(10, 20, 4);\n    g.addEdge(10, 30, 2);\n    g.addEdge(20, 40, 5);\n    g.addEdge(30, 40, 1);\n    g.addEdge(30, 50, 7);\n\n    std::cout << \"Initial STL adjacency list:\\n\";\n    g.display();\n    printVec(\"BFS(10)\", g.bfs(10));\n    printVec(\"DFS(10)\", g.dfs(10));\n\n    g.updateVertex(30, 35);\n    g.updateEdgeWeight(10, 35, 9);\n    g.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35, w=9) & deleteVertex(20):\\n\";\n    g.display();\n    return 0;\n}\n",
    "stlOutput": "Initial STL adjacency list:\n[10] -> 20(4), 30(2)\n[20] -> 10(4), 40(5)\n[30] -> 10(2), 40(1), 50(7)\n[40] -> 20(5), 30(1)\n[50] -> 30(7)\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 30 50\n\nAfter update(30->35, w=9) & deleteVertex(20):\n[10] -> 35(9)\n[35] -> 10(9), 40(1), 50(7)\n[40] -> 35(1)\n[50] -> 35(7)",
    "stlHighlights": [
      {
        "aspect": "O(1) Avg Vertex Lookup",
        "detail": "`unordered_map` maps sparse IDs (like user IDs or `10, 20, 30, 40, 50`) without allocating wasted empty indices."
      },
      {
        "aspect": "Cache-Friendly Neighbor Vectors",
        "detail": "`std::vector<std::pair<int, int>>` stores neighbors contiguously, making BFS/DFS/Dijkstra dramatically faster than linked lists."
      },
      {
        "aspect": "Deterministic Printing",
        "detail": "Since `unordered_map` has unspecified key order, `display()` sorts keys and neighbor pairs before output."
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
        "why": "Stores only existing vertices and edges — optimal for sparse graphs."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) STL / O(V) raw",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Bucket prepend is O(1); raw label lookup scans buckets while `unordered_map` is O(1) average."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits only actual neighbors of reachable vertices."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans `u`'s neighbor list (vs O(1) in Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`updateEdgeWeight` scans `deg(u)`; label-based `updateVertex` sweeps lists to rename `toLabel`."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` unlinks node(s); `deleteVertex` removes all incoming references across buckets."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "Optimal graph traversal complexity — never wastes time scanning non-edges."
      }
    ],
    "note": "In real systems and contests, **Adjacency List** (`vector<vector<...>>` or `unordered_map<K, vector<...>>`) is the **default choice 90%+ of the time**. Only reach for Adjacency Matrix or Edge List when the algorithm specifically benefits from them."
  },
  "practicalUses": {
    "realWorld": [
      "Social network friend/follower graphs",
      "Road maps, transit systems, and flight graphs",
      "Web crawler link graphs and DNS/network topologies"
    ],
    "programming": [
      "Compiler dependency graphs, module loaders, and garbage collectors",
      "General-purpose graph libraries (Boost Graph, NetworkX uses dict-of-dicts/lists)"
    ],
    "competitive": [
      "Standard representation for BFS, DFS, Dijkstra, Prim, Kahn's Algo, Tarjan's SCC, LCA, Tree DP"
    ],
    "interviews": [
      "Almost every interview graph problem either gives an edge list you convert to an Adjacency List, or passes a ready-made Adjacency List"
    ],
    "algorithms": [
      "BFS & DFS (`O(V + E)`)",
      "Dijkstra's Shortest Path (`O((V + E) log V)`)",
      "Prim's MST, Kahn's Topo Sort, Kosaraju/Tarjan SCC"
    ],
    "problems": [
      "LeetCode 133 — Clone Graph",
      "LeetCode 207 — Course Schedule (convert edges -> adj list)",
      "LeetCode 743 — Network Delay Time",
      "LeetCode 797 — All Paths From Source to Target",
      "LeetCode 1319 — Number of Operations to Make Network Connected"
    ]
  }
});
