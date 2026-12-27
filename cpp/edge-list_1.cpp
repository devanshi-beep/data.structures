#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Edge {
    int u, v, w;
};

bool byWeight(const Edge& a, const Edge& b) {
    return a.w < b.w;
}

int main() {
    vector<Edge> edges = {
        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}
    };

    sort(edges.begin(), edges.end(), byWeight);

    cout << "Edges sorted by weight:\n";
    for (size_t i = 0; i < edges.size(); i++) {
        cout << "  (" << edges[i].u << " -- " << edges[i].v
             << ", w=" << edges[i].w << ")\n";
    }
    return 0;
}
