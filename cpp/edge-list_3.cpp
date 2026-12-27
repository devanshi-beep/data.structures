#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Edge {
    int u, v, w;
};

struct DSU {
    vector<int> parent, rnk;
    DSU(int n) : parent(n), rnk(n, 0) {
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    bool unite(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (rnk[a] < rnk[b]) swap(a, b);
        parent[b] = a;
        if (rnk[a] == rnk[b]) rnk[a]++;
        return true;
    }
};

bool byWeight(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

int main() {
    int V = 5;
    vector<Edge> edges = {
        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}, {1, 2, 3}
    };
    sort(edges.begin(), edges.end(), byWeight);

    DSU dsu(V);
    int total = 0, used = 0;
    cout << "Selected MST edges:\n";
    for (size_t i = 0; i < edges.size() && used < V - 1; i++) {
        if (dsu.unite(edges[i].u, edges[i].v)) {
            cout << "  (" << edges[i].u << " -- " << edges[i].v
                 << ", w=" << edges[i].w << ")\n";
            total += edges[i].w;
            used++;
        }
    }
    cout << "Total MST weight: " << total << "\n";
    return 0;
}
