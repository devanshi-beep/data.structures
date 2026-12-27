#include <iostream>
#include <utility>
#include <vector>
using namespace std;

struct DSU {
    vector<int> parent, rank;
    int components;

    explicit DSU(int n) : parent(n), rank(n, 0), components(n) {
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
        components--;
        return true;
    }
};

int main() {
    DSU dsu(6);
    dsu.unite(0, 1);
    dsu.unite(1, 2);
    dsu.unite(3, 4);

    cout << "connected(0, 2): " << (dsu.find(0) == dsu.find(2)) << '\n';
    cout << "connected(0, 3): " << (dsu.find(0) == dsu.find(3)) << '\n';
    cout << "components: " << dsu.components << '\n';
    dsu.unite(2, 4);
    cout << "components after merge: " << dsu.components << '\n';
    return 0;
}
