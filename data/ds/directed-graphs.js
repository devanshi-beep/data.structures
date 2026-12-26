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
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nvector<int> adj[MAX];\nchar label[MAX] = {'A', 'B', 'C', 'D', 'E'};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v) {\n    adj[u].push_back(v);\n}\n\nbool hasEdge(int u, int v) {\n    if (!active[u] || !active[v]) return false;\n    for (int x : adj[u]) if (x == v) return true;\n    return false;\n}\n\nvoid removeEdge(int u, int v) {\n    adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    adj[v].clear();\n    for (int i = 0; i < n; i++) removeEdge(i, v);\n}\n\nint inDegree(int v) {\n    int cnt = 0;\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        for (int x : adj[i]) if (x == v) cnt++;\n    }\n    return cnt;\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << label[i] << \" [in=\" << inDegree(i) << \", out=\" << adj[i].size() << \"] -> \";\n        for (int x : adj[i]) if (active[x]) cout << label[x] << \" \";\n        cout << \"\\n\";\n    }\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false};\n    queue<int> q;\n    visited[start] = true; q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        cout << label[u] << \" \";\n        for (int v : adj[u]) {\n            if (active[v] && !visited[v]) { visited[v] = true; q.push(v); }\n        }\n    }\n    cout << \"\\n\";\n}\n\nvoid dfsHelper(int u, bool visited[]) {\n    visited[u] = true; cout << label[u] << \" \";\n    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited);\n}\n\nvoid dfs(int start) {\n    bool visited[MAX] = {false};\n    cout << \"DFS(\" << label[start] << \"): \";\n    dfsHelper(start, visited);\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3);\n    addEdge(2, 3); addEdge(3, 4); addEdge(4, 2);\n    cout << \"Initial Directed Graph:\\n\"; display();\n    cout << \"hasEdge(A->B): \" << (hasEdge(0, 1) ? \"true\" : \"false\")\n         << \" | hasEdge(B->A): \" << (hasEdge(1, 0) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0); dfs(0);\n    label[4] = 'Z'; removeEdge(0, 2); removeVertex(3);\n    cout << \"\\nAfter rename(E->Z), removeEdge(A->C), removeVertex(D):\\n\";\n    display(); bfs(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Directed Graph:\nA [in=0, out=2] -> B C \nB [in=1, out=1] -> D \nC [in=2, out=1] -> D \nD [in=2, out=1] -> E \nE [in=1, out=1] -> C \nhasEdge(A->B): true | hasEdge(B->A): false\nBFS(A): A B C D E \nDFS(A): A B D E C \n\nAfter rename(E->Z), removeEdge(A->C), removeVertex(D):\nA [in=0, out=1] -> B \nB [in=1, out=0] -> \nC [in=1, out=0] -> \nZ [in=0, out=1] -> C \nBFS(A): A B \n",
    "codeSections": [
      {
        "title": "One-Way Adjacency List",
        "explanation": "`addEdge(u, v)` pushes `v` only into `adj[u]`, modeling a strict one-way edge `u -> v`."
      },
      {
        "title": "In-Degree & Out-Degree",
        "explanation": "`out-degree` is simply `adj[i].size()`, while `inDegree(v)` counts how many active vertices list `v` as an outgoing neighbor."
      },
      {
        "title": "Erase-Remove Edge Deletion",
        "explanation": "`removeEdge` uses the standard `erase(remove(...))` idiom; `removeVertex` clears `adj[v]` and removes incoming edges to `v`."
      },
      {
        "title": "Directional BFS & DFS",
        "explanation": "Traversals follow outgoing edges only, so unreachable vertices or reverse links are never visited."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::vector<int>>",
    "stlNote": "Pairing `std::map` with `std::vector<int>` supports arbitrary vertex labels while keeping outgoing lists compact and printing vertices in sorted order.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <vector>\n#include <queue>\n#include <set>\n#include <algorithm>\nusing namespace std;\n\nvoid addEdge(map<int, vector<int>>& g, int u, int v) {\n    g[u].push_back(v);\n    g[v];\n}\n\nvoid removeEdge(map<int, vector<int>>& g, int u, int v) {\n    g[u].erase(remove(g[u].begin(), g[u].end(), v), g[u].end());\n}\n\nint main() {\n    map<int, vector<int>> g;\n    addEdge(g, 10, 20); addEdge(g, 10, 30);\n    addEdge(g, 20, 40); addEdge(g, 30, 40); addEdge(g, 40, 30);\n    removeEdge(g, 10, 30);\n\n    for (auto& p : g) {\n        cout << p.first << \" -> \";\n        for (int v : p.second) cout << v << \" \";\n        cout << \"\\n\";\n    }\n    set<int> vis; queue<int> q;\n    vis.insert(10); q.push(10);\n    cout << \"BFS(10): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (int v : g[u]) if (!vis.count(v)) { vis.insert(v); q.push(v); }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "10 -> 20 \n20 -> 40 \n30 -> 40 \n40 -> 30 \nBFS(10): 10 20 40 30 \n",
    "stlHighlights": [
      {
        "aspect": "One-Line Vertex Creation",
        "detail": "`g[v];` ensures destination-only vertices still appear in the map with an empty outgoing vector."
      },
      {
        "aspect": "Erase-Remove Idiom",
        "detail": "Cleanly removes directed edges `u -> v` from the vector without manual shifting loops."
      },
      {
        "aspect": "Sorted Display",
        "detail": "`std::map` keeps vertex IDs ordered automatically during printing."
      }
    ],
    "codeGuide": {
      "problem": "Implement a directed graph (digraph) showing one-way edges, in/out-degrees, edge/vertex deletion, BFS, and DFS.",
      "approach": [
        "Store outgoing neighbors of each vertex `u` in `vector<int> adj[20]`.",
        "Keep `label[]` for vertex names and `active[]` for soft deletion.",
        "Use `erase(remove(...))` to remove directed edges cleanly, and traverse only outgoing links during BFS/DFS."
      ],
      "explanation": [
        {
          "line": "adj[u].push_back(v);",
          "note": "Adds only the directed arc `u -> v`, NOT `v -> u`."
        },
        {
          "line": "adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());",
          "note": "Shifts non-matching neighbors forward and shrinks the vector."
        },
        {
          "line": "inDegree(v)",
          "note": "Counts incoming arcs pointing into `v` by scanning all active adjacency lists."
        },
        {
          "line": "hasEdge(0, 1) vs hasEdge(1, 0)",
          "note": "Demonstrates asymmetry: A->B is true while B->A is false."
        }
      ],
      "dryRun": [
        {
          "step": "Initial arcs",
          "detail": "A->B, A->C, B->D, C->D, D->E, E->C form a directed cycle C-D-E-C."
        },
        {
          "step": "Degrees",
          "detail": "A has in=0, out=2; D has in=2, out=1."
        },
        {
          "step": "BFS(A) & DFS(A)",
          "detail": "BFS visits A B C D E; DFS follows A -> B -> D -> E -> C."
        },
        {
          "step": "After deletion",
          "detail": "Removing A->C and D leaves A->B and Z->C; BFS(A) only reaches A B."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Check/Remove edge: O(deg(u)) | Remove vertex: O(V + E) | BFS/DFS: O(V + E)"
    },
    "stlGuide": {
      "problem": "Model a directed graph with arbitrary vertex IDs using `std::map` and `std::vector`.",
      "approach": [
        "Map each vertex ID to its outgoing neighbor vector.",
        "Remove arcs with `erase(remove(...))`.",
        "Run BFS starting from vertex 10 following outgoing edges only."
      ],
      "explanation": [
        {
          "line": "g[u].push_back(v); g[v];",
          "note": "Inserts directed arc and guarantees `v` exists as a key even if it has no outgoing edges."
        },
        {
          "line": "g[u].erase(remove(...), g[u].end());",
          "note": "Deletes edge `10 -> 30`."
        },
        {
          "line": "if (!vis.count(v))",
          "note": "Prevents infinite looping inside the directed cycle 30 <-> 40."
        }
      ],
      "dryRun": [
        {
          "step": "Insert & remove",
          "detail": "Creates 10->20, 10->30, 20->40, 30->40, 40->30, then deletes 10->30."
        },
        {
          "step": "BFS(10)",
          "detail": "10 -> 20 -> 40 -> 30 (cycle check skips 40)."
        }
      ],
      "timeComplexity": "Add edge: O(log V) | Remove edge: O(log V + deg(u)) | BFS: O((V + E) log V)"
    }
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
