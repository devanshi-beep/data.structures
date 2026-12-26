window.DSA_REGISTER_DS({
  "id": "directed-graphs",
  "num": 37,
  "category": "D",
  "title": "Directed Graphs",
  "shortDesc": "Graphs whose edges are ordered pairs (u → v) with a strict one-way direction, modeling asymmetric relationships, flows, and dependencies.",
  "parentRelationship": "A **type of Graph** (#36) classified by edge direction. Contrasts with **Undirected Graphs** (#38). Can be **Weighted** (#39) or **Unweighted** (#40), and stored using an **Adjacency List** (#42), **Adjacency Matrix** (#41), or **Edge List** (#43). A directed graph with no cycles is a **DAG** (#44).",
  "tags": [
    "Digraph",
    "One-Way Edges",
    "In-Degree / Out-Degree",
    "Asymmetric",
    "Graph Type"
  ],
  "intro": {
    "what": "A **Directed Graph** (or **digraph**) is a graph `G = (V, E)` in which every edge is an **ordered pair** `(u, v)`, written `u -> v`. The existence of edge `u -> v` does **not** imply the reverse edge `v -> u` exists.",
    "purpose": "To capture asymmetric relationships where direction matters: who follows whom, which task precedes which, how web links navigate, or which direction traffic and money flow.",
    "whyDeveloped": "Undirected edges force symmetry, which breaks down whenever links are one-way (e.g., hyperlinks, prerequisites, call stacks, one-way streets). Directed graphs formalize orientation, introducing **in-degree**, **out-degree**, and **strong connectivity**.",
    "problemSolved": "Accurately models precedence constraints, asymmetric reachability, deadlock cycles, flow networks, and state transitions without conflating source and destination.",
    "whereUsed": [
      "Web hyperlink graphs (PageRank scores pages by incoming directed links)",
      "Social platforms with asymmetric following (X/Twitter, Instagram, GitHub)",
      "Task scheduling, course prerequisites, and compiler/build dependency graphs",
      "Control-flow graphs (CFGs), finite automata, and state transition diagrams",
      "Financial ledgers, payment flows, and supply-chain routing"
    ],
    "whenToUse": [
      "Relationship from A to B does not automatically mean B relates to A",
      "You need to distinguish incoming (`in-degree`) and outgoing (`out-degree`) connections",
      "Running topological sort, SCC analysis, max-flow, or PageRank",
      "Modeling one-way streets, citations, or causal dependencies"
    ],
    "whenToAvoid": [
      "Relationships are inherently symmetric (e.g., mutual friendships, two-way cables) — an Undirected Graph halves edge storage and avoids asymmetric bugs",
      "A cycle-free hierarchy with a single parent per node suffices — use a rooted tree"
    ]
  },
  "internalWorking": {
    "overview": "Each vertex stores only its **outgoing** edges (`outHead`). An edge `u -> v` allocates a single `OutEdge` node under `u`. Because incoming edges are not stored under `v`, finding `inDegree(v)` or cleaning up incoming edges on `deleteVertex(v)` scans all vertices unless you maintain a reverse (transpose) adjacency list.",
    "memoryLayout": "The `vertices` array holds `{label, outHead}` pairs. Every directed edge `u -> v` exists as exactly **one** `OutEdge{toIdx, weight, next}` node in `u`'s outgoing linked list.",
    "organization": "Sum of all `outDegree(v)` equals `sum of all inDegree(v) = |E|` (the Directed Handshaking Lemma). In an Adjacency Matrix, directed graphs are generally **asymmetric** (`A[u][v] != A[v][u]`).",
    "accessMechanism": "Checking `hasEdge(u, v)` and iterating outgoing neighbors only touch `u`'s list in `O(outDegree(u))`. Incoming queries scan all lists in `O(V + E)` unless a separate `inAdj` transpose structure is kept.",
    "properties": [
      "Edges are ordered pairs: `(u, v) != (v, u)`.",
      "Directed Handshaking Lemma: `sum(outDegree) = sum(inDegree) = E`.",
      "Maximum simple directed edges (no self-loops): `V * (V - 1)` — double that of undirected graphs.",
      "Reachability is asymmetric: `v` reachable from `u` does not mean `u` is reachable from `v`.",
      "Cycle detection requires **3-color DFS** (unvisited / in-stack / done), unlike undirected graphs where any non-parent visited node means a cycle.",
      "A **Strongly Connected Component (SCC)** is a maximal subset where every vertex can reach every other vertex via directed paths."
    ],
    "allocation": "One `OutEdge` heap allocation per directed edge (half the edge memory of an undirected adjacency list). All chains are released in the destructor and on `deleteVertex`.",
    "pointersRefs": "`OutEdge::next` links outgoing neighbors from one source vertex. Using integer `toIdx` keeps references valid across `std::vector` growth; `deleteVertex` decrements `toIdx > idx` after purging incoming links.",
    "diagram": "Directed Graph (one-way edges):\n    10 --(3)--> 20 --(2)--> 40 --(1)--> 50\n     |                       ^           |\n    (5)                     (4)         (6)\n     v                       |           v\n    30 ----------------------+ <---------+\n           (cycle: 30 -> 40 -> 50 -> 30)\n\nOutgoing Lists (each edge stored ONCE):\n10 [in=0, out=2] -> 20(3) -> 30(5) -> null\n20 [in=1, out=1] -> 40(2) -> null\n30 [in=2, out=1] -> 40(4) -> null\n40 [in=2, out=1] -> 50(1) -> null\n50 [in=1, out=1] -> 30(6) -> null\nNote: hasEdge(10, 20) == true, hasEdge(20, 10) == false"
  },
  "crud": {
    "create": {
      "summary": "Add vertices, then insert one-way directed edges `u -> v` without inserting the reverse edge.",
      "details": [
        "`addVertex(label)`: appends a new vertex with `outHead = nullptr` if label is unique.",
        "`addEdge(from, to, w)`: verifies both vertices exist and `from -> to` is absent, then inserts one `OutEdge` at `from`."
      ]
    },
    "read": {
      "summary": "Check edge direction strictly (`u -> v` differs from `v -> u`), query `inDegree`/`outDegree`, and traverse outgoing edges via BFS/DFS.",
      "details": [
        "`hasEdge(from, to)`: scans only `from`'s outgoing list.",
        "`outDegree(v)`: counts nodes in `v`'s outgoing list.",
        "`inDegree(v)`: scans all vertices' outgoing lists counting references to `v`.",
        "`bfs(start)` / `dfs(start)`: follow directed outgoing edges only, so upstream predecessors are not visited unless a back-path exists."
      ]
    },
    "update": {
      "summary": "Relabel a vertex or update a specific directed edge's weight without affecting the reverse direction.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates the label in place; all `toIdx` links remain valid automatically.",
        "`updateEdgeWeight(from, to, newWeight)`: mutates only edge `from -> to`; if `to -> from` also exists, its weight stays independent."
      ]
    },
    "deleteOp": {
      "summary": "Remove a directed edge `u -> v` or delete a vertex along with both its outgoing list and all incoming edges from other vertices.",
      "details": [
        "`removeEdge(from, to)`: removes only `from -> to`; reverse edge `to -> from` (if present) is untouched.",
        "`deleteVertex(label)`: frees `outHead`, scans every remaining vertex to remove incoming edges targeting `idx`, decrements `toIdx > idx`, and erases the vertex."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "DirectedGraph dg",
        "state": "V = {}, E = {}"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10->20,3),(10->30,5),(20->40,2),(30->40,4),(40->50,1),(50->30,6)",
        "state": "10->[20,30] 20->[40] 30->[40] 40->[50] 50->[30] (cycle 30->40->50->30)"
      },
      {
        "step": "3. Read & Traverse",
        "operation": "hasEdge(10,20), hasEdge(20,10), bfs(10), dfs(10)",
        "state": "true, false | BFS: 10 20 30 40 50 | DFS: 10 20 40 50 30"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 8)",
        "state": "10->[20(3),35(8)] 50->[35(6)] 35->[40(4)]"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(50, 35); deleteVertex(20)",
        "state": "10->[35(8)] 35->[40(4)] 40->[50(1)] 50->[] (edge 10->20 & 20->40 purged)"
      },
      {
        "step": "6. Final",
        "operation": "bfs(10)",
        "state": "V = {10,35,40,50}, E = 3 (now acyclic!) | BFS(10): 10 35 40 50"
      }
    ],
    "specialCases": {
      "summary": "Directed graphs require extra care for cycle detection, asymmetric queries, and incoming-edge maintenance.",
      "limitations": [
        {
          "title": "Slow In-Degree & Incoming Deletion",
          "explanation": "Storing only outgoing edges makes `inDegree(v)` and finding predecessors take `O(V + E)`.",
          "workaround": "Maintain a second reverse (transpose) adjacency list `inAdj` or track an `inDeg[]` counter array when frequent incoming queries are needed.",
          "complexity": "O(1) inDegree / O(V + E) space"
        },
        {
          "title": "Cycle Detection Pitfall (Visited != Cycle)",
          "explanation": "In a digraph, reaching an already-visited node does NOT always indicate a cycle (cross/forward edges like `10 -> 20 -> 40` and `10 -> 30 -> 40` are acyclic!).",
          "workaround": "Track a 3-state array (`0=unvisited, 1=visiting/on-stack, 2=done`) or use Kahn's in-degree algorithm.",
          "complexity": "O(V + E)"
        },
        {
          "title": "Reversing the Graph (Transpose)",
          "explanation": "Algorithms like Kosaraju's SCC need every edge reversed (`u -> v` becomes `v -> u`).",
          "workaround": "Build a second `DirectedGraph` inserting `(v, u)` for every edge `(u, v)` in `O(V + E)`.",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <stack>\n#include <vector>\n\nclass DirectedGraph {\n    struct OutEdge {\n        int toIdx;\n        int weight;\n        OutEdge* next;\n        OutEdge(int t, int w, OutEdge* n) : toIdx(t), weight(w), next(n) {}\n    };\n\n    struct Vertex {\n        int label;\n        OutEdge* outHead;\n        Vertex(int l) : label(l), outHead(nullptr) {}\n    };\n\n    std::vector<Vertex> vertices;\n\n    int indexOf(int label) const {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (vertices[i].label == label) return static_cast<int>(i);\n        }\n        return -1;\n    }\n\n    static OutEdge* findEdge(OutEdge* head, int targetIdx) {\n        while (head != nullptr) {\n            if (head->toIdx == targetIdx) return head;\n            head = head->next;\n        }\n        return nullptr;\n    }\n\n    static bool eraseEdge(OutEdge*& head, int targetIdx) {\n        OutEdge* prev = nullptr;\n        OutEdge* curr = head;\n        while (curr != nullptr) {\n            if (curr->toIdx == targetIdx) {\n                if (prev == nullptr) head = curr->next;\n                else prev->next = curr->next;\n                delete curr;\n                return true;\n            }\n            prev = curr;\n            curr = curr->next;\n        }\n        return false;\n    }\n\n    static void freeList(OutEdge*& head) {\n        while (head != nullptr) {\n            OutEdge* tmp = head;\n            head = head->next;\n            delete tmp;\n        }\n    }\n\n    std::vector<int> sortedOutNeighbors(int u) const {\n        std::vector<int> nbrs;\n        OutEdge* curr = vertices[u].outHead;\n        while (curr != nullptr) {\n            nbrs.push_back(curr->toIdx);\n            curr = curr->next;\n        }\n        std::sort(nbrs.begin(), nbrs.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        return nbrs;\n    }\n\npublic:\n    DirectedGraph() {}\n\n    ~DirectedGraph() {\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            freeList(vertices[i].outHead);\n        }\n    }\n\n    DirectedGraph(const DirectedGraph&) = delete;\n    DirectedGraph& operator=(const DirectedGraph&) = delete;\n\n    // --- Vertex CRUD ---\n    bool addVertex(int label) {\n        if (indexOf(label) != -1) return false;\n        vertices.push_back(Vertex(label));\n        return true;\n    }\n\n    bool findVertex(int label) const {\n        return indexOf(label) != -1;\n    }\n\n    bool updateVertex(int oldLabel, int newLabel) {\n        int idx = indexOf(oldLabel);\n        if (idx == -1 || indexOf(newLabel) != -1) return false;\n        vertices[idx].label = newLabel;\n        return true;\n    }\n\n    bool deleteVertex(int label) {\n        int idx = indexOf(label);\n        if (idx == -1) return false;\n        freeList(vertices[idx].outHead); // drop all outgoing edges\n\n        // Drop all incoming edges pointing to idx and shift indices > idx\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (static_cast<int>(i) == idx) continue;\n            eraseEdge(vertices[i].outHead, idx);\n            OutEdge* curr = vertices[i].outHead;\n            while (curr != nullptr) {\n                if (curr->toIdx > idx) curr->toIdx -= 1;\n                curr = curr->next;\n            }\n        }\n        vertices.erase(vertices.begin() + idx);\n        return true;\n    }\n\n    // --- Directed Edge CRUD (u -> v ONLY) ---\n    bool addEdge(int from, int to, int weight = 1) {\n        int ui = indexOf(from);\n        int vi = indexOf(to);\n        if (ui == -1 || vi == -1) return false;\n        if (findEdge(vertices[ui].outHead, vi) != nullptr) return false;\n        vertices[ui].outHead = new OutEdge(vi, weight, vertices[ui].outHead);\n        return true;\n    }\n\n    bool hasEdge(int from, int to) const {\n        int ui = indexOf(from);\n        int vi = indexOf(to);\n        if (ui == -1 || vi == -1) return false;\n        return findEdge(vertices[ui].outHead, vi) != nullptr;\n    }\n\n    bool updateEdgeWeight(int from, int to, int newWeight) {\n        int ui = indexOf(from);\n        int vi = indexOf(to);\n        if (ui == -1 || vi == -1) return false;\n        OutEdge* e = findEdge(vertices[ui].outHead, vi);\n        if (e == nullptr) return false;\n        e->weight = newWeight;\n        return true;\n    }\n\n    bool removeEdge(int from, int to) {\n        int ui = indexOf(from);\n        int vi = indexOf(to);\n        if (ui == -1 || vi == -1) return false;\n        return eraseEdge(vertices[ui].outHead, vi);\n    }\n\n    // --- Degree Queries ---\n    int outDegree(int label) const {\n        int idx = indexOf(label);\n        if (idx == -1) return -1;\n        int cnt = 0;\n        OutEdge* curr = vertices[idx].outHead;\n        while (curr != nullptr) {\n            ++cnt;\n            curr = curr->next;\n        }\n        return cnt;\n    }\n\n    int inDegree(int label) const {\n        int idx = indexOf(label);\n        if (idx == -1) return -1;\n        int cnt = 0;\n        for (std::size_t i = 0; i < vertices.size(); ++i) {\n            if (findEdge(vertices[i].outHead, idx) != nullptr) ++cnt;\n        }\n        return cnt;\n    }\n\n    // --- Traversals along directed edges ---\n    std::vector<int> bfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> visited(vertices.size(), false);\n        std::queue<int> q;\n        visited[start] = true;\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedOutNeighbors(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (!visited[nbrs[i]]) {\n                    visited[nbrs[i]] = true;\n                    q.push(nbrs[i]);\n                }\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int startLabel) const {\n        std::vector<int> order;\n        int start = indexOf(startLabel);\n        if (start == -1) return order;\n        std::vector<bool> visited(vertices.size(), false);\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (visited[u]) continue;\n            visited[u] = true;\n            order.push_back(vertices[u].label);\n            std::vector<int> nbrs = sortedOutNeighbors(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (!visited[nbrs[i - 1]]) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> order;\n        for (std::size_t i = 0; i < vertices.size(); ++i) order.push_back(static_cast<int>(i));\n        std::sort(order.begin(), order.end(), [&](int a, int b) {\n            return vertices[a].label < vertices[b].label;\n        });\n        for (std::size_t i = 0; i < order.size(); ++i) {\n            int u = order[i];\n            std::cout << vertices[u].label << \" [in=\" << inDegree(vertices[u].label)\n                      << \", out=\" << outDegree(vertices[u].label) << \"] -> \";\n            std::vector<std::pair<int, int> > nbrs;\n            OutEdge* curr = vertices[u].outHead;\n            while (curr != nullptr) {\n                nbrs.push_back(std::make_pair(vertices[curr->toIdx].label, curr->weight));\n                curr = curr->next;\n            }\n            std::sort(nbrs.begin(), nbrs.end());\n            if (nbrs.empty()) {\n                std::cout << \"(none)\";\n            } else {\n                for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                    if (j > 0) std::cout << \", \";\n                    std::cout << nbrs[j].first << \"(w=\" << nbrs[j].second << \")\";\n                }\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    DirectedGraph dg;\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) dg.addVertex(vals[i]);\n\n    dg.addEdge(10, 20, 3);\n    dg.addEdge(10, 30, 5);\n    dg.addEdge(20, 40, 2);\n    dg.addEdge(30, 40, 4);\n    dg.addEdge(40, 50, 1);\n    dg.addEdge(50, 30, 6); // back-edge forming a directed cycle 30->40->50->30\n\n    std::cout << \"Initial directed graph:\\n\";\n    dg.display();\n\n    std::cout << \"hasEdge(10->20): \" << (dg.hasEdge(10, 20) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"hasEdge(20->10): \" << (dg.hasEdge(20, 10) ? \"true\" : \"false\") << \"\\n\";\n    printVec(\"BFS(10)\", dg.bfs(10));\n    printVec(\"DFS(10)\", dg.dfs(10));\n\n    dg.updateVertex(30, 35);\n    dg.updateEdgeWeight(10, 35, 8);\n    std::cout << \"\\nAfter updateVertex(30->35) & updateEdgeWeight(10->35, 8):\\n\";\n    dg.display();\n\n    dg.removeEdge(50, 35);\n    dg.deleteVertex(20);\n    std::cout << \"\\nAfter removeEdge(50->35) & deleteVertex(20):\\n\";\n    dg.display();\n    printVec(\"BFS(10)\", dg.bfs(10));\n    return 0;\n}\n",
    "scratchOutput": "Initial directed graph:\n10 [in=0, out=2] -> 20(w=3), 30(w=5)\n20 [in=1, out=1] -> 40(w=2)\n30 [in=2, out=1] -> 40(w=4)\n40 [in=2, out=1] -> 50(w=1)\n50 [in=1, out=1] -> 30(w=6)\nhasEdge(10->20): true\nhasEdge(20->10): false\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 50 30\n\nAfter updateVertex(30->35) & updateEdgeWeight(10->35, 8):\n10 [in=0, out=2] -> 20(w=3), 35(w=8)\n20 [in=1, out=1] -> 40(w=2)\n35 [in=2, out=1] -> 40(w=4)\n40 [in=2, out=1] -> 50(w=1)\n50 [in=1, out=1] -> 35(w=6)\n\nAfter removeEdge(50->35) & deleteVertex(20):\n10 [in=0, out=1] -> 35(w=8)\n35 [in=1, out=1] -> 40(w=4)\n40 [in=1, out=1] -> 50(w=1)\n50 [in=1, out=0] -> (none)\nBFS(10): 10 35 40 50",
    "codeSections": [
      {
        "title": "Single-Direction OutEdge Nodes",
        "explanation": "Each edge `u -> v` creates exactly one `OutEdge{toIdx, weight, next}` in `u`'s list. No reverse link is added, saving half the edge memory compared to undirected lists."
      },
      {
        "title": "Explicit In-Degree & Out-Degree",
        "explanation": "`outDegree` counts the vertex's own linked list (`O(outDeg)`), while `inDegree` sweeps all lists counting edges targeting `idx` (`O(V + E)`)."
      },
      {
        "title": "Full Incoming Cleanup on deleteVertex",
        "explanation": "Removing vertex `idx` frees its outgoing list AND strips every incoming edge from all other vertices before shifting higher indices down by 1."
      },
      {
        "title": "Asymmetric Edge Queries",
        "explanation": "`hasEdge(10, 20)` returns `true` while `hasEdge(20, 10)` returns `false`, confirming strict orientation in memory and during BFS/DFS."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::unordered_map<int, std::vector<int>>",
    "stlNote": "For arbitrary vertex labels, `std::unordered_map<int, std::vector<int>>` models outgoing adjacency cleanly in C++17. For dense 0..N-1 competitive graphs, use `std::vector<std::vector<int>>`.",
    "stlCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <set>\n#include <stack>\n#include <unordered_map>\n#include <vector>\n\nclass STLDirectedGraph {\n    std::unordered_map<int, std::vector<int> > outAdj;\n\n    std::vector<int> sortedNeighbors(int u) const {\n        std::vector<int> res = outAdj.at(u);\n        std::sort(res.begin(), res.end());\n        return res;\n    }\n\npublic:\n    bool addVertex(int v) {\n        return outAdj.insert(std::make_pair(v, std::vector<int>())).second;\n    }\n\n    bool findVertex(int v) const {\n        return outAdj.find(v) != outAdj.end();\n    }\n\n    bool updateVertex(int oldV, int newV) {\n        if (!findVertex(oldV) || findVertex(newV)) return false;\n        std::vector<int> outs = outAdj[oldV];\n        outAdj.erase(oldV);\n        for (std::size_t i = 0; i < outs.size(); ++i) {\n            if (outs[i] == oldV) outs[i] = newV;\n        }\n        outAdj[newV] = outs;\n        for (std::unordered_map<int, std::vector<int> >::iterator it = outAdj.begin(); it != outAdj.end(); ++it) {\n            if (it->first == newV) continue;\n            for (std::size_t i = 0; i < it->second.size(); ++i) {\n                if (it->second[i] == oldV) it->second[i] = newV;\n            }\n        }\n        return true;\n    }\n\n    bool deleteVertex(int v) {\n        std::unordered_map<int, std::vector<int> >::iterator it = outAdj.find(v);\n        if (it == outAdj.end()) return false;\n        outAdj.erase(it);\n        for (std::unordered_map<int, std::vector<int> >::iterator vit = outAdj.begin(); vit != outAdj.end(); ++vit) {\n            std::vector<int>& vec = vit->second;\n            vec.erase(std::remove(vec.begin(), vec.end(), v), vec.end());\n        }\n        return true;\n    }\n\n    bool addEdge(int u, int v) {\n        if (!findVertex(u) || !findVertex(v)) return false;\n        if (hasEdge(u, v)) return false;\n        outAdj[u].push_back(v);\n        return true;\n    }\n\n    bool hasEdge(int u, int v) const {\n        std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.find(u);\n        if (it == outAdj.end()) return false;\n        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();\n    }\n\n    bool removeEdge(int u, int v) {\n        if (!hasEdge(u, v)) return false;\n        std::vector<int>& vec = outAdj[u];\n        vec.erase(std::remove(vec.begin(), vec.end(), v), vec.end());\n        return true;\n    }\n\n    int outDegree(int v) const {\n        return findVertex(v) ? static_cast<int>(outAdj.at(v).size()) : -1;\n    }\n\n    int inDegree(int v) const {\n        if (!findVertex(v)) return -1;\n        int cnt = 0;\n        for (std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.begin(); it != outAdj.end(); ++it) {\n            if (std::find(it->second.begin(), it->second.end(), v) != it->second.end()) ++cnt;\n        }\n        return cnt;\n    }\n\n    std::vector<int> bfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::queue<int> q;\n        vis.insert(start);\n        q.push(start);\n        while (!q.empty()) {\n            int u = q.front();\n            q.pop();\n            order.push_back(u);\n            std::vector<int> nbrs = sortedNeighbors(u);\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (vis.insert(nbrs[i]).second) q.push(nbrs[i]);\n            }\n        }\n        return order;\n    }\n\n    std::vector<int> dfs(int start) const {\n        std::vector<int> order;\n        if (!findVertex(start)) return order;\n        std::set<int> vis;\n        std::stack<int> st;\n        st.push(start);\n        while (!st.empty()) {\n            int u = st.top();\n            st.pop();\n            if (!vis.insert(u).second) continue;\n            order.push_back(u);\n            std::vector<int> nbrs = sortedNeighbors(u);\n            for (std::size_t i = nbrs.size(); i > 0; --i) {\n                if (vis.find(nbrs[i - 1]) == vis.end()) st.push(nbrs[i - 1]);\n            }\n        }\n        return order;\n    }\n\n    void display() const {\n        std::vector<int> keys;\n        for (std::unordered_map<int, std::vector<int> >::const_iterator it = outAdj.begin(); it != outAdj.end(); ++it) {\n            keys.push_back(it->first);\n        }\n        std::sort(keys.begin(), keys.end());\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            int u = keys[i];\n            std::vector<int> nbrs = sortedNeighbors(u);\n            std::cout << u << \" (in=\" << inDegree(u) << \", out=\" << outDegree(u) << \") -> \";\n            if (nbrs.empty()) std::cout << \"(none)\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j];\n            }\n            std::cout << \"\\n\";\n        }\n    }\n};\n\nvoid printVec(const std::string& label, const std::vector<int>& v) {\n    std::cout << label << \": \";\n    for (std::size_t i = 0; i < v.size(); ++i) {\n        if (i > 0) std::cout << \" \";\n        std::cout << v[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    STLDirectedGraph dg;\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) dg.addVertex(vals[i]);\n    dg.addEdge(10, 20);\n    dg.addEdge(10, 30);\n    dg.addEdge(20, 40);\n    dg.addEdge(30, 40);\n    dg.addEdge(40, 50);\n\n    std::cout << \"Initial STL digraph:\\n\";\n    dg.display();\n    printVec(\"BFS(10)\", dg.bfs(10));\n    printVec(\"DFS(10)\", dg.dfs(10));\n\n    dg.updateVertex(30, 35);\n    dg.deleteVertex(20);\n    std::cout << \"\\nAfter update(30->35) & deleteVertex(20):\\n\";\n    dg.display();\n    printVec(\"BFS(10)\", dg.bfs(10));\n    return 0;\n}\n",
    "stlOutput": "Initial STL digraph:\n10 (in=0, out=2) -> 20, 30\n20 (in=1, out=1) -> 40\n30 (in=1, out=1) -> 40\n40 (in=2, out=1) -> 50\n50 (in=1, out=0) -> (none)\nBFS(10): 10 20 30 40 50\nDFS(10): 10 20 40 50 30\n\nAfter update(30->35) & deleteVertex(20):\n10 (in=0, out=1) -> 35\n35 (in=1, out=1) -> 40\n40 (in=1, out=1) -> 50\n50 (in=1, out=0) -> (none)\nBFS(10): 10 35 40 50",
    "stlHighlights": [
      {
        "aspect": "Erase-Remove Idiom",
        "detail": "`vec.erase(std::remove(vec.begin(), vec.end(), v), vec.end())` cleanly strips incoming edges during `deleteVertex` and `removeEdge`."
      },
      {
        "aspect": "O(1) Average Vertex Lookup",
        "detail": "`unordered_map` finds any vertex label in average `O(1)` time without linear scanning."
      },
      {
        "aspect": "Deterministic Output",
        "detail": "Keys and neighbor vectors are sorted inside `display()`, `bfs()`, and `dfs()` because `unordered_map` iteration order is unspecified."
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
        "why": "One vertex slot per node and exactly one `OutEdge` node per directed edge."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Label scan checks uniqueness in O(V) (O(1) avg with `unordered_map`); edge prepend is O(1) after duplicate check."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "BFS/DFS visits reachable nodes and outgoing edges once from the starting vertex."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(outDeg(u))",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` scans only `u`'s outgoing edges; `inDegree(v)` takes O(V + E) without reverse lists."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(outDeg(u) + V)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Vertex relabel updates `vertices[idx].label`; edge weight update scans `u`'s outgoing list."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "`removeEdge` scans `outDeg(u)`; `deleteVertex` purges both outgoing and all incoming references across all vertices."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(V)",
        "why": "Standard BFS/DFS follows each directed edge at most once (plus sorting for deterministic order in this demo)."
      }
    ],
    "note": "If your workload frequently queries `inDegree`, predecessors, or deletes vertices with high in-degree, store a companion **transpose adjacency list** (`inAdj`) to make predecessor access `O(inDeg(v))`."
  },
  "practicalUses": {
    "realWorld": [
      "Search engine web crawling and PageRank link analysis",
      "Airline itineraries and one-way urban traffic routing",
      "Social media follower graphs and citation networks",
      "Food webs, metabolic pathways, and electrical circuit flow"
    ],
    "programming": [
      "Build tools and package managers resolving dependency order",
      "Compiler SSA/CFG analysis and dead-code elimination",
      "Deadlock detection in OS resource allocation graphs",
      "Garbage collectors tracing directed object reference pointers"
    ],
    "competitive": [
      "Topological sorting (Kahn's BFS / DFS post-order)",
      "Strongly Connected Components (Kosaraju / Tarjan) and 2-SAT",
      "Shortest paths on directed weighted graphs and max-flow/min-cut"
    ],
    "interviews": [
      "Course Schedule I & II (cycle detection + topological order)",
      "Find Eventual Safe States (detecting vertices that never reach a cycle)",
      "Reconstructing itinerary / Eulerian path in a directed graph"
    ],
    "algorithms": [
      "Kahn's Topological Sort & 3-Color DFS Cycle Detection",
      "Kosaraju's and Tarjan's Strongly Connected Components (SCC)",
      "Dijkstra / Bellman-Ford / Floyd-Warshall",
      "Edmonds-Karp / Dinic Maximum Flow"
    ],
    "problems": [
      "LeetCode 207 — Course Schedule",
      "LeetCode 210 — Course Schedule II",
      "LeetCode 802 — Find Eventual Safe States",
      "LeetCode 332 — Reconstruct Itinerary",
      "LeetCode 743 — Network Delay Time"
    ]
  }
});
