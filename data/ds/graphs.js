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
    "scratchCode": "#include <iostream>\n#include <queue>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nint mat[MAX][MAX];\nchar label[MAX] = {'A', 'B', 'C', 'D', 'E'};\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v, int w) {\n    mat[u][v] = w;\n    mat[v][u] = w;\n}\n\nbool hasEdge(int u, int v) {\n    return active[u] && active[v] && mat[u][v] != 0;\n}\n\nvoid updateEdge(int u, int v, int w) {\n    if (hasEdge(u, v)) { mat[u][v] = mat[v][u] = w; }\n}\n\nvoid removeEdge(int u, int v) {\n    mat[u][v] = 0;\n    mat[v][u] = 0;\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (int i = 0; i < n; i++) {\n        mat[v][i] = 0;\n        mat[i][v] = 0;\n    }\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << label[i] << \" -> \";\n        for (int j = 0; j < n; j++) {\n            if (active[j] && mat[i][j] != 0)\n                cout << label[j] << \"(\" << mat[i][j] << \") \";\n        }\n        cout << \"\\n\";\n    }\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false};\n    queue<int> q;\n    visited[start] = true;\n    q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop();\n        cout << label[u] << \" \";\n        for (int v = 0; v < n; v++) {\n            if (active[v] && mat[u][v] != 0 && !visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    cout << \"\\n\";\n}\n\nvoid dfsHelper(int u, bool visited[]) {\n    visited[u] = true;\n    cout << label[u] << \" \";\n    for (int v = 0; v < n; v++) {\n        if (active[v] && mat[u][v] != 0 && !visited[v])\n            dfsHelper(v, visited);\n    }\n}\n\nvoid dfs(int start) {\n    bool visited[MAX] = {false};\n    cout << \"DFS(\" << label[start] << \"): \";\n    dfsHelper(start, visited);\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);\n    addEdge(2, 3, 1); addEdge(2, 4, 7);\n    cout << \"Initial Graph:\\n\"; display();\n    cout << \"hasEdge(A, C): \" << (hasEdge(0, 2) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0); dfs(0);\n    updateEdge(0, 2, 9); label[4] = 'Z'; removeEdge(1, 3); removeVertex(3);\n    cout << \"\\nAfter update(A-C=9, E->Z), removeEdge(B-D), removeVertex(D):\\n\";\n    display(); bfs(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Graph:\nA -> B(4) C(2) \nB -> A(4) D(5) \nC -> A(2) D(1) E(7) \nD -> B(5) C(1) \nE -> C(7) \nhasEdge(A, C): true\nBFS(A): A B C D E \nDFS(A): A B D C E \n\nAfter update(A-C=9, E->Z), removeEdge(B-D), removeVertex(D):\nA -> B(4) C(9) \nB -> A(4) \nC -> A(9) Z(7) \nZ -> C(7) \nBFS(A): A B C Z \n",
    "codeSections": [
      {
        "title": "Graph Arrays (mat, label, active)",
        "explanation": "A 20×20 matrix stores edge weights (0 means no edge), `label[]` stores each vertex name, and `active[]` marks deleted vertices without shifting indices."
      },
      {
        "title": "Edge & Vertex Operations",
        "explanation": "`addEdge`, `hasEdge`, `updateEdge`, and `removeEdge` update both `mat[u][v]` and `mat[v][u]` in O(1) time. `removeVertex` clears the vertex's row and column and sets `active[v] = false`."
      },
      {
        "title": "BFS Traversal (Queue)",
        "explanation": "Uses a FIFO `queue<int>` and `visited[]` array to explore vertices level by level starting from `start`."
      },
      {
        "title": "DFS Traversal (Recursion)",
        "explanation": "`dfsHelper` visits a vertex and recursively jumps to each unvisited active neighbor before backtracking."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::map<int, std::map<int, int>>",
    "stlNote": "C++ has no built-in `std::graph` container. Using `map<int, map<int, int>>` maps each vertex to a sorted map of `(neighbor, weight)` pairs with zero manual array sizing.",
    "stlCode": "#include <iostream>\n#include <map>\n#include <queue>\n#include <set>\nusing namespace std;\n\nvoid addEdge(map<int, map<int, int>>& g, int u, int v, int w) {\n    g[u][v] = w;\n    g[v][u] = w;\n}\n\nvoid removeVertex(map<int, map<int, int>>& g, int v) {\n    for (auto& p : g[v]) g[p.first].erase(v);\n    g.erase(v);\n}\n\nvoid display(map<int, map<int, int>>& g) {\n    for (auto& row : g) {\n        cout << row.first << \" -> \";\n        for (auto& e : row.second)\n            cout << e.first << \"(\" << e.second << \") \";\n        cout << \"\\n\";\n    }\n}\n\nint main() {\n    map<int, map<int, int>> g;\n    addEdge(g, 10, 20, 4); addEdge(g, 10, 30, 2);\n    addEdge(g, 20, 40, 5); addEdge(g, 30, 40, 1); addEdge(g, 30, 50, 7);\n    cout << \"Initial Graph:\\n\"; display(g);\n    g[10][30] = g[30][10] = 9;\n    removeVertex(g, 40);\n    cout << \"\\nAfter update(10-30=9) & removeVertex(40):\\n\"; display(g);\n\n    set<int> vis; queue<int> q;\n    vis.insert(10); q.push(10);\n    cout << \"BFS(10): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (auto& e : g[u]) if (!vis.count(e.first)) { vis.insert(e.first); q.push(e.first); }\n    }\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Initial Graph:\n10 -> 20(4) 30(2) \n20 -> 10(4) 40(5) \n30 -> 10(2) 40(1) 50(7) \n40 -> 20(5) 30(1) \n50 -> 30(7) \n\nAfter update(10-30=9) & removeVertex(40):\n10 -> 20(4) 30(9) \n20 -> 10(4) \n30 -> 10(9) 50(7) \n50 -> 30(7) \nBFS(10): 10 20 30 50 \n",
    "stlHighlights": [
      {
        "aspect": "Arbitrary Vertex IDs",
        "detail": "`map<int, map<int, int>>` supports sparse IDs like 10, 20, 50 without wasting matrix rows."
      },
      {
        "aspect": "Sorted Output",
        "detail": "Both vertices and neighbors stay sorted automatically in ascending order."
      },
      {
        "aspect": "Simple Erase",
        "detail": "`removeVertex` cleans up all neighbor links using `erase(v)` with no shifting."
      }
    ],
    "codeGuide": {
      "problem": "Implement a general weighted undirected graph supporting vertex labels, edge/vertex CRUD operations, BFS, and DFS.",
      "approach": [
        "Store edges in a fixed 0-indexed `int mat[20][20]` grid where 0 means no edge.",
        "Keep vertex names in `label[]` and soft-delete flags in `active[]` so removing a vertex never requires shifting rows/columns.",
        "Use a `queue<int>` for BFS and a recursive helper for DFS, skipping inactive vertices."
      ],
      "explanation": [
        {
          "line": "int mat[MAX][MAX];",
          "note": "Global array is automatically zero-initialized (no edges initially)."
        },
        {
          "line": "mat[u][v] = w; mat[v][u] = w;",
          "note": "Writes both directions so the undirected graph stays symmetric."
        },
        {
          "line": "active[v] = false;",
          "note": "Marks vertex deleted while clearing its row and column edges in a single loop."
        },
        {
          "line": "if (active[v] && mat[u][v] != 0 && !visited[v])",
          "note": "Traversals only follow existing edges to active, unvisited vertices."
        }
      ],
      "dryRun": [
        {
          "step": "Build edges",
          "detail": "A-B(4), A-C(2), B-D(5), C-D(1), C-E(7) are written into both `mat[u][v]` and `mat[v][u]`."
        },
        {
          "step": "BFS(A)",
          "detail": "Queue processes A -> pushes B, C -> pops B pushes D -> pops C pushes E -> prints A B C D E."
        },
        {
          "step": "DFS(A)",
          "detail": "Follows first neighbor recursively: A -> B -> D -> C -> E."
        },
        {
          "step": "Mutations",
          "detail": "A-C becomes 9, E is relabeled Z, edge B-D and vertex D are removed, leaving A, B, C, Z."
        }
      ],
      "timeComplexity": "Add/Check/Update/Remove edge: O(1) | Remove vertex: O(V) | Display/BFS/DFS: O(V²)"
    },
    "stlGuide": {
      "problem": "Model a general weighted undirected graph with arbitrary vertex IDs using only standard STL containers.",
      "approach": [
        "Represent adjacency as `map<int, map<int, int>>` where `g[u][v] = w`.",
        "Update weights directly with `g[u][v] = w`, and remove vertices by erasing `v` from each neighbor's map and then from `g`.",
        "Run BFS using `queue<int>` and `set<int>` for visited IDs."
      ],
      "explanation": [
        {
          "line": "map<int, map<int, int>> g;",
          "note": "Outer key is vertex ID; inner map stores sorted (neighbor, weight) pairs."
        },
        {
          "line": "for (auto& p : g[v]) g[p.first].erase(v);",
          "note": "Deletes reverse edges pointing to vertex `v` before erasing `v` itself."
        },
        {
          "line": "if (!vis.count(e.first))",
          "note": "Checks whether neighbor vertex has already been discovered in BFS."
        }
      ],
      "dryRun": [
        {
          "step": "Insert",
          "detail": "Adds edges 10-20(4), 10-30(2), 20-40(5), 30-40(1), 30-50(7)."
        },
        {
          "step": "Update & delete",
          "detail": "Edge 10-30 changes to 9; vertex 40 and its incident edges disappear."
        },
        {
          "step": "BFS(10)",
          "detail": "Visits 10 -> 20, 30 -> 50 and prints `10 20 30 50`."
        }
      ],
      "timeComplexity": "Add/Update/Check edge: O(log V) | Remove vertex: O(deg(v) log V) | BFS: O((V + E) log V)"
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
