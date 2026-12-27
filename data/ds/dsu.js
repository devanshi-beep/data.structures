window.DSA_REGISTER_DS({
  "id": "dsu",
  "num": 45,
  "category": "D",
  "title": "Disjoint Set Union (DSU)",
  "shortDesc": "A near-O(1) structure (Union-Find) that tracks partitioned disjoint sets using path compression and union by rank/size.",
  "intro": {
    "what": "Disjoint Set Union (DSU), also known as Union-Find, maintains a collection of non-overlapping (disjoint) sets over elements `0..n-1`. It supports two core operations in nearly constant amortized time: `find(x)` to return the canonical representative of `x`'s set, and `unite(a, b)` to merge the sets containing `a` and `b`.",
    "howItWorks": "Each set is represented as a rooted tree stored flat inside a `parent` array, where a root points to itself (`parent[r] == r`). Two optimizations keep trees almost completely flat: **path compression** redirects every visited node directly to the root during `find`, while **union by rank** attaches the shallower tree beneath the deeper root during `unite`. Combined, any sequence of operations runs in amortized `O(α(n))` time, where `α` is the inverse Ackermann function (`≤ 4` for all practical inputs).",
    "characteristics": [
      "Elements are partitioned into pairwise disjoint sets with a unique root per set",
      "Flat array storage gives excellent cache locality and **O(V)** memory",
      "Path compression + union by rank achieves amortized **O(α(n))** per operation",
      "Does not natively support edge deletions or splitting sets without rollback techniques",
      "Tracks connected component counts and sizes cleanly in **O(1)** on every merge"
    ],
    "whenUsed": "Use DSU whenever relationships are added monotonically and you need fast connectivity queries — such as Kruskal's Minimum Spanning Tree, cycle detection in undirected graphs, dynamic social/network grouping, image connected-component labeling, and grid percolation problems."
  },
  "algorithms": [
    {
      "name": "Union by Rank & Path Compression",
      "explanation": "The foundational DSU optimization pair. `find(x)` recursively walks to the root and rewires `parent[x]` directly to the root on unwind. `unite(a, b)` compares `rank[ra]` and `rank[rb]` and hangs the smaller-rank root under the larger-rank root, incrementing rank only on ties.",
      "pseudocode": "find(x):\n    if parent[x] != x:\n        parent[x] = find(parent[x])\n    return parent[x]\n\nunite(a, b):\n    ra = find(a); rb = find(b)\n    if ra == rb: return false\n    if rank[ra] < rank[rb]: swap(ra, rb)\n    parent[rb] = ra\n    if rank[ra] == rank[rb]: rank[ra]++\n    return true",
      "timeComplexity": "O(α(n)) amortized",
      "spaceComplexity": "O(n)"
    },
    {
      "name": "Cycle Detection in Undirected Graph",
      "explanation": "Processes every undirected edge `(u, v)` one by one using a DSU initialized with `V` singleton sets. If `u` and `v` already share the same root before merging, adding `(u, v)` closes a cycle; otherwise, union their components and continue.",
      "pseudocode": "init DSU(V)\nfor each undirected edge (u, v):\n    if find(u) == find(v):\n        return true  // cycle found\n    unite(u, v)\nreturn false",
      "timeComplexity": "O(E * α(V))",
      "spaceComplexity": "O(V)"
    },
    {
      "name": "Kruskal's MST",
      "explanation": "Builds a Minimum Spanning Tree greedily by sorting all edges in ascending weight order and iterating through them. Using DSU, each edge connecting two distinct components is added to the MST and its endpoints are united, stopping once `V - 1` edges are chosen.",
      "pseudocode": "sort edges by weight ascending\ninit DSU(V); mstWeight = 0; used = 0\nfor each (u, v, w) in edges:\n    if unite(u, v):\n        mstWeight += w\n        used++\n        if used == V - 1: break\nreturn mstWeight",
      "timeComplexity": "O(E log E)",
      "spaceComplexity": "O(V + E)"
    }
  ],
  "implementations": [
    {
      "name": "Union by Rank & Path Compression",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nstruct DSU {\n    vector<int> parent, rank;\n    int components;\n\n    explicit DSU(int n) : parent(n), rank(n, 0), components(n) {\n        for (int i = 0; i < n; ++i) parent[i] = i;\n    }\n    int find(int x) {\n        return parent[x] == x ? x : (parent[x] = find(parent[x]));\n    }\n    bool unite(int a, int b) {\n        int ra = find(a), rb = find(b);\n        if (ra == rb) return false;\n        if (rank[ra] < rank[rb]) swap(ra, rb);\n        parent[rb] = ra;\n        if (rank[ra] == rank[rb]) rank[ra]++;\n        components--;\n        return true;\n    }\n};\n\nint main() {\n    DSU dsu(6);\n    dsu.unite(0, 1);\n    dsu.unite(1, 2);\n    dsu.unite(3, 4);\n\n    cout << \"connected(0, 2): \" << (dsu.find(0) == dsu.find(2)) << '\\n';\n    cout << \"connected(0, 3): \" << (dsu.find(0) == dsu.find(3)) << '\\n';\n    cout << \"components: \" << dsu.components << '\\n';\n    dsu.unite(2, 4);\n    cout << \"components after merge: \" << dsu.components << '\\n';\n    return 0;\n}\n",
      "output": "connected(0, 2): 1\nconnected(0, 3): 0\ncomponents: 3\ncomponents after merge: 2"
    },
    {
      "name": "Cycle Detection in Undirected Graph",
      "code": "#include <iostream>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nstruct DSU {\n    vector<int> parent, rank;\n    explicit DSU(int n) : parent(n), rank(n, 0) {\n        for (int i = 0; i < n; ++i) parent[i] = i;\n    }\n    int find(int x) {\n        return parent[x] == x ? x : (parent[x] = find(parent[x]));\n    }\n    bool unite(int a, int b) {\n        int ra = find(a), rb = find(b);\n        if (ra == rb) return false;\n        if (rank[ra] < rank[rb]) swap(ra, rb);\n        parent[rb] = ra;\n        if (rank[ra] == rank[rb]) rank[ra]++;\n        return true;\n    }\n};\n\nbool hasCycle(int n, const vector<pair<int, int>>& edges) {\n    DSU dsu(n);\n    for (const auto& e : edges) {\n        if (!dsu.unite(e.first, e.second)) return true;\n    }\n    return false;\n}\n\nint main() {\n    vector<pair<int, int>> tree = {{0, 1}, {1, 2}, {2, 3}};\n    vector<pair<int, int>> cyclic = {{0, 1}, {1, 2}, {2, 3}, {3, 0}};\n    cout << \"tree has cycle: \" << (hasCycle(4, tree) ? \"yes\" : \"no\") << '\\n';\n    cout << \"cyclic has cycle: \" << (hasCycle(4, cyclic) ? \"yes\" : \"no\") << '\\n';\n    return 0;\n}\n",
      "output": "tree has cycle: no\ncyclic has cycle: yes"
    },
    {
      "name": "Kruskal's MST",
      "code": "#include <algorithm>\n#include <iostream>\n#include <utility>\n#include <vector>\nusing namespace std;\n\nstruct Edge { int u, v, w; };\n\nstruct DSU {\n    vector<int> parent, rank;\n    explicit DSU(int n) : parent(n), rank(n, 0) {\n        for (int i = 0; i < n; ++i) parent[i] = i;\n    }\n    int find(int x) {\n        return parent[x] == x ? x : (parent[x] = find(parent[x]));\n    }\n    bool unite(int a, int b) {\n        int ra = find(a), rb = find(b);\n        if (ra == rb) return false;\n        if (rank[ra] < rank[rb]) swap(ra, rb);\n        parent[rb] = ra;\n        if (rank[ra] == rank[rb]) rank[ra]++;\n        return true;\n    }\n};\n\nint kruskalMST(int n, vector<Edge>& edges) {\n    sort(edges.begin(), edges.end(), [](const Edge& a, const Edge& b) {\n        return a.w < b.w;\n    });\n    DSU dsu(n);\n    int total = 0, picked = 0;\n    for (const auto& e : edges) {\n        if (dsu.unite(e.u, e.v)) {\n            total += e.w;\n            if (++picked == n - 1) break;\n        }\n    }\n    return total;\n}\n\nint main() {\n    vector<Edge> edges = {\n        {0, 1, 4}, {0, 2, 3}, {1, 2, 1},\n        {1, 3, 2}, {2, 3, 4}, {3, 4, 2}, {2, 4, 5}\n    };\n    cout << \"MST weight: \" << kruskalMST(5, edges) << '\\n';\n    return 0;\n}\n",
      "output": "MST weight: 8"
    }
  ],
  "problems": [
    {
      "name": "Redundant Connection",
      "description": "Given a tree with one extra undirected edge added, return the edge that creates a cycle when added sequentially.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/redundant-connection/"
    },
    {
      "name": "Number of Provinces",
      "description": "Count the total number of connected components (provinces) given an `n x n` adjacency matrix of cities.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/number-of-provinces/"
    },
    {
      "name": "Accounts Merge",
      "description": "Merge user accounts that share at least one common email address and return sorted email lists per owner.",
      "difficulty": "Medium",
      "platform": "LeetCode",
      "url": "https://leetcode.com/problems/accounts-merge/"
    },
    {
      "name": "Detect Cycle using DSU",
      "description": "Determine whether a given undirected graph contains any cycle using Disjoint Set Union.",
      "difficulty": "Medium",
      "platform": "GeeksforGeeks",
      "url": "https://www.geeksforgeeks.org/problems/detect-cycle-using-dsu/1"
    }
  ]
});
