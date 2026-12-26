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
    "scratchCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <climits>\nusing namespace std;\n\nconst int MAX = 20;\nint n = 5;\nvector<pair<int, int>> adj[MAX];\nbool active[MAX] = {true, true, true, true, true};\n\nvoid addEdge(int u, int v, int w) {\n    adj[u].push_back({v, w});\n    adj[v].push_back({u, w});\n}\n\nbool hasEdge(int u, int v) {\n    if (!active[u] || !active[v]) return false;\n    for (auto e : adj[u]) if (e.first == v) return true;\n    return false;\n}\n\nvoid updateWeight(int u, int v, int w) {\n    for (auto& e : adj[u]) if (e.first == v) e.second = w;\n    for (auto& e : adj[v]) if (e.first == u) e.second = w;\n}\n\nvoid removeEdge(int u, int v) {\n    for (int i = 0; i < (int)adj[u].size(); i++)\n        if (adj[u][i].first == v) { adj[u].erase(adj[u].begin() + i); break; }\n    for (int i = 0; i < (int)adj[v].size(); i++)\n        if (adj[v][i].first == u) { adj[v].erase(adj[v].begin() + i); break; }\n}\n\nvoid removeVertex(int v) {\n    active[v] = false;\n    for (auto e : adj[v]) removeEdge(e.first, v);\n    adj[v].clear();\n}\n\nvoid display() {\n    for (int i = 0; i < n; i++) {\n        if (!active[i]) continue;\n        cout << i << \" -> \";\n        for (auto e : adj[i]) cout << e.first << \"(w=\" << e.second << \") \";\n        cout << \"\\n\";\n    }\n}\n\nvoid bfs(int start) {\n    bool visited[MAX] = {false}; queue<int> q;\n    visited[start] = true; q.push(start);\n    cout << \"BFS(\" << start << \"): \";\n    while (!q.empty()) {\n        int u = q.front(); q.pop(); cout << u << \" \";\n        for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) { visited[e.first] = true; q.push(e.first); }\n    }\n    cout << \"\\n\";\n}\n\nvoid dijkstra(int src) {\n    int dist[MAX]; bool done[MAX] = {false};\n    for (int i = 0; i < n; i++) dist[i] = INT_MAX;\n    dist[src] = 0;\n    for (int step = 0; step < n; step++) {\n        int u = -1;\n        for (int i = 0; i < n; i++)\n            if (active[i] && !done[i] && (u == -1 || dist[i] < dist[u])) u = i;\n        if (u == -1 || dist[u] == INT_MAX) break;\n        done[u] = true;\n        for (auto e : adj[u])\n            if (active[e.first] && dist[u] + e.second < dist[e.first])\n                dist[e.first] = dist[u] + e.second;\n    }\n    cout << \"Dijkstra from \" << src << \": \";\n    for (int i = 0; i < n; i++)\n        if (active[i]) cout << i << \"=\" << (dist[i] == INT_MAX ? -1 : dist[i]) << \" \";\n    cout << \"\\n\";\n}\n\nint main() {\n    addEdge(0, 1, 4); addEdge(0, 2, 1); addEdge(2, 1, 2);\n    addEdge(1, 3, 1); addEdge(2, 3, 5); addEdge(3, 4, 3);\n    cout << \"Initial Weighted Graph:\\n\"; display();\n    cout << \"hasEdge(0, 2): \" << (hasEdge(0, 2) ? \"true\" : \"false\") << \"\\n\";\n    bfs(0); dijkstra(0);\n    updateWeight(0, 2, 10); removeEdge(1, 3); removeVertex(4);\n    cout << \"\\nAfter update(0-2=10), removeEdge(1-3), removeVertex(4):\\n\";\n    display(); dijkstra(0);\n    return 0;\n}\n",
    "scratchOutput": "Initial Weighted Graph:\n0 -> 1(w=4) 2(w=1) \n1 -> 0(w=4) 2(w=2) 3(w=1) \n2 -> 0(w=1) 1(w=2) 3(w=5) \n3 -> 1(w=1) 2(w=5) 4(w=3) \n4 -> 3(w=3) \nhasEdge(0, 2): true\nBFS(0): 0 1 2 3 4 \nDijkstra from 0: 0=0 1=3 2=1 3=4 4=7 \n\nAfter update(0-2=10), removeEdge(1-3), removeVertex(4):\n0 -> 1(w=4) 2(w=10) \n1 -> 0(w=4) 2(w=2) \n2 -> 0(w=10) 1(w=2) 3(w=5) \n3 -> 2(w=5) \nDijkstra from 0: 0=0 1=4 2=6 3=11 \n",
    "codeSections": [
      {
        "title": "Weighted Pair Adjacency List",
        "explanation": "`vector<pair<int, int>> adj[20]` stores `{neighbor, weight}` pairs for every vertex with simple 0-based indexing."
      },
      {
        "title": "Weight Update & Edge/Vertex CRUD",
        "explanation": "`updateWeight` modifies both directions in place; `removeEdge` finds and erases the matching pair; `removeVertex` cleans up all neighbor links."
      },
      {
        "title": "Simple O(V²) Dijkstra",
        "explanation": "Textbook exam Dijkstra: picks the closest unvisited active vertex each step and relaxes all of its outgoing edges."
      },
      {
        "title": "BFS Traversal",
        "explanation": "Traverses vertices by hop count ignoring edge weights, contrasting with Dijkstra's minimum-cost order."
      }
    ],
    "stlApplicable": true,
    "stlName": "std::vector<std::vector<std::pair<int, int>>> + priority_queue",
    "stlNote": "For fast shortest paths on sparse graphs, pair `vector<vector<pair<int,int>>>` with a min-heap `priority_queue` storing `{distance, vertex}`.",
    "stlCode": "#include <iostream>\n#include <vector>\n#include <queue>\n#include <climits>\nusing namespace std;\n\nvoid addEdge(vector<vector<pair<int, int>>>& adj, int u, int v, int w) {\n    adj[u].push_back({v, w});\n    adj[v].push_back({u, w});\n}\n\nint main() {\n    int n = 5;\n    vector<vector<pair<int, int>>> adj(n);\n    addEdge(adj, 0, 1, 4); addEdge(adj, 0, 2, 1); addEdge(adj, 2, 1, 2);\n    addEdge(adj, 1, 3, 1); addEdge(adj, 2, 3, 5); addEdge(adj, 3, 4, 3);\n\n    vector<int> dist(n, INT_MAX);\n    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\n    dist[0] = 0; pq.push({0, 0});\n    while (!pq.empty()) {\n        int d = pq.top().first, u = pq.top().second; pq.pop();\n        if (d > dist[u]) continue;\n        for (auto e : adj[u]) {\n            if (dist[u] + e.second < dist[e.first]) {\n                dist[e.first] = dist[u] + e.second;\n                pq.push({dist[e.first], e.first});\n            }\n        }\n    }\n    cout << \"Dijkstra from 0: \";\n    for (int i = 0; i < n; i++) cout << i << \"=\" << dist[i] << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "stlOutput": "Dijkstra from 0: 0=0 1=3 2=1 3=4 4=7 \n",
    "stlHighlights": [
      {
        "aspect": "Min-Heap Priority Queue",
        "detail": "`greater<pair<int,int>>` turns `priority_queue` into a min-heap ordered by distance first."
      },
      {
        "aspect": "Lazy Deletion Check",
        "detail": "`if (d > dist[u]) continue;` skips outdated heap entries in O(1)."
      },
      {
        "aspect": "Fast Sparse Complexity",
        "detail": "Improves Dijkstra from `O(V²)` to `O((V + E) log V)`."
      }
    ],
    "codeGuide": {
      "problem": "Implement a weighted undirected graph with edge weight updates, deletions, BFS, and Dijkstra's shortest-path algorithm.",
      "approach": [
        "Store `{neighbor, weight}` inside `vector<pair<int, int>> adj[20]`.",
        "Keep `active[]` for soft vertex deletion.",
        "Implement array-based O(V²) Dijkstra (easiest to memorize for college exams) alongside BFS."
      ],
      "explanation": [
        {
          "line": "adj[u].push_back({v, w});",
          "note": "`e.first` is the neighbor vertex and `e.second` is the edge weight."
        },
        {
          "line": "for (auto& e : adj[u]) if (e.first == v) e.second = w;",
          "note": "Reference `&` updates the stored weight directly instead of modifying a copy."
        },
        {
          "line": "if (active[i] && !done[i] && (u == -1 || dist[i] < dist[u])) u = i;",
          "note": "Selects the unvisited active vertex with the smallest tentative distance."
        },
        {
          "line": "if (dist[u] + e.second < dist[e.first]) dist[e.first] = dist[u] + e.second;",
          "note": "Edge relaxation updates shorter paths through `u`."
        }
      ],
      "dryRun": [
        {
          "step": "Initial Dijkstra(0)",
          "detail": "0->2(1)->1(3)->3(4)->4(7). Even though 0-1 costs 4, going 0->2->1 costs only 3!"
        },
        {
          "step": "After mutations",
          "detail": "0-2 becomes 10, 1-3 is removed, vertex 4 is deleted. New distances: 0=0, 1=4, 2=6, 3=11."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Update/Remove edge: O(deg) | BFS: O(V + E) | Dijkstra (array): O(V²)"
    },
    "stlGuide": {
      "problem": "Run fast Dijkstra's shortest path on a weighted graph using STL `priority_queue`.",
      "approach": [
        "Store edges as `{neighbor, weight}` in `vector<vector<pair<int, int>>>`.",
        "Push `{distance, vertex}` into a min-heap so the smallest distance is always popped first.",
        "Skip stale heap entries whenever `d > dist[u]`."
      ],
      "explanation": [
        {
          "line": "priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;",
          "note": "Orders pairs ascending by `.first` (distance)."
        },
        {
          "line": "if (d > dist[u]) continue;",
          "note": "Ignores older, longer distances still sitting in the heap."
        },
        {
          "line": "pq.push({dist[e.first], e.first});",
          "note": "Pushes newly improved distance for neighbor `e.first`."
        }
      ],
      "dryRun": [
        {
          "step": "Pop (0,0)",
          "detail": "Relaxes 1->4 and 2->1."
        },
        {
          "step": "Pop (1,2)",
          "detail": "Improves 1 from 4 to 3 (via 0->2->1) and sets 3->6."
        },
        {
          "step": "Final",
          "detail": "Distances settle to 0=0, 1=3, 2=1, 3=4, 4=7."
        }
      ],
      "timeComplexity": "Add edge: O(1) | Dijkstra (min-heap): O((V + E) log V) | Space: O(V + E)"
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
