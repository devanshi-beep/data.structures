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
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nconst int MAXN = 10;\nvector<int> adj[MAXN];\n\nbool hasPath(int start, int target) {\n    bool visited[MAXN] = {false};\n    queue<int> q;\n    q.push(start);\n    visited[start] = true;\n\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        if (u == target) return true;\n        for (int i = 0; i < (int)adj[u].size(); i++) {\n            int v = adj[u][i];\n            if (!visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    return false;\n}\n\nbool addEdge(int u, int v) {\n    if (u == v || hasPath(v, u)) {\n        return false; // would create a cycle\n    }\n    adj[u].push_back(v);\n    return true;\n}\n\nvoid topoSort(int n) {\n    int indeg[MAXN] = {0};\n    for (int u = 0; u < n; u++) {\n        for (int i = 0; i < (int)adj[u].size(); i++) {\n            indeg[adj[u][i]]++;\n        }\n    }\n\n    queue<int> q;\n    for (int i = 0; i < n; i++) {\n        if (indeg[i] == 0) q.push(i);\n    }\n\n    cout << \"Topological Order (Kahn): \";\n    int count = 0;\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        cout << u << \" \";\n        count++;\n        for (int i = 0; i < (int)adj[u].size(); i++) {\n            int v = adj[u][i];\n            indeg[v]--;\n            if (indeg[v] == 0) q.push(v);\n        }\n    }\n    if (count != n) cout << \"(cycle detected!)\";\n    cout << endl;\n}\n\nint main() {\n    int n = 6;\n    addEdge(5, 2);\n    addEdge(5, 0);\n    addEdge(4, 0);\n    addEdge(4, 1);\n    addEdge(2, 3);\n    addEdge(3, 1);\n\n    cout << \"Add edge 1 -> 5? \" << (addEdge(1, 5) ? \"Added\" : \"Rejected (cycle)\") << endl;\n\n    cout << \"Adjacency List:\" << endl;\n    for (int u = 0; u < n; u++) {\n        cout << \"  \" << u << \" -> \";\n        for (int i = 0; i < (int)adj[u].size(); i++) cout << adj[u][i] << \" \";\n        cout << endl;\n    }\n\n    topoSort(n);\n    return 0;\n}",
    "scratchOutput": "Add edge 1 -> 5? Rejected (cycle)\nAdjacency List:\n  0 -> \n  1 -> \n  2 -> 3 \n  3 -> 1 \n  4 -> 0 1 \n  5 -> 2 0 \nTopological Order (Kahn): 4 5 2 0 3 1 ",
    "codeSections": [
      {
        "title": "hasPath(start, target)",
        "explanation": "Uses BFS to check whether a path already exists from `start` to `target`."
      },
      {
        "title": "addEdge(u, v)",
        "explanation": "Rejects self-loops and any edge `u -> v` where `v` can already reach `u` (which would form a cycle)."
      },
      {
        "title": "topoSort(n)",
        "explanation": "Runs Kahn's algorithm using an `indeg[]` array and a `queue<int>` to print vertices in dependency order."
      },
      {
        "title": "main()",
        "explanation": "Builds a 6-node DAG, tests rejecting a cycle-forming edge `1 -> 5`, prints the list, and runs topological sort."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL has no built-in DAG or graph container. In practice, DAGs are composed from `std::vector<std::vector<int>>` (for 0..V-1 vertices) or `std::unordered_map<int, std::vector<int>>` paired with `std::queue<int>` / `std::priority_queue` for Kahn's topological sort.",
    "stlCode": "",
    "stlOutput": "",
    "stlHighlights": [],
    "codeGuide": {
      "problem": "Build a Directed Acyclic Graph (DAG) that prevents cycles when adding edges and prints a valid topological ordering of its vertices.",
      "approach": [
        "Store outgoing neighbors for each vertex in an adjacency list `adj[MAXN]`.",
        "Before inserting edge `u -> v`, run BFS from `v` to check if `u` is already reachable; if so, reject the edge.",
        "Compute `indeg[v]` (number of incoming edges) for every vertex.",
        "Push all vertices with `indeg == 0` into a queue and repeatedly pop a vertex, print it, and decrement its neighbors' in-degrees."
      ],
      "explanation": [
        {
          "line": "vector<int> adj[MAXN];",
          "note": "Adjacency list storing outgoing edges for vertices `0..n-1`."
        },
        {
          "line": "if (u == v || hasPath(v, u)) return false;",
          "note": "A cycle occurs if `u -> v` connects back to `u` along existing edges."
        },
        {
          "line": "if (indeg[i] == 0) q.push(i);",
          "note": "Vertices with zero prerequisites can safely come first."
        },
        {
          "line": "indeg[v]--; if (indeg[v] == 0) q.push(v);",
          "note": "Removing `u` unlocks neighbors once all their incoming edges are satisfied."
        }
      ],
      "dryRun": [
        {
          "step": "Build edges",
          "detail": "Edges: 5->2, 5->0, 4->0, 4->1, 2->3, 3->1."
        },
        {
          "step": "Try addEdge(1, 5)",
          "detail": "Calls `hasPath(5, 1)`. BFS from 5 visits 2 -> 3 -> 1 and returns true, so `1 -> 5` is rejected."
        },
        {
          "step": "Initial in-degrees",
          "detail": "indeg = {0:2, 1:2, 2:1, 3:1, 4:0, 5:0}. Queue starts with [4, 5]."
        },
        {
          "step": "Pop & update",
          "detail": "Pop 4 (unlocks none), pop 5 (edges 5->2 then 5->0 unlock 2, 0), pop 2 (unlocks 3), pop 0, pop 3 (unlocks 1), pop 1 -> order `4 5 2 0 3 1`."
        }
      ],
      "timeComplexity": "Cycle check `hasPath`: O(V + E) per edge insertion. Kahn's topological sort: O(V + E) time and O(V) extra space."
    }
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
