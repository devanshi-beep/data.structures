window.DSA_REGISTER_DS({
  "id": "dsu",
  "num": 45,
  "category": "D",
  "title": "Disjoint Set Union (DSU)",
  "shortDesc": "A near-O(1) structure (Union-Find) that tracks partitioned disjoint sets using path compression and union by rank/size.",
  "parentRelationship": "Conceptual forest of rooted trees stored flat inside arrays; closely related to **Graph** (#36) connectivity and MST algorithms like Kruskal's.",
  "tags": [
    "Union-Find",
    "Path Compression",
    "Union by Rank",
    "Connectivity",
    "Kruskal MST"
  ],
  "intro": {
    "what": "Disjoint Set Union (DSU), also called Union-Find, manages a partition of elements into non-overlapping (disjoint) sets. It supports two signature operations in nearly constant amortized time: **Find** (identify the canonical representative of an element's set) and **Union** (merge two sets into one).",
    "purpose": "To track dynamic connected components efficiently as elements are grouped together over time, without repeatedly running BFS or DFS.",
    "whyDeveloped": "Running BFS/DFS to answer 'are `u` and `v` connected?' after each edge addition costs O(V + E) per query. DSU flattens set trees aggressively so thousands or millions of merge and connectivity queries run in amortized `O(α(n))` time — practically constant.",
    "problemSolved": "Dynamic equivalence relations: grouping accounts, detecting undirected graph cycles during Kruskal's MST, tracking percolation/island merges, and answering offline connectivity queries.",
    "whereUsed": [
      "Kruskal's Minimum Spanning Tree algorithm (cycle detection)",
      "Network connectivity and social circle merging",
      "Image processing (connected-component labeling in binary images)",
      "Compiler type inference (unification algorithms)",
      "Grid percolation simulations and dynamic maze generation"
    ],
    "whenToUse": [
      "Edges/relationships are primarily **added** (monotonic merges) and you query connectivity",
      "You need component size, component count, or canonical representative in near O(1)",
      "Building Kruskal's MST or checking cycles in undirected graphs"
    ],
    "whenToAvoid": [
      "You need frequent **edge deletions** or splitting sets (use Link-Cut Trees or offline DSU rollback / segment tree over time)",
      "You need shortest paths or exact paths between vertices (use BFS/Dijkstra)",
      "Directed reachability queries (DSU only models symmetric equivalence relations)"
    ]
  },
  "internalWorking": {
    "overview": "Each disjoint set is represented as a rooted tree where every node stores only its **parent** index. The root points to itself (`parent[r] == r`) and serves as the canonical representative of the set. Two optimizations keep trees almost completely flat: **path compression** (rewire visited nodes directly to the root during `find`) and **union by rank/size** (attach the shorter/smaller tree under the taller/larger root).",
    "memoryLayout": "Flat contiguous arrays: `parent[]`, `rank[]`, and `compSize[]` indexed by compact integer IDs `0..n-1`. An optional `unordered_map<int, int>` (`valToId`) and `vector<int>` (`idToVal`) map arbitrary user keys to dense IDs.",
    "organization": "A forest of shallow inverted trees where pointers go **child → parent** (opposite of standard top-down trees). Combining path compression + union by rank keeps amortized depth bounded by the inverse Ackermann function `α(n) ≤ 4` for all practical `n`.",
    "accessMechanism": "To query `find(x)`, follow `parent` links until `parent[i] == i`. As recursion unwinds, set `parent[i] = root` so future lookups jump directly to the root in 1 hop.",
    "properties": [
      "Sets are **pairwise disjoint**: every active element belongs to strictly one set",
      "Every set has a unique **canonical root** where `parent[root] == root`",
      "**Path compression + union by rank** achieves amortized `O(α(n))` per `find` / `unite`",
      "**Without** union by rank/size, worst-case single `find` can be O(log n) with compression or O(n) without either optimization",
      "Tracks exact `componentCount` and `compSize[root]` in O(1) during every merge"
    ],
    "allocation": "Contiguous `std::vector` growth (`O(n)` total space) plus `O(n)` for the optional value-to-ID hash map when supporting arbitrary keys.",
    "pointersRefs": "Uses integer array indices instead of raw memory pointers — zero heap fragmentation, superior cache locality, and trivial copying/rollback.",
    "diagram": "  Before path compression (after uniting 10,20,30):\n    parent: [10]->[10] (root, rank=1, size=3)\n              ^     ^\n             [20]  [30]   (if chain existed: 30->20->10)\n\n  During find(30): 30 -> 20 -> 10 (root)\n  Path compression rewrites parent[30] = 10\n\n  Separate set:\n    parent: [40]->[40] (root, rank=1, size=2)\n              ^\n             [50]"
  },
  "crud": {
    "create": {
      "summary": "`makeSet(val)` appends a new singleton tree (`parent[id] = id`, `rank = 0`, `compSize = 1`); `unite(a, b)` merges two existing sets.",
      "details": [
        "Assigns the next compact ID and records `valToId[val] = id`, `idToVal[id] = val`",
        "Increments `components` count on each new singleton set",
        "`unite(a, b)` finds both roots, skips if equal, attaches lower-rank root under higher-rank root, updates `compSize`, and decrements `components`"
      ]
    },
    "read": {
      "summary": "`find(val)`, `connected(a, b)`, and `componentSize(val)` all run in amortized `O(α(n))`.",
      "details": [
        "`find(val)` compresses the path to the root and returns `idToVal[rootId]` (or `-1` if absent/deleted)",
        "`connected(a, b)` simply checks `find(a) == find(b)` (and neither is `-1`)",
        "`componentSize(val)` returns `compSize[findRootById(id)]`"
      ]
    },
    "update": {
      "summary": "Direct value renaming updates the external ID map in O(1) avg without touching the `parent` forest.",
      "details": [
        "`updateValue(oldVal, newVal)` verifies `oldVal` is active and `newVal` is unused",
        "Updates `valToId` and `idToVal[id]` while preserving every existing set membership and component size",
        "To move an element to a different set, you cannot detach it directly — use dummy-node redirection (re-insert under a new ID) or rebuild"
      ]
    },
    "deleteOp": {
      "summary": "Classic DSU does NOT natively support element deletion or set splitting; our implementation uses **lazy deletion** as a safe workaround.",
      "details": [
        "`lazyDelete(val)` marks `active[id] = false`, decrements `compSize[root]`, and removes `val` from `valToId`",
        "Internal tree structure stays intact so other nodes whose path passes through `id` remain connected",
        "For heavy delete workloads where splitting/disconnecting paths matters, use offline **Rollback DSU** or **Segment Tree over time**"
      ]
    },
    "dryRun": [
      {
        "step": "1",
        "operation": "Initialize empty DSU()",
        "state": "components=0, sets={}"
      },
      {
        "step": "2",
        "operation": "makeSet(10..50); unite(10,20); unite(20,30); unite(40,50)",
        "state": "Set(rep=10, size=3): {10,20,30} | Set(rep=40, size=2): {40,50} | components=2"
      },
      {
        "step": "3",
        "operation": "find(30); connected(10,30); connected(10,40)",
        "state": "find(30)=10, connected(10,30)=true, connected(10,40)=false, size(20)=3"
      },
      {
        "step": "4",
        "operation": "updateValue(30, 35)",
        "state": "Set(rep=10, size=3): {10,20,35} | Set(rep=40, size=2): {40,50} | connected(10,35)=true"
      },
      {
        "step": "5",
        "operation": "lazyDelete(20)",
        "state": "Set(rep=10, size=2): {10,35} | Set(rep=40, size=2): {40,50} | find(20)=-1"
      },
      {
        "step": "6",
        "operation": "unite(10, 40)",
        "state": "Set(rep=10, size=4): {10,35,40,50} | components=1"
      }
    ],
    "specialCases": {
      "summary": "DSU is intentionally specialized for monotonic merges; deletion, splitting, and persistence require explicit patterns.",
      "limitations": [
        {
          "title": "No Native Delete or Set-Split Operation",
          "explanation": "Once `parent` links are compressed, historical merge edges are lost — removing a node or edge cannot restore earlier disconnected sets.",
          "workaround": "Use (1) **lazy deletion** to hide nodes, (2) **dummy-node redirection** to move a single element out to a new singleton set (allocate a fresh ID for `x` while leaving the old ID as a pass-through relay), (3) **full rebuild**, or (4) **Rollback DSU** (skip path compression and push merges onto an undo stack) for offline edge deletions.",
          "complexity": "O(1) lazy / O(log n) rollback / O(n) rebuild"
        },
        {
          "title": "Path Compression Breaks Undo / Rollback",
          "explanation": "Path compression mutates many `parent[]` entries during a `find`, making simple undo stacks inaccurate or expensive.",
          "workaround": "When implementing Rollback DSU, keep **union by rank/size** and omit path compression; depth stays guaranteed `O(log n)` and each union changes only 1-2 array entries.",
          "complexity": "O(log n) per op"
        },
        {
          "title": "Hash Map Overhead for Arbitrary Keys",
          "explanation": "Mapping arbitrary integers/strings via `unordered_map` adds constant-factor overhead compared to direct `0..n-1` indexing.",
          "workaround": "In competitive programming where vertices are `0..n-1`, drop `valToId`/`idToVal` and index `parent[]` directly.",
          "complexity": "O(α(n)) strict"
        }
      ]
    }
  },
  "implementation": {
    "scratchCode": "#include <algorithm>\n#include <iostream>\n#include <unordered_map>\n#include <vector>\n\nclass DSU {\nprivate:\n    std::vector<int> parent;\n    std::vector<int> rank;\n    std::vector<int> compSize;\n    std::vector<bool> active;\n    std::unordered_map<int, int> valToId;\n    std::vector<int> idToVal;\n    int components;\n\n    int findRootById(int id) {\n        if (parent[id] != id) {\n            parent[id] = findRootById(parent[id]); // Path compression\n        }\n        return parent[id];\n    }\n\npublic:\n    DSU() : components(0) {}\n\n    bool empty() const {\n        return components == 0;\n    }\n\n    int componentCount() const {\n        return components;\n    }\n\n    // CREATE: add a new singleton set containing 'value'\n    bool makeSet(int value) {\n        if (valToId.find(value) != valToId.end()) return false;\n        int id = static_cast<int>(parent.size());\n        parent.push_back(id);\n        rank.push_back(0);\n        compSize.push_back(1);\n        active.push_back(true);\n        idToVal.push_back(value);\n        valToId[value] = id;\n        ++components;\n        return true;\n    }\n\n    // READ: find representative value of the set containing 'value' (-1 if missing/deleted)\n    int find(int value) {\n        std::unordered_map<int, int>::iterator it = valToId.find(value);\n        if (it == valToId.end() || !active[it->second]) return -1;\n        int rootId = findRootById(it->second);\n        return idToVal[rootId];\n    }\n\n    // READ: check if two values belong to the same active set\n    bool connected(int a, int b) {\n        int ra = find(a);\n        int rb = find(b);\n        return (ra != -1 && ra == rb);\n    }\n\n    // READ: return size of the component containing 'value'\n    int componentSize(int value) {\n        std::unordered_map<int, int>::iterator it = valToId.find(value);\n        if (it == valToId.end() || !active[it->second]) return 0;\n        int rootId = findRootById(it->second);\n        return compSize[rootId];\n    }\n\n    // CREATE/UPDATE: merge sets containing 'a' and 'b' (union by rank + size tracking)\n    bool unite(int a, int b) {\n        std::unordered_map<int, int>::iterator ita = valToId.find(a);\n        std::unordered_map<int, int>::iterator itb = valToId.find(b);\n        if (ita == valToId.end() || itb == valToId.end()) return false;\n        if (!active[ita->second] || !active[itb->second]) return false;\n\n        int ra = findRootById(ita->second);\n        int rb = findRootById(itb->second);\n        if (ra == rb) return false;\n\n        // Union by rank: attach shallower tree under deeper tree\n        if (rank[ra] < rank[rb]) {\n            parent[ra] = rb;\n            compSize[rb] += compSize[ra];\n        } else if (rank[ra] > rank[rb]) {\n            parent[rb] = ra;\n            compSize[ra] += compSize[rb];\n        } else {\n            parent[rb] = ra;\n            compSize[ra] += compSize[rb];\n            ++rank[ra];\n        }\n        --components;\n        return true;\n    }\n\n    // UPDATE: relabel an existing element oldVal -> newVal in O(1) avg via ID mapping\n    bool updateValue(int oldVal, int newVal) {\n        std::unordered_map<int, int>::iterator it = valToId.find(oldVal);\n        if (it == valToId.end() || !active[it->second]) return false;\n        if (valToId.find(newVal) != valToId.end()) return false;\n        int id = it->second;\n        valToId.erase(it);\n        valToId[newVal] = id;\n        idToVal[id] = newVal;\n        return true;\n    }\n\n    // DELETE (Workaround): lazy deletion marks node inactive and decrements component size.\n    // Note: classic DSU cannot cleanly split/re-parent children; for true isolation,\n    // use a fresh ID re-insertion (dummy node redirection) or rebuild.\n    bool lazyDelete(int value) {\n        std::unordered_map<int, int>::iterator it = valToId.find(value);\n        if (it == valToId.end() || !active[it->second]) return false;\n        int id = it->second;\n        int rootId = findRootById(id);\n        active[id] = false;\n        --compSize[rootId];\n        if (compSize[rootId] == 0) {\n            --components;\n        }\n        valToId.erase(it);\n        return true;\n    }\n\n    void display() {\n        std::unordered_map<int, std::vector<int>> groups;\n        for (std::unordered_map<int, int>::const_iterator it = valToId.begin();\n             it != valToId.end(); ++it) {\n            int val = it->first;\n            int id = it->second;\n            if (!active[id]) continue;\n            int rootId = findRootById(id);\n            groups[idToVal[rootId]].push_back(val);\n        }\n        if (groups.empty()) {\n            std::cout << \"  (empty DSU)\\n\";\n            return;\n        }\n        std::vector<int> roots;\n        for (std::unordered_map<int, std::vector<int>>::const_iterator it = groups.begin();\n             it != groups.end(); ++it) {\n            roots.push_back(it->first);\n        }\n        std::sort(roots.begin(), roots.end());\n        for (std::size_t i = 0; i < roots.size(); ++i) {\n            int r = roots[i];\n            std::vector<int>& members = groups[r];\n            std::sort(members.begin(), members.end());\n            std::cout << \"  Set(rep=\" << r << \", size=\" << members.size() << \"): {\";\n            for (std::size_t j = 0; j < members.size(); ++j) {\n                if (j > 0) std::cout << \", \";\n                std::cout << members[j];\n            }\n            std::cout << \"}\\n\";\n        }\n    }\n};\n\nint main() {\n    DSU dsu;\n    std::cout << \"=== DSU (Union-Find) CRUD Demo ===\\n\";\n    std::cout << \"Step 1 (Empty): components=\" << dsu.componentCount() << \"\\n\";\n\n    // Step 2: makeSet 10, 20, 30, 40, 50 and unite subsets\n    int vals[] = {10, 20, 30, 40, 50};\n    for (int i = 0; i < 5; ++i) dsu.makeSet(vals[i]);\n    dsu.unite(10, 20);\n    dsu.unite(20, 30);\n    dsu.unite(40, 50);\n\n    std::cout << \"\\nStep 2 (After makeSet 10..50 & unions {10,20,30}, {40,50}):\\n\";\n    dsu.display();\n\n    // Step 3: Read / Find / Connected / Size\n    std::cout << \"\\nStep 3 (Read/Query):\\n\";\n    std::cout << \"  find(30): \" << dsu.find(30) << \"\\n\";\n    std::cout << \"  connected(10, 30): \" << (dsu.connected(10, 30) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  connected(10, 40): \" << (dsu.connected(10, 40) ? \"true\" : \"false\") << \"\\n\";\n    std::cout << \"  componentSize(20): \" << dsu.componentSize(20) << \"\\n\";\n\n    // Step 4: Update value mapping 30 -> 35\n    dsu.updateValue(30, 35);\n    std::cout << \"\\nStep 4 (After Update 30 -> 35):\\n\";\n    dsu.display();\n    std::cout << \"  connected(10, 35): \" << (dsu.connected(10, 35) ? \"true\" : \"false\") << \"\\n\";\n\n    // Step 5: Lazy Delete 20\n    dsu.lazyDelete(20);\n    std::cout << \"\\nStep 5 (After Lazy Delete 20):\\n\";\n    dsu.display();\n    std::cout << \"  find(20): \" << dsu.find(20) << \" (removed)\\n\";\n    std::cout << \"  componentSize(10): \" << dsu.componentSize(10) << \"\\n\";\n\n    // Step 6: Final merge\n    dsu.unite(10, 40);\n    std::cout << \"\\nStep 6 (After unite(10, 40)):\\n\";\n    dsu.display();\n    std::cout << \"  Total active components: \" << dsu.componentCount() << \"\\n\";\n    return 0;\n}\n",
    "scratchOutput": "=== DSU (Union-Find) CRUD Demo ===\nStep 1 (Empty): components=0\n\nStep 2 (After makeSet 10..50 & unions {10,20,30}, {40,50}):\n  Set(rep=10, size=3): {10, 20, 30}\n  Set(rep=40, size=2): {40, 50}\n\nStep 3 (Read/Query):\n  find(30): 10\n  connected(10, 30): true\n  connected(10, 40): false\n  componentSize(20): 3\n\nStep 4 (After Update 30 -> 35):\n  Set(rep=10, size=3): {10, 20, 35}\n  Set(rep=40, size=2): {40, 50}\n  connected(10, 35): true\n\nStep 5 (After Lazy Delete 20):\n  Set(rep=10, size=2): {10, 35}\n  Set(rep=40, size=2): {40, 50}\n  find(20): -1 (removed)\n  componentSize(10): 2\n\nStep 6 (After unite(10, 40)):\n  Set(rep=10, size=4): {10, 35, 40, 50}\n  Total active components: 1",
    "codeSections": [
      {
        "title": "findRootById(id)",
        "explanation": "Recursively traverses to the root (`parent[id] == id`) and applies **path compression** on the way back, flattening future lookups."
      },
      {
        "title": "unite(a, b)",
        "explanation": "Combines **union by rank** (attaching the shallower tree under the deeper tree) with `compSize` maintenance and `components` decrementing."
      },
      {
        "title": "updateValue(oldVal, newVal)",
        "explanation": "Relabels a node via the `valToId`/`idToVal` indirection layer in O(1) average time without modifying any tree pointer."
      },
      {
        "title": "lazyDelete(value)",
        "explanation": "Demonstrates the safe deletion workaround: marks the node inactive and updates component size while keeping pass-through `parent[]` links valid for descendants."
      }
    ],
    "stlApplicable": false,
    "stlName": "",
    "stlNote": "The C++17 STL does not include a Disjoint Set Union container. Standard implementations use two or three `std::vector<int>` arrays (`parent`, `rank`/`size`) — often just 15–20 lines of code.",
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
        "why": "Initializes empty vectors and hash map; pre-sizing `n` elements takes `O(n)`."
      },
      {
        "op": "Insertion",
        "best": "O(1)",
        "avg": "O(1) makeSet / O(α(n)) unite",
        "worst": "O(n) rehash",
        "space": "O(1)",
        "why": "`makeSet` appends to vectors in amortized O(1); `unite` merges two roots in `O(α(n))`."
      },
      {
        "op": "Searching",
        "best": "O(1)",
        "avg": "O(α(n))",
        "worst": "O(log n)*",
        "space": "O(α(n)) stack",
        "why": "`find`/`connected` follows compressed parent links. (*Strict worst-case per op is O(log n) with rank, amortized `O(α(n))` over m ops.)"
      },
      {
        "op": "Access",
        "best": "O(1)",
        "avg": "O(α(n))",
        "worst": "O(log n)*",
        "space": "O(1)",
        "why": "Accessing a set's canonical representative or `componentSize` calls `findRootById`."
      },
      {
        "op": "Updating",
        "best": "O(1)",
        "avg": "O(1) relabel",
        "worst": "O(n) rehash",
        "space": "O(1)",
        "why": "`updateValue` updates only `valToId` and `idToVal` without touching the forest."
      },
      {
        "op": "Deletion",
        "best": "O(1)",
        "avg": "O(α(n)) lazy",
        "worst": "O(n) rebuild",
        "space": "O(1)",
        "why": "Lazy delete hides the node in `O(α(n))`; true splitting/deletion requires Rollback DSU or full rebuild."
      },
      {
        "op": "Traversal",
        "best": "O(n)",
        "avg": "O(n α(n))",
        "worst": "O(n log n)",
        "space": "O(n)",
        "why": "Grouping all active elements by their current root visits every element and calls `find` once."
      }
    ],
    "note": "`α(n)` is the inverse Ackermann function: for `n = 10^80` (atoms in the observable universe), `α(n) ≤ 4`. In practice, DSU with path compression and union by rank/size is effectively constant time."
  },
  "practicalUses": {
    "realWorld": [
      "Connected-component labeling in computer vision and medical image segmentation",
      "Electrical grid and telecom network connectivity monitoring",
      "Deduplicating user accounts across shared emails or phone numbers",
      "Compiler type unification (Hindley-Milner type inference)"
    ],
    "programming": [
      "Tracking dynamic equivalence classes during graph construction",
      "Maintaining component sizes, aggregates, or parity constraints (weighted DSU)",
      "Generating perfect mazes with randomized Kruskal's algorithm"
    ],
    "competitive": [
      "Kruskal's Minimum Spanning Tree in O(E log E)",
      "Offline connectivity queries (reversing edge deletions into edge insertions)",
      "Bipartite checking and relative potential queries via parity/weighted DSU"
    ],
    "interviews": [
      "Number of Provinces / Redundant Connection / Accounts Merge",
      "Explain why combining path compression + union by rank beats either alone",
      "Discuss how to handle deletions (dummy-node redirection vs Rollback DSU)"
    ],
    "algorithms": [
      "Kruskal's Minimum Spanning Tree",
      "Tarjan's Offline Lowest Common Ancestor",
      "Hoshen-Kopelman Percolation Labeling",
      "Union-Find with Rollback (Divide & Conquer / Segment Tree over Time)"
    ],
    "problems": [
      "LeetCode 547 — Number of Provinces",
      "LeetCode 684 — Redundant Connection",
      "LeetCode 721 — Accounts Merge",
      "LeetCode 990 — Satisfiability of Equality Equations",
      "LeetCode 1579 — Remove Max Number of Edges to Keep Graph Fully Traversable"
    ]
  }
});
