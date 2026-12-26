window.DSA_REGISTER_DS({
  "id": "edge-list",
  "num": 43,
  "category": "D",
  "title": "Edge List",
  "shortDesc": "The simplest graph representation storing a flat contiguous array of explicit Edge{u, v, w} structs — ideal for Kruskal's MST, Bellman-Ford, and input parsing.",
  "parentRelationship": "One of the three core **Graph Representations** (alongside **Adjacency Matrix** #41 and **Adjacency List** #42) used to store any **Graph** (#36). Directly powers **Kruskal's MST** (with **DSU** #45) and **Bellman-Ford**.",
  "tags": [
    "Graph Representation",
    "Flat Edge Array",
    "Kruskal's MST",
    "Bellman-Ford",
    "O(E) Space"
  ],
  "intro": {
    "what": "An **Edge List** stores a graph as a flat array/vector of edge records `Edge{u, v, w}` (plus optionally a vertex set if isolated vertices exist). Every edge appears exactly **once** — even in undirected graphs.",
    "purpose": "To provide minimal, cache-friendly, sortable storage for algorithms that repeatedly sweep through **every edge globally** rather than exploring neighbors of one vertex.",
    "whyDeveloped": "When algorithms like Kruskal's MST or Bellman-Ford don't care about per-vertex neighbor lists, building an adjacency matrix or list wastes memory and indirection. Most graph input formats (CSVs, competitive programming stdin, LeetCode `edges[][]`) are already Edge Lists!",
    "problemSolved": "Allows `std::sort` on all edges in `O(E log E)` and blazingly sequential, zero-pointer-chasing iteration over all edges in `O(E)`.",
    "whereUsed": [
      "Kruskal's Minimum Spanning Tree (sort edges by weight + Disjoint Set Union)",
      "Bellman-Ford shortest path algorithm (`V - 1` sequential passes over all edges)",
      "Standard serialization, CSV/file storage, and interview/contest input format",
      "Offline dynamic graph algorithms and edge-batch processing"
    ],
    "whenToUse": [
      "Running **Kruskal's MST** (sort edges by weight) or **Bellman-Ford** (relax all edges `V - 1` times)",
      "Reading, serializing, or passing graph inputs cleanly",
      "Graph has minimal vertex metadata and you need minimum possible edge storage (`O(E)`)"
    ],
    "whenToAvoid": [
      "Running BFS, DFS, Dijkstra, or frequent neighbor queries directly — scanning the entire edge list per vertex turns `O(V + E)` into **`O(V * E)`**!",
      "Frequent `hasEdge(u, v)` lookups — scanning takes `O(E)` vs `O(1)` in a matrix"
    ]
  },
  "internalWorking": {
    "overview": "Our from-scratch class stores two flat heap arrays (`int* vertices` and `Edge* edges`), doubling capacity whenever full. Unlike an Adjacency List, undirected edges are stored **once** as `{u, v, w}`; lookup helpers check both `(u, v)` and `(v, u)` when `!directed`.",
    "memoryLayout": "Every `Edge{u, v, w}` is just 12 contiguous bytes (three 32-bit `int`s) packed back-to-back in memory with zero pointer overhead — maximizing CPU L1/L2 cache line utilization during full-list scans and `std::sort`.",
    "organization": "No ordering is required on insert (`O(1)` append without duplicate checks), though `sortByWeight()` puts edges in ascending weight order ready for Kruskal's MST. Notice isolated vertices (degree 0) would be invisible without the separate `vertices` array!",
    "accessMechanism": "Appending is `O(1)` amortized. Checking `hasEdge(u, v)`, finding neighbors of `u`, or deleting incident edges performs a linear scan over `edges[0..eCount-1]` in `O(E)` time.",
    "properties": [
      "Stores each edge **exactly once** (even for undirected graphs): `12 * E` bytes for `int` endpoints & weights.",
      "Supports **parallel edges** (multigraphs) and **self-loops** natively.",
      "Isolated vertices MUST be tracked separately (since they appear in zero `Edge` records).",
      "Running BFS/DFS directly on an Edge List takes **`O(V * E)`** — convert to an Adjacency List first in `O(V + E)` if you need traversals!",
      "Sorting the entire graph by weight is a single `std::sort(edges.begin(), edges.end(), cmp)` call."
    ],
    "allocation": "Raw contiguous dynamic buffers (`vertices` and `edges`) double capacity via `growVertices()` / `growEdges()`. Freed completely in the destructor.",
    "pointersRefs": "Zero per-edge pointers! All edges live in a single flat array block, giving exceptional memory density and zero heap fragmentation.",
    "diagram": "Undirected Weighted Graph (V = 5, E = 5):\n  (10,20,4), (10,30,2), (20,40,5), (30,40,1), (30,50,7)\n\nFlat Edge Array in Memory (contiguous 12-byte structs, NO pointers!):\n  idx 0: { u:10, v:20, w:4 }\n  idx 1: { u:10, v:30, w:2 }\n  idx 2: { u:20, v:40, w:5 }\n  idx 3: { u:30, v:40, w:1 }\n  idx 4: { u:30, v:50, w:7 }\n\nAfter sortByWeight() -> Kruskal's MST picks: (30,40,1), (10,30,2), (10,20,4), (30,50,7)"
  },
  "crud": {
    "create": {
      "summary": "Track vertices in the vertex array and append explicit `Edge{u, v, w}` structs to the flat edge buffer.",
      "details": [
        "`addVertex(label)`: inserts a unique vertex so isolated nodes are preserved.",
        "`addEdge(u, v, w)`: validates endpoints, checks duplicates, doubles capacity if full, and appends `Edge{u, v, w}` (stored only once even when undirected)."
      ]
    },
    "read": {
      "summary": "Scan the flat array for `hasEdge`, sort globally by weight, or run BFS/DFS (which scans edges per popped vertex).",
      "details": [
        "`hasEdge(u, v)`: checks both `(u, v)` and `(v, u)` in undirected mode.",
        "`sortByWeight()`: orders edges ascending by weight for Kruskal's MST."
      ]
    },
    "update": {
      "summary": "Rewrite matching vertex labels across all edges, or mutate an edge's weight in place.",
      "details": [
        "`updateVertex(oldLabel, newLabel)`: updates the vertex array and scans `edges[]` replacing `oldLabel` in both `.u` and `.v` fields.",
        "`updateEdgeWeight(u, v, newWeight)`: locates the single `Edge` record and updates `.w` directly."
      ]
    },
    "deleteOp": {
      "summary": "Remove a single edge by shifting subsequent entries, or delete a vertex and compact out every incident edge in one pass.",
      "details": [
        "`removeEdge(u, v)`: finds the edge and shifts trailing records left.",
        "`deleteVertex(label)`: removes `label` from `vertices[]`, then uses a two-pointer `read`/`write` compaction loop to discard every edge where `u == label || v == label` in `O(E)`."
      ]
    },
    "dryRun": [
      {
        "step": "1. Empty",
        "operation": "EdgeListGraph g(false)",
        "state": "vertices=[], edges=[]"
      },
      {
        "step": "2. Create",
        "operation": "addVertex(10..50); addEdge(10,20,4),(10,30,2),(20,40,5),(30,40,1),(30,50,7)",
        "state": "5 vertices, 5 contiguous Edge structs"
      },
      {
        "step": "3. Sort & Traverse",
        "operation": "sortByWeight(); bfs(10); dfs(10)",
        "state": "Order: (30,40,1),(10,30,2),(10,20,4),(20,40,5),(30,50,7) | BFS: 10 20 30 40 50"
      },
      {
        "step": "4. Update",
        "operation": "updateVertex(30, 35); updateEdgeWeight(10, 35, 9)",
        "state": "All 30 endpoints -> 35; (10,35) weight 2->9"
      },
      {
        "step": "5. Delete",
        "operation": "removeEdge(10,20); deleteVertex(20)",
        "state": "Compacted to 3 edges: (35,40,1), (35,50,7), (10,35,9)"
      },
      {
        "step": "6. Final",
        "operation": "display()",
        "state": "V = {10,35,40,50}, E = 3 flat Edge structs"
      }
    ],
    "specialCases": {
      "summary": "Edge Lists trade neighbor-lookup speed for extreme simplicity and global-edge performance.",
      "limitations": [
        {
          "title": "Slow Neighbor Iteration & BFS/DFS",
          "explanation": "Finding the neighbors of a single vertex requires scanning ALL `E` edges, degrading BFS/DFS from `O(V + E)` to `O(V * E)`.",
          "workaround": "Keep the Edge List for input/Kruskal/Bellman-Ford, and convert to an **Adjacency List** (`O(V + E)`) before running BFS, DFS, or Dijkstra.",
          "complexity": "O(V * E) direct / O(V + E) converted"
        },
        {
          "title": "Isolated Vertices Are Invisible Without a Vertex List",
          "explanation": "A degree-0 vertex never appears in any `Edge{u, v, w}` struct.",
          "workaround": "Explicitly store `V` or a `vertices` set/array alongside `edges` (as done in both implementations here).",
          "complexity": "O(V) space"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <iostream>\n#include <queue>\n#include <algorithm>\nusing namespace std;\n\nstruct Edge { int u, v, w; };\n\nconst int MAXV = 20, MAXE = 100;\nint n = 5, eCount = 0;\nEdge edges[MAXE];\nint label[MAXV] = {10, 20, 30, 40, 50};\nbool active[MAXV] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v, int w) {\n    edges[eCount++] = {u, v, w};\n}\n\nbool hasEdge(int u, int v) {\n    for (int i = 0; i < eCount; i++)\n        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u))\n            return true;\n    return false;\n}\n\nvoid updateEdge(int u, int v, int w) {\n    for (int i = 0; i < eCount; i++)\n        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u))\n            edges[i].w = w;\n}\n\nvoid removeEdge(int u, int v) {\n    for (int i = 0; i < eCount; i++) {\n        if ((edges[i].u == u && edges[i].v == v) || (edges[i].u == v && edges[i].v == u)) {\n            edges[i] = edges[--eCount];\n            return;\n        }\n    }\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    int k = 0;\n    for (int i = 0; i < eCount; i++)\n        if (edges[i].u != v && edges[i].v != v) edges[k++] = edges[i];\n    eCount = k;\n}\n\nvoid sortByWeight() {\n    for (int i = 0; i < eCount - 1; i++)\n        for (int j = 0; j < eCount - 1 - i; j++)\n            if (edges[j].w > edges[j + 1].w) swap(edges[j], edges[j + 1]);\n}\n\nvoid display() {\n    cout << \"Edges (\" << eCount << \"):\\n\";\n    for (int i = 0; i < eCount; i++)\n        cout << \"  (\" << label[edges[i].u] << \" -- \" << label[edges[i].v] << \", w=\" << edges[i].w << \")\\n\";\n}\n\nvoid bfs(int start) {\n    bool vis[MAXV] = {false}; queue<int> q;\n    vis[start] = true; q.push(start);\n    cout << \"BFS(\" << label[start] << \"): \";\n    while (!q.empty()) {\n        int cur = q.front(); q.pop(); cout << label[cur] << \" \";\n        for (int i = 0; i < eCount; i++) {\n            int nxt = (edges[i].u == cur) ? edges[i].v : (edges[i].v == cur ? edges[i].u : -1);\n            if (nxt != -1 && active[nxt] && !vis[nxt]) { vis[nxt] = true; q.push(nxt); }\n        }\n    }\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);\n    addEdge(2, 3, 1); addEdge(2, 4, 7);\n    cout << \"Initial Edge List:\\n\"; display();\n    sortByWeight();\n    cout << \"\\nAfter sortByWeight (Kruskal-ready):\\n\"; display();\n    cout << \"hasEdge(10, 30): \" << (hasEdge(0, 2) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0);\n    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);\n    cout << \"\\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\\n\";\n    display(); bfs(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Edge List:\nEdges (5):\n  (10 -- 20, w=4)\n  (10 -- 30, w=2)\n  (20 -- 40, w=5)\n  (30 -- 40, w=1)\n  (30 -- 50, w=7)\n\nAfter sortByWeight (Kruskal-ready):\nEdges (5):\n  (30 -- 40, w=1)\n  (10 -- 30, w=2)\n  (10 -- 20, w=4)\n  (20 -- 40, w=5)\n  (30 -- 50, w=7)\nhasEdge(10, 30): true\nBFS(10): 10 30 20 40 50 \n\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\nEdges (3):\n  (10 -- 30, w=9)\n  (10 -- 20, w=4)\n  (30 -- 50, w=7)\nBFS(10): 10 30 20 50 \n",
    "codeSections": [
      {
        "title": "Flat Edge Struct Array",
        "explanation": "`struct Edge { int u, v, w; }; Edge edges[100];` packs every edge into a single flat array — the simplest graph representation in existence."
      },
      {
        "title": "O(E) Lookup, Update & Delete",
        "explanation": "`hasEdge` and `updateEdge` scan `edges[0..eCount-1]`; `removeEdge` swaps with the last edge; `removeVertex` compacts remaining edges in one pass."
      },
      {
        "title": "Sort by Weight (Kruskal-Ready)",
        "explanation": "Sorting `edges[]` by `w` directly prepares the graph for Kruskal's MST algorithm."
      },
      {
        "title": "Direct Edge-List BFS",
        "explanation": "BFS scans `edges[]` at each popped vertex to find incident neighbors without converting to an adjacency list (O(V·E) total)."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<Edge> + std::sort",
    "stlNote": "`vector<Edge>` with `std::sort` and a simple comparator function is the universal C++ Edge List for Kruskal's MST and Bellman-Ford.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Edge { int u, v, w; };\n\nbool cmpWeight(Edge a, Edge b) {\n    return a.w < b.w;\n}\n\nint main() {\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}\n    };\n    sort(edges.begin(), edges.end(), cmpWeight);\n\n    // Update edge (0,2) weight to 9\n    for (auto& e : edges)\n        if ((e.u == 0 && e.v == 2) || (e.u == 2 && e.v == 0)) e.w = 9;\n\n    // Remove all edges touching vertex 3\n    vector<Edge> keep;\n    for (auto e : edges) if (e.u != 3 && e.v != 3) keep.push_back(e);\n    edges = keep;\n\n    cout << \"Remaining edges (\" << edges.size() << \"):\\n\";\n    for (auto e : edges)\n        cout << \"  (\" << e.u << \" -- \" << e.v << \", w=\" << e.w << \")\\n\";\n    return 0;\n}\n",
    "stlOutput": "Remaining edges (3):\n  (0 -- 2, w=9)\n  (0 -- 1, w=4)\n  (2 -- 4, w=7)\n",
    "stlHighlights": [
      {
        "aspect": "One-Line Kruskal Sort",
        "detail": "`sort(edges.begin(), edges.end(), cmpWeight)` orders edges in `O(E log E)`."
      },
      {
        "aspect": "No Lambda Needed",
        "detail": "A plain 3-line `cmpWeight` function is easy to read and write in exams."
      },
      {
        "aspect": "Clean Filtering",
        "detail": "Copying edges that do not touch vertex 3 drops incident edges safely in one loop."
      }
    ],
    "codeGuide": {
      "problem": "Store a weighted undirected graph as a flat Edge List supporting CRUD, weight sorting for Kruskal's MST, and BFS.",
      "approach": [
        "Define `struct Edge { int u, v, w; };` and store edges in `Edge edges[100]` with count `eCount`.",
        "Swap-with-last deletes a single edge quickly; one-pass compaction deletes all edges touching a removed vertex.",
        "Sort edges by weight ascending and run BFS directly by scanning `edges[]`."
      ],
      "explanation": [
        {
          "line": "struct Edge { int u, v, w; };",
          "note": "Represents one undirected weighted edge with endpoints `u`, `v` and weight `w`."
        },
        {
          "line": "edges[i] = edges[--eCount];",
          "note": "Deletes edge `i` in O(1) after finding it by overwriting it with the last edge."
        },
        {
          "line": "if (edges[i].u != v && edges[i].v != v) edges[k++] = edges[i];",
          "note": "Compacts the array in place to strip all edges touching deleted vertex `v`."
        },
        {
          "line": "int nxt = (edges[i].u == cur) ? edges[i].v : (edges[i].v == cur ? edges[i].u : -1);",
          "note": "Checks both directions since edges are undirected."
        }
      ],
      "dryRun": [
        {
          "step": "Initial & sort",
          "detail": "Sorts 5 edges by weight: 30-40(1), 10-30(2), 10-20(4), 20-40(5), 30-50(7)."
        },
        {
          "step": "BFS(10)",
          "detail": "Scans `edges[]` for 10's neighbors -> discovers 30 and 20 -> then 40 and 50."
        },
        {
          "step": "After mutations",
          "detail": "10-30 becomes 9; edges touching vertex 40 are compacted away, leaving 3 edges."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Check/Update/Remove edge: O(E) | Remove vertex: O(E) | BFS (direct): O(V · E) | Space: O(V + E)"
    },
    "stlGuide": {
      "problem": "Store, sort by weight, update, and filter edges using `std::vector<Edge>` and `std::sort`.",
      "approach": [
        "Initialize `vector<Edge>` with `{u, v, w}` triples.",
        "Sort with `std::sort` and a simple comparator function `cmpWeight`.",
        "Update an edge in place and rebuild `keep` to drop edges touching vertex 3."
      ],
      "explanation": [
        {
          "line": "bool cmpWeight(Edge a, Edge b) { return a.w < b.w; }",
          "note": "Orders edges from smallest weight to largest."
        },
        {
          "line": "sort(edges.begin(), edges.end(), cmpWeight);",
          "note": "Prepares the edge list for Kruskal's MST in O(E log E)."
        },
        {
          "line": "if (e.u != 3 && e.v != 3) keep.push_back(e);",
          "note": "Simple alternative to `remove_if` with zero lambda syntax."
        }
      ],
      "dryRun": [
        {
          "step": "Sort",
          "detail": "Edges ordered: (2,3,1), (0,2,2), (0,1,4), (1,3,5), (2,4,7)."
        },
        {
          "step": "Update & filter",
          "detail": "(0,2) becomes weight 9; (2,3) and (1,3) are removed, leaving 3 edges."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Sort: O(E log E) | Update/Filter: O(E) | Space: O(E)"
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
        "why": "Flat vertex array + one `Edge{u, v, w}` per edge (O(E) if vertices are just `0..V-1`)."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "Unchecked append is O(1) amortized; checking duplicate edges scans `E` entries."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`hasEdge(u, v)` performs a linear scan over the edge buffer."
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "Accessing edge #i is O(1), but finding edge `(u, v)` scans up to E edges."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`updateVertex` and `updateEdgeWeight` sweep the flat array once."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(E)",
        "worst": "O(E)",
        "space": "O(1)",
        "why": "`removeEdge` shifts trailing edges; `deleteVertex` compacts out incident edges in one O(E) pass."
      },
      {
        "op": "Traversal",
        "best": "O(V * E)",
        "avg": "O(V * E)",
        "worst": "O(V * E)",
        "space": "O(V)",
        "why": "Scanning all E edges per popped vertex is quadratic — convert to Adjacency List for O(V + E)!"
      }
    ],
    "note": "An **Edge List** shines for **edge-centric algorithms** (Kruskal's MST `O(E log E)`, Bellman-Ford `O(V * E)`). Never run BFS/DFS/Dijkstra directly on it in production — build a temporary Adjacency List first."
  },
  "practicalUses": {
    "realWorld": [
      "Database tables, CSV exports, and REST API payloads representing network links",
      "Transport, flight, and transaction log streams arriving edge by edge"
    ],
    "programming": [
      "Intermediate input format parsed into Adjacency List or Matrix",
      "Offline edge sorting, filtering, and deduplication pipelines"
    ],
    "competitive": [
      "Kruskal's MST paired with Disjoint Set Union (DSU) (#45)",
      "Bellman-Ford shortest paths and negative-cycle detection",
      "Most problem statements give edges as `vector<vector<int>> edges`"
    ],
    "interviews": [
      "Min Cost to Connect All Points (Kruskal's on generated Edge List)",
      "Cheapest Flights Within K Stops (Bellman-Ford relaxes edge list `K+1` times!)",
      "Redundant Connection (feed edge list directly into Union-Find)"
    ],
    "algorithms": [
      "Kruskal's Minimum Spanning Tree (with DSU)",
      "Bellman-Ford Shortest Paths & Negative Cycle Detection",
      "Borůvka's MST & Edge-Sorting Offline Queries"
    ],
    "problems": [
      "LeetCode 787 — Cheapest Flights Within K Stops",
      "LeetCode 684 — Redundant Connection",
      "LeetCode 1584 — Min Cost to Connect All Points",
      "LeetCode 1135 — Connecting Cities With Minimum Cost",
      "LeetCode 1489 — Find Critical and Pseudo-Critical Edges in MST"
    ]
  }
});
