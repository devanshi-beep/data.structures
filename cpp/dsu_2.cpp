#include <iostream>
#include <utility>
#include <vector>
using namespace std;

struct DSU {
    vector<int> parent, rank;
    explicit DSU(int n) : parent(n), rank(n, 0) {
        for (int i = 0; i < n; ++i) parent[i] = i;
    }
    int find(int x) {
        return parent[x] == x ? x : (parent[x] = find(parent[x]));
    }
    bool unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (rank[ra] < rank[rb]) swap(ra, rb);
        parent[rb] = ra;
        if (rank[ra] == rank[rb]) rank[ra]++;
        return true;
    }
};

bool hasCycle(int n, const vector<pair<int, int>>& edges) {
    DSU dsu(n);
    for (const auto& e : edges) {
        if (!dsu.unite(e.first, e.second)) return true;
    }
    return false;
}

int main() {
    vector<pair<int, int>> tree = {{0, 1}, {1, 2}, {2, 3}};
    vector<pair<int, int>> cyclic = {{0, 1}, {1, 2}, {2, 3}, {3, 0}};
    cout << "tree has cycle: " << (hasCycle(4, tree) ? "yes" : "no") << '\n';
    cout << "cyclic has cycle: " << (hasCycle(4, cyclic) ? "yes" : "no") << '\n';
    return 0;
}
