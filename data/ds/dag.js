window.DSA_REGISTER_DS({
  "id": "dag",
  "num": 44,
  "category": "D",
  "title": "Directed Acyclic Graphs (DAG)",
  "shortDesc": "A directed graph with zero cycles, guaranteeing at least one topological ordering for dependency scheduling and DP.",
  "parentRelationship": "Special case of **Directed Graph** (#37) with the strict global invariant: no directed cycle exists. Commonly stored using an **Adjacency List** (#42).",
  "tags": [
    "Graph",
    "Acyclic",
    "Topological Sort",
    "Dependencies",
    "DP on DAG"
  ],
  "intro": {
    "what": "A Directed Acyclic Graph (DAG) is a directed graph `G = (V, E)` containing no directed cycles — starting from any vertex `u`, there is no non-empty sequence of directed edges leading back to `u`.",
    "purpose": "To model one-way dependency relationships, partial orders, and execution pipelines where circular dependencies are invalid or impossible.",
    "whyDeveloped": "General directed graphs cannot be linearly ordered when cycles exist, which breaks build pipelines, task scheduling, and bottom-up DP recurrences. Restricting graphs to be acyclic unlocks linear-time topological sorting, shortest/longest paths even with negative weights, and clean DP state transitions.",
    "problemSolved": "Answers questions such as 'in what valid order can tasks finish?', 'what is the critical (longest) path of a project?', and 'does adding dependency `u -> v` introduce a deadlock/cycle?'",
    "whereUsed": [
      "Build systems (Make, Bazel, Gradle) resolving compilation order",
      "Git commit history and version control branching graphs",
      "Apache Airflow, dbt, and Spark execution DAG schedulers",
      "Package managers (npm, pip, Cargo) resolving dependency trees",
      "Spreadsheet cell recalculation engines and compiler SSA graphs"
    ],
    "whenToUse": [
      "Relationships are strictly directional and cannot form circular loops",
      "You need a valid linear execution order (topological sort)",
      "You want shortest or longest paths in O(V + E) time (even with negative edge weights)",
      "Designing DP transitions over states without cyclic dependencies"
    ],
    "whenToAvoid": [
      "Domain naturally contains cycles (road networks, mutual friendships, feedback loops)",
      "Frequent edge additions where O(V + E) cycle checking per insertion becomes a bottleneck",
      "Simple hierarchical parent-child data where a Tree suffices"
    ]
  },
  "internalWorking": {
    "overview": "A DAG is physically stored like any directed graph — most commonly as an adjacency list (`unordered_map<int, vector<int>>` or `vector<vector<int>>`). What differentiates a DAG from a general directed graph is the **enforced acyclicity invariant**: every edge insertion `u -> v` must verify that `u` is not already reachable from `v`.",
    "memoryLayout": "Each vertex owns a bucket/key in the adjacency map pointing to a contiguous `std::vector<int>` of its outgoing neighbors. In-degree counts are computed on demand during Kahn's algorithm in an auxiliary hash map or array.",
    "organization": "Edges flow strictly forward along one or more topological orderings. Every non-empty DAG has at least one **source** (in-degree 0) and at least one **sink** (out-degree 0).",
    "accessMechanism": "Vertex lookup takes O(1) average time via hash map (or O(1) worst-case with dense 0..V-1 indexing). Outgoing neighbors are scanned sequentially in O(out-degree(u)). Topological order is produced by repeatedly popping vertices with in-degree 0.",
    "properties": [
      "Contains **no directed cycles** and **no self-loops** (`u -> u` is forbidden)",
      "Admits at least one valid **topological ordering** where every edge `u -> v` places `u` before `v`",
      "Every finite non-empty DAG has at least one vertex with `in-degree = 0` and at least one with `out-degree = 0`",
      "A subgraph of a DAG is always a DAG; reversing every edge produces the transpose DAG",
      "Shortest and longest paths can be computed in **O(V + E)** time by relaxing edges in topological order"
    ],
    "allocation": "Dynamic heap allocation for adjacency map buckets and per-vertex neighbor vectors. Total space is `O(V + E)`.",
    "pointersRefs": "Hash map entries internally link colliding nodes (separate chaining); each `vector<int>` holds a heap pointer to its contiguous outgoing neighbor array. Removing a vertex invalidates iterators/references to that vertex's neighbor vector.",
    "diagram": "  DAG (valid, no cycles):\n\n       [10]\n      /    \\\n     v      v\n   [20]    [30]\n      \\    /\n       v  v\n       [40] ---> [50]\n\n  Attempt 50 -> 10: canReach(10, 50) == true  => REJECTED (cycle!)\n  In-degrees: 10:0, 20:1, 30:1, 40:2, 50:1\n  Kahn's Topological Order: 10 -> 20 -> 30 -> 40 -> 50"
  },
  "crud": {
    "create": {
      "summary": "Add isolated vertices in O(1) avg, and add directed edges `u -> v` only after proving `u` is unreachable from `v`.",
      "details": [
        "`addVertex(v)` inserts an empty neighbor vector into the adjacency map if `v` does not exist",
        "`addEdge(u, v)` rejects self-loops (`u == v`), missing endpoints, and duplicate edges",
        "Before appending `v` to `adj[u]`, BFS runs `canReach(v, u)` — if true, inserting `u -> v` would close a cycle and is rejected"
      ]
    },
    "read": {
      "summary": "Query vertices, edges, neighbors, and compute a valid linear execution order via Kahn's topological sort.",
      "details": [
        "`hasVertex(v)` checks map membership in O(1) average time",
        "`hasEdge(u, v)` scans `adj[u]` in O(out-degree(u))",
        "`topologicalSort()` runs Kahn's BFS using a min-heap of zero-in-degree vertices for deterministic lexicographical order in O((V + E) log V) — or O(V + E) with a standard queue"
      ]
    },
    "update": {
      "summary": "Relabeling a vertex updates its map key and rewrites every incoming reference across all adjacency lists without altering topology.",
      "details": [
        "`updateVertex(oldVal, newVal)` verifies `oldVal` exists and `newVal` is unused",
        "Moves `adj[oldVal]` to `adj[newVal]` and replaces `oldVal` with `newVal` inside every vertex's neighbor vector",
        "To redirect an edge (`u -> v` to `u -> w`), remove the old edge first, then call `addEdge(u, w)` so acyclicity is re-verified"
      ]
    },
    "deleteOp": {
      "summary": "Deleting vertices or edges can never introduce a cycle, so the DAG invariant is always preserved automatically.",
      "details": [
        "`removeEdge(u, v)` erases `v` from `adj[u]` in O(out-degree(u))",
        "`removeVertex(v)` erases key `v` from `adj` and removes `v` from every other vertex's outgoing neighbor list in O(V + E)",
        "No reachability check is required on deletion"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty DAG()",
        "state": "V=0, E=0, adj={}"
      },
      {
        "step": "2",
        "operation": "Insert 10,20,30,40,50 + edges 10->20, 10->30, 20->40, 30->40, 40->50",
        "state": "10:[20,30], 20:[40], 30:[40], 40:[50], 50:[] | Topo: 10->20->30->40->50"
      },
      {
        "step": "3",
        "operation": "addEdge(50,10); hasVertex(30); hasEdge(20,40)",
        "state": "50->10 REJECTED (cycle). hasVertex(30)=true, hasEdge(20,40)=true"
      },
      {
        "step": "4",
        "operation": "updateVertex(30, 35)",
        "state": "10:[20,35], 20:[40], 35:[40], 40:[50], 50:[] | Topo: 10->20->35->40->50"
      },
      {
        "step": "5",
        "operation": "removeVertex(20)",
        "state": "10:[35], 35:[40], 40:[50], 50:[] | Topo: 10->35->40->50"
      },
      {
        "step": "6",
        "operation": "Final state",
        "state": "V=4, E=3, valid acyclic DAG"
      }
    ],
    "specialCases": {
      "summary": "Maintaining acyclicity online during arbitrary edge insertions is the primary engineering challenge of DAGs.",
      "limitations": [
        {
          "title": "Expensive Online Cycle Check on Edge Insertion",
          "explanation": "Checking `canReach(v, u)` with BFS takes O(V + E) per edge addition, so inserting E edges incrementally costs O(E(V + E)).",
          "workaround": "If all edges are known upfront (batch build), insert all edges blindly first and run Kahn's algorithm once in O(V + E) to validate that `topo.size() == V`.",
          "complexity": "O(V + E) batch vs O(V + E) per edge"
        },
        {
          "title": "No Unique Topological Ordering",
          "explanation": "Independent zero-in-degree vertices can be scheduled in any relative order, making output depend on hash map iteration order.",
          "workaround": "Use a min-heap (`std::priority_queue` with `std::greater<int>`) instead of a FIFO queue in Kahn's algorithm to get a deterministic lexicographically smallest order.",
          "complexity": "O((V + E) log V)"
        },
        {
          "title": "Edge Reversal Breaks Guarantees if Partial",
          "explanation": "Updating an edge destination `u -> v` to `u -> w` must not be done blindly in place, or a cycle can silently corrupt the graph.",
          "workaround": "Call `removeEdge(u, v)` followed by `addEdge(u, w)` (and re-add `u -> v` on rollback if `addEdge` fails).",
          "complexity": "O(V + E)"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <unordered_map>\n#include <unordered_set>\n#include <vector>\n\nclass DAG {\nprivate:\n    std::unordered_map<int, std::vector<int>> adj;\n\n    // Checks if 'target' is reachable from 'start' using BFS.\n    bool canReach(int start, int target) const {\n        if (start == target) return true;\n        std::unordered_set<int> visited;\n        std::queue<int> q;\n        visited.insert(start);\n        q.push(start);\n\n        while (!q.empty()) {\n            int curr = q.front();\n            q.pop();\n            std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(curr);\n            if (it == adj.end()) continue;\n            for (std::size_t i = 0; i < it->second.size(); ++i) {\n                int nxt = it->second[i];\n                if (nxt == target) return true;\n                if (visited.insert(nxt).second) {\n                    q.push(nxt);\n                }\n            }\n        }\n        return false;\n    }\n\npublic:\n    bool empty() const {\n        return adj.empty();\n    }\n\n    std::size_t vertexCount() const {\n        return adj.size();\n    }\n\n    std::size_t edgeCount() const {\n        std::size_t total = 0;\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            total += it->second.size();\n        }\n        return total;\n    }\n\n    // CREATE: add a vertex\n    bool addVertex(int v) {\n        if (adj.find(v) != adj.end()) return false;\n        adj[v] = std::vector<int>();\n        return true;\n    }\n\n    // CREATE: add a directed edge u -> v only if it preserves acyclicity\n    bool addEdge(int u, int v) {\n        if (u == v) {\n            std::cout << \"  [Rejected] Self-loop \" << u << \" -> \" << v << \" creates a cycle.\\n\";\n            return false;\n        }\n        if (adj.find(u) == adj.end() || adj.find(v) == adj.end()) {\n            std::cout << \"  [Rejected] Edge \" << u << \" -> \" << v << \" requires both vertices to exist.\\n\";\n            return false;\n        }\n        std::vector<int>& nbrs = adj[u];\n        if (std::find(nbrs.begin(), nbrs.end(), v) != nbrs.end()) {\n            std::cout << \"  [Rejected] Duplicate edge \" << u << \" -> \" << v << \".\\n\";\n            return false;\n        }\n        // Adding u -> v forms a cycle iff u is already reachable from v.\n        if (canReach(v, u)) {\n            std::cout << \"  [Rejected] Edge \" << u << \" -> \" << v << \" would create a cycle!\\n\";\n            return false;\n        }\n        nbrs.push_back(v);\n        return true;\n    }\n\n    // READ: check vertex / edge existence\n    bool hasVertex(int v) const {\n        return adj.find(v) != adj.end();\n    }\n\n    bool hasEdge(int u, int v) const {\n        std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        return std::find(it->second.begin(), it->second.end(), v) != it->second.end();\n    }\n\n    // READ: Kahn's Algorithm for Topological Sort (returns empty if graph empty)\n    std::vector<int> topologicalSort() const {\n        std::vector<int> order;\n        if (adj.empty()) return order;\n\n        std::unordered_map<int, int> indegree;\n        std::vector<int> sortedVertices;\n        sortedVertices.reserve(adj.size());\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            indegree[it->first] = 0;\n            sortedVertices.push_back(it->first);\n        }\n        std::sort(sortedVertices.begin(), sortedVertices.end());\n\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            const std::vector<int>& nbrs = it->second;\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                ++indegree[nbrs[i]];\n            }\n        }\n\n        // Min-heap ensures deterministic lexicographically smallest topo order.\n        std::priority_queue<int, std::vector<int>, std::greater<int>> ready;\n        for (std::size_t i = 0; i < sortedVertices.size(); ++i) {\n            int v = sortedVertices[i];\n            if (indegree[v] == 0) ready.push(v);\n        }\n\n        while (!ready.empty()) {\n            int u = ready.top();\n            ready.pop();\n            order.push_back(u);\n            std::unordered_map<int, std::vector<int>>::const_iterator it = adj.find(u);\n            if (it == adj.end()) continue;\n            for (std::size_t i = 0; i < it->second.size(); ++i) {\n                int nxt = it->second[i];\n                if (--indegree[nxt] == 0) {\n                    ready.push(nxt);\n                }\n            }\n        }\n        return order;\n    }\n\n    // UPDATE: rename vertex oldVal -> newVal while preserving all incoming/outgoing edges\n    bool updateVertex(int oldVal, int newVal) {\n        if (adj.find(oldVal) == adj.end() || adj.find(newVal) != adj.end()) {\n            return false;\n        }\n        std::vector<int> outgoing = adj[oldVal];\n        adj.erase(oldVal);\n        adj[newVal] = outgoing;\n\n        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            std::vector<int>& nbrs = it->second;\n            for (std::size_t i = 0; i < nbrs.size(); ++i) {\n                if (nbrs[i] == oldVal) {\n                    nbrs[i] = newVal;\n                }\n            }\n        }\n        return true;\n    }\n\n    // DELETE: remove a single directed edge u -> v\n    bool removeEdge(int u, int v) {\n        std::unordered_map<int, std::vector<int>>::iterator it = adj.find(u);\n        if (it == adj.end()) return false;\n        std::vector<int>& nbrs = it->second;\n        std::vector<int>::iterator pos = std::find(nbrs.begin(), nbrs.end(), v);\n        if (pos == nbrs.end()) return false;\n        nbrs.erase(pos);\n        return true;\n    }\n\n    // DELETE: remove a vertex and all incident edges\n    bool removeVertex(int v) {\n        if (adj.find(v) == adj.end()) return false;\n        adj.erase(v);\n        for (std::unordered_map<int, std::vector<int>>::iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            std::vector<int>& nbrs = it->second;\n            nbrs.erase(std::remove(nbrs.begin(), nbrs.end(), v), nbrs.end());\n        }\n        return true;\n    }\n\n    void display() const {\n        if (adj.empty()) {\n            std::cout << \"  (empty DAG)\\n\";\n            return;\n        }\n        std::vector<int> keys;\n        keys.reserve(adj.size());\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = adj.begin();\n             it != adj.end(); ++it) {\n            keys.push_back(it->first);\n        }\n        std::sort(keys.begin(), keys.end());\n\n        for (std::size_t i = 0; i < keys.size(); ++i) {\n            int u = keys[i];\n            std::vector<int> nbrs = adj.find(u)->second;\n            std::sort(nbrs.begin(), nbrs.end());\n            std::cout << \"  \" << u << \" -> [\";\n            for (std::size_t j = 0; j < nbrs.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << nbrs[j];\n            }\n            std::cout << \"]\\n\";\n        }\n    }\n};\n\nvoid printOrder(const std::vector<int>& order) {\n    std::cout << \"  Topo Order: \";\n    for (std::size_t i = 0; i < order.size(); ++i) {\n        if (i > 0) std::cout << \" -> \";\n        std::cout << order[i];\n    }\n    std::cout << \"\\n\";\n}\n\nint main() {\n    DAG dag;\n    std::cout << \"=== DAG CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): vertices=\" << dag.vertexCount()\n              << \", edges=\" << dag.edgeCount() << \"\\n\";\n\n    // Step 2: Insert vertices 10, 20, 30, 40, 50 and dependency edges\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) dag.addVertex(vals[i]);\n    dag.addEdge(10, 20);\n    dag.addEdge(10, 30);\n    dag.addEdge(20, 40);\n    dag.addEdge(30, 40);\n    dag.addEdge(40, 50);\n\n    std::cout << \"\\nStep 2 (After Inserts):\\n\";\n    dag.display();\n    printOrder(dag.topologicalSort());\n\n    // Step 2b: Cycle-prevention test\n    std::cout << \"\\nCycle Prevention Checks:\\n\";\n    dag.addEdge(50, 10); // Would form 10->20->40->50->10\n    dag.addEdge(30, 30); // Self-loop\n\n    // Step 3: Read / Search\n    std::cout << \"\\nStep 3 (Read/Search):\\n\";\n    std::cout << \"  hasVertex(30): \" << (dag.hasVertex(30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  hasEdge(20, 40): \" << (dag.hasEdge(20, 40) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  hasEdge(40, 20): \" << (dag.hasEdge(40, 20) ? \"true\" : \"false\") << \"\\n\";\n\n    // Step 4: Update 30 -> 35\n    dag.updateVertex(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    dag.display();\n    printOrder(dag.topologicalSort());\n\n    // Step 5: Delete 20\n    dag.removeVertex(20);\n    std::cout << \"\\nStep 5 (After Delete Vertex 20):\\n\";\n    dag.display();\n    printOrder(dag.topologicalSort());\n\n    // Step 6: Summary\n    std::cout << \"\\nStep 6 (Final): vertices=\" << dag.vertexCount()\n              << \", edges=\" << dag.edgeCount() << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== DAG CRUD Demo ===\nStep 1 (Empty): vertices=0, edges=0\n\nStep 2 (After Inserts):\n  10 -> [20, 30]\n  20 -> [40]\n  30 -> [40]\n  40 -> [50]\n  50 -> []\n  Topo Order: 10 -> 20 -> 30 -> 40 -> 50\n\nCycle Prevention Checks:\n  [Rejected] Edge 50 -> 10 would create a cycle!\n  [Rejected] Self-loop 30 -> 30 creates a cycle.\n\nStep 3 (Read/Search):\n  hasVertex(30): true\n  hasEdge(20, 40): true\n  hasEdge(40, 20): false\n\nStep 4 (After Update 30 -> 35):\n  10 -> [20, 35]\n  20 -> [40]\n  35 -> [40]\n  40 -> [50]\n  50 -> []\n  Topo Order: 10 -> 20 -> 35 -> 40 -> 50\n\nStep 5 (After Delete Vertex 20):\n  10 -> [35]\n  35 -> [40]\n  40 -> [50]\n  50 -> []\n  Topo Order: 10 -> 35 -> 40 -> 50\n\nStep 6 (Final): vertices=4, edges=3",
    "codeSections": [
      {
        "title": "canReach(start, target)",
        "explanation": "Runs BFS from `target`'s perspective when attempting `addEdge(u, v)`. Calling `canReach(v, u)` detects whether adding `u -> v` would close a cycle before modifying `adj`."
      },
      {
        "title": "addEdge(u, v)",
        "explanation": "Guards against self-loops, missing vertices, duplicate edges, and cycles so the DAG invariant can never be violated by callers."
      },
      {
        "title": "topologicalSort()",
        "explanation": "Implements Kahn's algorithm using in-degree counts and a min-heap (`priority_queue` with `greater<int>`) to guarantee deterministic topological output."
      },
      {
        "title": "updateVertex & removeVertex",
        "explanation": "`updateVertex` renames a key and rewrites all incoming references; `removeVertex` erases the node and scrubs it from all outgoing vectors."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL has no built-in DAG or graph container. In practice, DAGs are composed from `std::vector<std::vector<int>>` (for 0..V-1 vertices) or `std::unordered_map<int, std::vector<int>>` paired with `std::queue<int>` / `std::priority_queue` for Kahn's topological sort.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": []
  },
  "complexity": {
    "rows": [
      {
        "op": "Creation",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(1)",
        "space": "O(1)",
        "why": "Initializes an empty adjacency map with zero vertices and edges."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) vertex / O(V+E) edge",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "Adding a vertex is O(1) avg; adding an edge runs BFS `canReach(v, u)` to guarantee no cycle forms."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(1) vertex / O(deg(u)) edge",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Hash map lookup finds vertex `u`; linear scan checks if `v` is in `adj[u]`."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(1)",
        "worst": "O(V)",
        "space": "O(1)",
        "why": "Direct hash map access to a vertex's neighbor vector (worst-case O(V) on hash collisions)."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(deg(old))",
        "why": "Renaming a vertex must scan all adjacency lists to update incoming edges referencing `oldVal`."
      },
      {
        "op": "Deletion",
        "best": "O(deg(u))",
        "avg": "O(V + E)",
        "worst": "O(V + E)",
        "space": "O(1)",
        "why": "Edge removal scans one vector; vertex removal scans all vectors to remove incoming references."
      },
      {
        "op": "Traversal",
        "best": "O(V + E)",
        "avg": "O((V+E) log V)",
        "worst": "O((V+E) log V)",
        "space": "O(V)",
        "why": "Standard Kahn's queue is O(V + E); using a min-heap for deterministic order adds a log V factor."
      }
    ],
    "note": "When vertices are dense integers `0..V-1` and edges are loaded in batch, switch to `std::vector<std::vector<int>>` and run Kahn's algorithm once at the end for strict `O(V + E)` construction and validation."
  },
  "practicalUses": {
    "realWorld": [
      "Software build tools (Make, Ninja, Bazel) compiling dependent modules in order",
      "Data pipeline orchestrators (Airflow, Dagster, dbt) scheduling ETL jobs",
      "Git commit DAG tracking merges, rebases, and common ancestors",
      "Financial/spreadsheet calculation graphs evaluating formulas without circular errors"
    ],
    "programming": [
      "Dependency injection containers detecting circular service references",
      "Compiler IR (Static Single Assignment / expression DAGs) eliminating common subexpressions",
      "Task schedulers with prerequisite constraints and parallel stage detection"
    ],
    "competitive": [
      "Finding shortest or longest paths in weighted DAGs in O(V + E) time",
      "Counting number of paths from source to sink using topological DP",
      "Detecting whether a directed graph admits a valid schedule (Course Schedule I/II)"
    ],
    "interviews": [
      "Course Schedule & Alien Dictionary (topological sort classics)",
      "Parallel Courses (minimum semesters = longest path in DAG)",
      "Explain Kahn's BFS vs DFS 3-color cycle detection trade-offs"
    ],
    "algorithms": [
      "Kahn's Algorithm (in-degree BFS topological sort)",
      "DFS Post-Order Topological Sort & 3-Color Cycle Detection",
      "DAG Shortest Path / Critical Path Method (longest path via relaxation in topo order)",
      "Transitive Closure & Dominator Trees"
    ],
    "problems": [
      "LeetCode 207 — Course Schedule",
      "LeetCode 210 — Course Schedule II",
      "LeetCode 269 — Alien Dictionary",
      "LeetCode 329 — Longest Increasing Path in a Matrix",
      "LeetCode 1857 — Largest Color Value in a Directed Graph"
    ]
  }
});
