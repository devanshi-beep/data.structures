window.DSA_REGISTER_DS({
  "id": "weighted-graphs",
  "num": 39,
  "category": "D",
  "title": "Weighted Graphs",
  "shortDesc": "Graphs in which every edge carries a numeric cost, distance, latency, or capacity used to optimize paths, flows, and spanning trees.",
  "parentRelationship": "A **type of Graph** (#36) classified by edge cost. Contrasts with **Unweighted Graphs** (#40). Can be either **Directed** (#37) or **Undirected** (#38), and stored as a weighted **Adjacency List** (#42), **Adjacency Matrix** (#41), or **Edge List** (#43).",
  "tags": [
    "Edge Weights",
    "Cost / Distance",
    "Dijkstra",
    "MST",
    "Graph Type"
  ],
  "intro": {
    "what": "A **Weighted Graph** is a graph `G = (V, E, w)` where a function `w : E -> R` assigns a numeric **weight** (cost, length, latency, bandwidth, probability, or capacity) to every edge.",
    "purpose": "To model real-world connections that are not all equal — a 500 km flight differs from a 50 km road, and a 10 Gbps link differs from a 10 Mbps link.",
    "whyDeveloped": "Unweighted BFS only minimizes edge count (hops). Real optimization problems need to minimize total distance/cost, maximize throughput/capacity, or compute minimum-cost spanning networks.",
    "problemSolved": "Enables cost-aware optimization: shortest weighted paths (Dijkstra, Bellman-Ford, Floyd-Warshall), Minimum Spanning Trees (Kruskal, Prim), and Maximum Flow networks.",
    "whereUsed": [
      "GPS navigation minimizing travel time, toll cost, or fuel distance",
      "Network routing protocols (OSPF uses link-cost weights; BGP uses path metrics)",
      "Power grid, fiber cable, and pipeline planning (MST minimizes total material cost)",
      "Currency arbitrage detection (negative-weight cycles in log-rate graphs)",
      "Airline pricing, logistics delivery optimization, and game AI pathfinding (A*)"
    ],
    "whenToUse": [
      "Edges carry unequal distances, times, costs, capacities, or scores",
      "You need minimum-cost paths, maximum-capacity routes, or MST",
      "Edge weights change dynamically over time (e.g., live traffic updates)"
    ],
    "whenToAvoid": [
      "Every edge has identical cost — use an Unweighted Graph (#40) so BFS finds shortest paths in `O(V + E)` without priority-queue overhead"
    ]
  },
  "internalWorking": {
    "overview": "Each edge record pairs the destination vertex index with its numeric `weight`: `WEdge{toIdx, weight, next}` in an Adjacency List, `matrix[u][v] = weight` (with an `INF` sentinel for missing edges) in an Adjacency Matrix, or `Edge{u, v, w}` in an Edge List.",
    "memoryLayout": "Adds one integer (or floating-point) field per edge entry compared to an unweighted graph. In undirected weighted graphs, both symmetric entries MUST hold the exact same weight at all times.",
    "organization": "Crucial algorithmic distinction: **BFS ignores weights**, so it only computes minimum hops, not minimum cost! Non-negative weights use **Dijkstra** (`O((V + E) log V)`); negative weights require **Bellman-Ford** (`O(VE)`).",
    "accessMechanism": "`getEdgeWeight(u, v)` and `updateEdgeWeight(u, v, w)` search `u`'s list in `O(deg(u))` (or `O(1)` in an Adjacency Matrix). Dijkstra uses a min-heap `std::priority_queue` keyed by `(dist, vertex)`.",
    "properties": [
      "Weights can be integers or floats, positive, zero, or negative depending on the problem.",
      "**Zero-weight edges** break the naive `matrix[u][v] == 0` 'no edge' convention — always use an `INF` sentinel or explicit boolean flag.",
      "**Negative edges** invalidate Dijkstra's greedy invariant; use Bellman-Ford (which also detects negative cycles).",
      "For undirected weighted graphs, total graph weight is `sum(all adjacency entry weights) / 2` (assuming no self-loop quirk).",
      "All **updateEdgeWeight** calls on an undirected graph must update both directions (`u->v` and `v->u`)."
    ],
    "allocation": "Allocates `WEdge` structs (12–24 bytes depending on alignment/pointer width) per edge entry. Slightly larger than unweighted `Node` structs due to the `weight` field.",
    "pointersRefs": "Standard linked-list adjacency pointers (`WEdge* next`). Index-based `toIdx` prevents dangling pointers on `std::vector` growth.",
    "diagram": "Undirected Weighted Graph:\n    10 --[10]-- 20 --[4]-- 40 --[1]-- 50\n     \\         /          /\n     [2]     [3]        [8]\n       \\     /          /\n        30 ------------+\n\nWhy Weights Matter (10 -> 20):\n  Direct edge:      10 -> 20        (1 hop,  cost = 10)\n  Shortest path:    10 -> 30 -> 20  (2 hops, cost = 5!)\n  BFS stops at 1 hop (cost 10); Dijkstra picks 2 hops (cost 5).\n\nAdjacency List Entries:\n  10 -> 20[w=10], 30[w=2]\n  30 -> 10[w=2],  20[w=3], 40[w=8]"
  },
  "crud": {
    "create": {
      "summary": "Add vertices, then insert edges with explicit numeric weights.",
      "details": [
        "`addVertex(label)`: creates an empty weighted adjacency entry.",
        "`addEdge(u, v, weight)`: verifies both endpoints exist and edge is absent, then inserts `WEdge{toIdx, weight, next}` (mirrored if undirected)."
      ]
    },
    "read": {
      "summary": "Check edge presence, inspect exact edge weight, sum total weight, traverse with BFS/DFS, or compute weighted shortest paths with Dijkstra.",
      "details": [
        "`getEdgeWeight(u, v, outWeight)`: returns `true` and fills `outWeight` if the edge exists, safely supporting zero or negative weights.",
        "`dijkstra(src)`: finds minimum total cost from `src` to all reachable vertices (for non-negative weights)."
      ]
    },
    "update": {
      "summary": "Relabel a vertex or update an edge's weight dynamically (e.g., road traffic or latency spike).",
      "details": [
        "`updateEdgeWeight(u, v, newWeight)`: mutates the weight in `u`'s list (and `v`'s mirror list if undirected).",
        "In the demo, raising edge `(10, 35)` from `2` to `6` changes the shortest weighted path from `10->35->20` (cost 9) instead of 5."
      ]
    },
    "deleteOp": {
      "summary": "Remove a weighted edge or delete a vertex and all incident weighted edges.",
      "details": [
        "`removeEdge(u, v)`: unlinks the edge from `u` (and `v` if undirected).",
        "`deleteVertex(label)`: frees the vertex's list, unlinks all incoming edges, and shifts indices above `idx`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "WeightedGraph wg(false)",
        "state": "V = {}, E = {}, totalW = 0"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20,10),(10,30,2),(30,20,3),(20,40,4),(30,40,8),(40,50,1)",
        "state": "6 edges, totalW = 28"
      },
      {
        "step": "3. Read & Dijkstra",
        "operation": "weight(10,20), bfs(10), dfs(10), dijkstra(10)",
        "state": "w=10 | BFS: 10 20 30 40 50 | Dijkstra: 10:0, 20:5, 30:2, 40:9, 50:10"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 6)",
        "state": "Edge (10,35) weight 2->6 (totalW = 32)"
      },
      {
        "step": "5. Delete",
        "operation": "deleteVertex(20)",
        "state": "Edges (10,20),(35,20),(20,40) purged -> totalW = 15"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "10->35[6] | 35->10[6],40[8] | 40->35[8],50[1] | 50->40[1]"
      }
    ],
    "specialCases": {
      "summary": "Edge weights introduce subtle pitfalls around `0`/`INF` sentinels, integer overflow, and negative cycles.",
      "limitations": [
        {
          "title": "Dijkstra Fails on Negative Edge Weights",
          "explanation": "Once Dijkstra pops a vertex from the min-heap, it assumes no later path can be shorter — a negative edge breaks that assumption.",
          "workaround": "Use Bellman-Ford (`O(VE)`) or SPFA when negative weights can exist; check for negative cycles on the V-th relaxation pass.",
          "complexity": "O(V * E)"
        },
        {
          "title": "Zero-Weight Edge Ambiguity",
          "explanation": "In an Adjacency Matrix initialized to `0`, a genuine edge with `weight = 0` becomes indistinguishable from 'no edge'.",
          "workaround": "Use an explicit `INF` sentinel (e.g., `INT_MAX / 4`) or return `bool` from `getEdgeWeight(u, v, outWeight)`.",
          "complexity": "O(1)"
        },
        {
          "title": "Distance Integer Overflow",
          "explanation": "Adding edge weights to `INT_MAX` overflows to negative numbers; large sums of `10^9` weights overflow 32-bit `int`.",
          "workaround": "Use `long long` for distances and set `INF = 1e18` (or guard `if (dist[u] == INF) continue;`).",
          "complexity": "O(V) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <functional>\n#include <iostream>\n#include <limits>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass WeightedGraph {\n    struct WEdge {\n        int toIdx;\n        int weight;\n        WEdge* next;\n        WEdge(int t, int w, WEdge* n) : toIdx(t), weight(w), next(n) {}\n    };\n\n    struct Vertex {\n        int label;\n        WEdge* head;\n        Vertex(int l) : label(l), head(nullptr) {}\n    };\n\n    bool directed;\n    std::vector<Vertex> vertices;\n\n    int indexOf(int label) const {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (vertices[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static WEdge* findEdge(WEdge* head, int targetIdx) {\n        while (head != nullptr) {\n            if (head->toIdx == targetIdx) return head;\n            head = head->next;\n        }\n        return nullptr;\n    }\n\n    static bool unlinkEdge(WEdge*& head, int targetIdx) {\n        WEdge* prev = nullptr;\n        WEdge* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeList(WEdge*& head) {\n        while (head != nullptr) {\n            WEdge* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    std::vector<int> sortedNeighborIndices(int u) const {\n        std::vector<int> nbrs;\n        WEdge* curr = vertices[u].head;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toIdx);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        return nbrs;\n    }\n\npublic:\n    explicit WeightedGraph(bool isDirected = false) : directed(isDirected) {}\n\n    ~WeightedGraph() {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            freeList(vertices[i].head);\n        }\n    }\n\n    WeightedGraph(const WeightedGraph&) = delete;\n    WeightedGraph& operator=(const WeightedGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        vertices.push_back(Vertex(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        vertices[idx].label = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n        freeList(vertices[idx].head);\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            unlinkEdge(vertices[i].head, idx);\n            WEdge* curr = vertices[i].head;\n            while (curr != nullptr) {\n                if (curr->toIdx > idx) curr->toIdx -= 1;\n                curr = curr->next;\n            }\n        }\n        vertices.erase(vertices.begin() + idx);\n        return true;\n    }\n\n    // --- Weighted Edge CRUD ---\n    bool addEdge(int u, int v, int weight) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        if (findEdge(vertices[ui].head, vi) != nullptr) return false;\n        vertices[ui].head = new WEdge(vi, weight, vertices[ui].head);\n        if (!directed && ui != vi) {\n            vertices[vi].head = new WEdge(ui, weight, vertices[vi].head);\n        }\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        return findEdge(vertices[ui].head, vi) != nullptr;\n    }\n\n    bool getEdgeWeight(int u, int v, int& outWeight) const {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        WEdge* e = findEdge(vertices[ui].head, vi);\n        if (e == nullptr) return false;\n        outWeight = e->weight;\n        return true;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newWeight) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        WEdge* e = findEdge(vertices[ui].head, vi);\n        if (e == nullptr) return false;\n        e->weight = newWeight;\n        if (!directed && ui != vi) {\n            WEdge* rev = findEdge(vertices[vi].head, ui);\n            if (rev != nullptr) rev->weight = newWeight;\n        }\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        int ui = indexOf(u);\n        int vi = indexOf(v);\n        if (ui == -1 || vi == -1) return false;\n        bool ok = unlinkEdge(vertices[ui].head, vi);\n        if (ok && !directed && ui != vi) unlinkEdge(vertices[vi].head, ui);\n        return ok;\n    }\n\n    int totalWeight() const {\n        int sum = 0;\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            WEdge* curr = vertices[i].head;\n            while (curr != nullptr) {\n                sum += curr->weight;\n                curr = curr->next;\n            }\n        }\n        return directed ? sum : sum / 2;\n    }\n\n    // --- Traversals ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vertices.size(), false);\n        std::queue<int> q;\n        vis[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!vis[nbrs[i]]) {\n                    vis[nbrs[i]] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> vis(vertices.size(), false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (vis[u]) continue;\n            vis[u] = true;\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedNeighborIndices(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!vis[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    // Dijkstra shortest distances for non-negative edge weights\n    std::vector<std::pair<int, int> > dijkstra(int srcLabel) const {\n        std::vector<std::pair<int, int> > res;\n        int src = indexOf(srcLabel);\n        if (src == -1) return res;\n        const int INF = std::numeric_limits<int>::max() / 4;\n        std::vector<int> dist(vertices.size(), INF);\n        typedef std::pair<int, int> P; // (dist, idx)\n        std::priority_queue<P, std::vector<P>, std::greater<P> > pq;\n        dist[src] = 0;\n        pq.push(P(0, src));\n        while (!pq.empty()) {\n            P top = pq.top();\n            pq.pop();\n            if (top.first != dist[top.second]) continue;\n            WEdge* curr = vertices[top.second].head;\n            while (curr != nullptr) {\n                int nd = top.first + curr->weight;\n                if (nd < dist[curr->toIdx]) {\n                    dist[curr->toIdx] = nd;\n                    pq.push(P(nd, curr->toIdx));\n                }\n                curr = curr->next;\n            }\n        }\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            res.push_back(std::make_pair(vertices[i].label, dist[i]));\n        }\n        std::sort(res.begin(), res.end());\n        return res;\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << vertices[u].label << \" -> \";\n            std::vector<std::pair<int, int> > nbrs;\n            WEdge* curr = vertices[u].head;\n            while (curr != nullptr) {\n                nbrs.push_back(std::make_pair(vertices[curr->toIdx].label, curr->weight));\n                curr = curr->next;\n            }\n            std::sort(nbrs.begin(), nbrs.end());\n            if (nbrs.empty()) std::cout << \"(none)\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j].first << \"[w=\" << nbrs[j].second << \"]\";\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    WeightedGraph wg(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) wg.addVertex(vals[i]);\n\n    wg.addEdge(10, 20, 10);\n    wg.addEdge(10, 30, 2);\n    wg.addEdge(30, 20, 3);\n    wg.addEdge(20, 40, 4);\n    wg.addEdge(30, 40, 8);\n    wg.addEdge(40, 50, 1);\n\n    std::cout << \"Initial weighted graph (totalW=\" << wg.totalWeight() << \"):\\n\";\n    wg.display();\n\n    int w = 0;\n    if (wg.getEdgeWeight(10, 20, w)) std::cout << \"weight(10, 20) = \" << w << \"\\n\";\n    printVec(\"BFS(10)\", wg.bfs(10));\n    printVec(\"DFS(10)\", wg.dfs(10));\n\n    std::vector<std::pair<int, int> > dists = wg.dijkstra(10);\n    std::cout << \"Dijkstra(10): \";\n    for (std::size_t i = 0; i < dists.size(); ++i) {\n        if (i > 0) std::cout << \", \";\n        std::cout << dists[i].first << \":\" << dists[i].second;\n    }\n    std::cout << \"\\n\";\n\n    wg.updateVertex(30, 35);\n    wg.updateEdgeWeight(10, 35, 6); // changes shortest path from 10->20 (5 -> 9)!\n    std::cout << \"\\nAfter update(30->35) & updateEdgeWeight(10,35 -> 6):\\n\";\n    wg.display();\n\n    wg.deleteVertex(20);\n    std::cout << \"\\nAfter deleteVertex(20) (totalW=\" << wg.totalWeight() << \"):\\n\";\n    wg.display();\n    return 0;\n}\n",
    "scratchOutput": "Initial weighted graph (totalW=28):\n10 -> 20[w=10], 30[w=2]\n20 -> 10[w=10], 30[w=3], 40[w=4]\n30 -> 10[w=2], 20[w=3], 40[w=8]\n40 -> 20[w=4], 30[w=8], 50[w=1]\n50 -> 40[w=1]\nweight(10, 20) = 10\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 30 40 50\nDijkstra(10): 10:0, 20:5, 30:2, 40:9, 50:10\n\nAfter update(30->35) & updateEdgeWeight(10,35 -> 6):\n10 -> 20[w=10], 35[w=6]\n20 -> 10[w=10], 35[w=3], 40[w=4]\n35 -> 10[w=6], 20[w=3], 40[w=8]\n40 -> 20[w=4], 35[w=8], 50[w=1]\n50 -> 40[w=1]\n\nAfter deleteVertex(20) (totalW=15):\n10 -> 35[w=6]\n35 -> 10[w=6], 40[w=8]\n40 -> 35[w=8], 50[w=1]\n50 -> 40[w=1]",
    "codeSections": [
      {
        "title": "WEdge Struct with Explicit Weight",
        "explanation": "Stores `{toIdx, weight, next}` so every edge carries its cost directly in the adjacency chain."
      },
      {
        "title": "Safe Out-Parameter Weight Lookup",
        "explanation": "`getEdgeWeight(u, v, outWeight)` separates edge existence (`bool`) from edge cost (`int`), avoiding magic sentinel errors for `0` or negative weights."
      },
      {
        "title": "Included Dijkstra Shortest-Path Check",
        "explanation": "Demonstrates why weighted graphs need Dijkstra rather than BFS: path `10 -> 30 -> 20` (cost `2+3=5`) beats the direct edge `10 -> 20` (cost `10`)."
      },
      {
        "title": "Synchronized Weight Updates",
        "explanation": "`updateEdgeWeight` updates both mirrored `WEdge` nodes in undirected mode so total weight and shortest paths stay consistent."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::vector<std::pair<int, int>>>",
    "stlNote": "The classic competitive C++17 weighted graph idiom pairs each neighbor with its weight via `std::pair<int, int>` inside a `std::vector` (or `std::map` for arbitrary labels).",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <map>\n#include <queue>\n#include <set>\n#include <stack>\n#include <vector>\n\nclass STLWeightedGraph {\n    bool directed;\n    std::map<int, std::vector<std::pair<int, int> > > adj; // v -> [(neighbor, weight)]\n\n    std::vector<std::pair<int, int> > sortedNbrs(int u) const {\n        std::vector<std::pair<int, int> > nbrs = adj.at(u);\n        std::sort(nbrs.begin(), nbrs.end());\n        return nbrs;\n    }\n\npublic:\n    explicit STLWeightedGraph(bool isDirected = false) : directed(isDirected) {}\n\n    bool addVertex(int v) {\n        return adj.insert(std::make_pair(v, std::vector<std::pair<int, int> >())).second;\n    }\n\n    bool findVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::vector<std::pair<int, int> > list = adj[oldV];\n        adj.erase(oldV);\n        for (std::size_t i = 0; i < list.size(); ++i) {\n            if (list[i].first == oldV) list[i].first = newV;\n        }\n        adj[newV] = list;\n        for (std::map<int, std::vector<std::pair<int, int> > >::iterator it = adj.begin(); it != adj.end(); ++it) {\n            if (it->first == newV) continue;\n            for (std::size_t i = 0; i < it->second.size(); ++i) {\n                if (it->second[i].first == oldV) it->second[i].first = newV;\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::map<int, std::vector<std::pair<int, int> > >::iterator it = adj.find(v);\n        if (it == adj.end()) return false;\n        adj.erase(it);\n        for (std::map<int, std::vector<std::pair<int, int> > >::iterator vit = adj.begin(); vit != adj.end(); ++vit) {\n            std::vector<std::pair<int, int> >& vec = vit->second;\n            vec.erase(std::remove_if(vec.begin(), vec.end(),\n                [v](const std::pair<int, int>& p) { return p.first == v; }), vec.end());\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v, int w) {\n        if (!findVertex(u) || !findVertex(v) || hasEdge(u, v)) return false;\n        adj[u].push_back(std::make_pair(v, w));\n        if (!directed && u != v) adj[v].push_back(std::make_pair(u, w));\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        if (!findVertex(u)) return false;\n        const std::vector<std::pair<int, int> >& vec = adj.at(u);\n        for (std::size_t i = 0; i < vec.size(); ++i) {\n            if (vec[i].first == v) return true;\n        }\n        return false;\n    }\n\n    bool updateEdgeWeight(int u, int v, int newW) {\n        if (!hasEdge(u, v)) return false;\n        for (std::size_t i = 0; i < adj[u].size(); ++i) {\n            if (adj[u][i].first == v) { adj[u][i].second = newW; break; }\n        }\n        if (!directed && u != v) {\n            for (std::size_t i = 0; i < adj[v].size(); ++i) {\n                if (adj[v][i].first == u) { adj[v][i].second = newW; break; }\n            }\n        }\n        return true;\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        std::vector<std::pair<int, int> >& vu = adj[u];\n        vu.erase(std::remove_if(vu.begin(), vu.end(),\n            [v](const std::pair<int, int>& p) { return p.first == v; }), vu.end());\n        if (!directed && u != v) {\n            std::vector<std::pair<int, int> >& vv = adj[v];\n            vv.erase(std::remove_if(vv.begin(), vv.end(),\n                [u](const std::pair<int, int>& p) { return p.first == u; }), vv.end());\n        }\n        return true;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (vis.insert(nbrs[i].first).second) q.push(nbrs[i].first);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (vis.find(nbrs[i - 1].first) == vis.end()) st.push(nbrs[i - 1].first);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        for (std::map<int, std::vector<std::pair<int, int> > >::const_iterator it = adj.begin(); it != adj.end(); ++it) {\n            std::cout << it->first << \" -> \";\n            std::vector<std::pair<int, int> > nbrs = sortedNbrs(it->first);\n            if (nbrs.empty()) std::cout << \"(none)\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j].first << \"[w=\" << nbrs[j].second << \"]\";\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLWeightedGraph wg(false);\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) wg.addVertex(vals[i]);\n    wg.addEdge(10, 20, 10);\n    wg.addEdge(10, 30, 2);\n    wg.addEdge(30, 20, 3);\n    wg.addEdge(20, 40, 4);\n    wg.addEdge(30, 40, 8);\n    wg.addEdge(40, 50, 1);\n\n    std::cout << \"Initial STL weighted graph:\\n\";\n    wg.display();\n    printVec(\"BFS(10)\", wg.bfs(10));\n    printVec(\"DFS(10)\", wg.dfs(10));\n\n    wg.updateVertex(30, 35);\n    wg.updateEdgeWeight(10, 35, 6);\n    wg.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35, w=6) & deleteVertex(20):\\n\";\n    wg.display();\n    return 0;\n}\n",
    "stlOutput": "Initial STL weighted graph:\n10 -> 20[w=10], 30[w=2]\n20 -> 10[w=10], 30[w=3], 40[w=4]\n30 -> 10[w=2], 20[w=3], 40[w=8]\n40 -> 20[w=4], 30[w=8], 50[w=1]\n50 -> 40[w=1]\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 30 40 50\n\nAfter update(30->35, w=6) & deleteVertex(20):\n10 -> 35[w=6]\n35 -> 10[w=6], 40[w=8]\n40 -> 35[w=8], 50[w=1]\n50 -> 40[w=1]",
    "stlHighlights": [
      {
        "aspect": "Pair Convention",
        "detail": "`std::pair<int, int>` stores `(neighbor, weight)` in adjacency lists, while Dijkstra's min-heap reverses it to `(distance, vertex)` so default comparison orders by cost."
      },
      {
        "aspect": "Predicate-Based Removal",
        "detail": "`std::remove_if` with a lambda cleanly removes weighted edge pairs during `removeEdge` and `deleteVertex`."
      },
      {
        "aspect": "0-1 BFS Optimization",
        "detail": "If all weights are strictly `0` or `1`, use a `std::deque` instead of `std::priority_queue` for `O(V + E)` shortest paths!"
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
        "why": "Stores one weight value alongside each edge entry."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`addVertex` verifies uniqueness; `addEdge` checks duplicates and inserts weighted node(s)."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "Unweighted BFS/DFS is O(V + E); Dijkstra shortest-path search is O((V + E) log V)."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(deg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`getEdgeWeight(u, v)` scans `u`'s list (O(1) in a weighted Adjacency Matrix)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(deg(u) + deg(v))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`updateEdgeWeight` mutates both directions when undirected."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` scans endpoint list(s); `deleteVertex` cleans up all incident weighted edges."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits every reachable vertex and edge once; Dijkstra adds a log V priority-queue factor."
      }
    ],
    "note": "In competitive programming, `std::vector<std::vector<std::pair<int, int>>>` (for `0..N-1` vertices) runs Dijkstra in `O((V + E) log V)` with minimal constant factors. For negative edges, use Bellman-Ford (`O(V * E)`) with an **Edge List** (#43)."
  },
  "practicalUses": {
    "realWorld": [
      "Google Maps / Waze live-traffic shortest-time routing",
      "Telecom and ISP backbone routing minimizing latency and packet loss",
      "Designing minimum-cost road, rail, water, and fiber networks",
      "Airline freight and parcel logistics optimization"
    ],
    "programming": [
      "Weighted job scheduling and resource allocation optimization",
      "Game AI pathfinding (A* heuristic search on weighted navmeshes)",
      "Image seam carving and graph-cut segmentation"
    ],
    "competitive": [
      "Dijkstra (non-negative weights), 0-1 BFS (weights in {0, 1}), Bellman-Ford (negative weights)",
      "Floyd-Warshall (all-pairs shortest paths when `V <= 500`)",
      "Kruskal's & Prim's MST and state-space Dijkstra (node = `(vertex, state)`)"
    ],
    "interviews": [
      "Network Delay Time (classic Dijkstra)",
      "Cheapest Flights Within K Stops (Bellman-Ford / constrained BFS)",
      "Min Cost to Connect All Points (Prim's / Kruskal's MST)"
    ],
    "algorithms": [
      "Dijkstra's Algorithm & A* Search",
      "Bellman-Ford & SPFA (negative weights / cycles)",
      "Floyd-Warshall All-Pairs Shortest Path",
      "Kruskal's & Prim's Minimum Spanning Tree"
    ],
    "problems": [
      "LeetCode 743 — Network Delay Time",
      "LeetCode 787 — Cheapest Flights Within K Stops",
      "LeetCode 1584 — Min Cost to Connect All Points",
      "LeetCode 1631 — Path With Minimum Effort",
      "LeetCode 1514 — Path with Maximum Probability"
    ]
  }
});
