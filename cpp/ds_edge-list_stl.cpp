#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Edge { int u, v, w; };

bool cmpWeight(Edge a, Edge b) {
    return a.w < b.w;
}

int main() {
    vector<Edge> edges = {
        {0, 1, 4}, {0, 2, 2}, {1, 3, 5}, {2, 3, 1}, {2, 4, 7}
    };
    sort(edges.begin(), edges.end(), cmpWeight);

    // Update edge (0,2) weight to 9
    for (auto& e : edges)
        if ((e.u == 0 && e.v == 2) || (e.u == 2 && e.v == 0)) e.w = 9;

    // Remove all edges touching vertex 3
    vector<Edge> keep;
    for (auto e : edges) if (e.u != 3 && e.v != 3) keep.push_back(e);
    edges = keep;

    cout << "Remaining edges (" << edges.size() << "):\n";
    for (auto e : edges)
        cout << "  (" << e.u << " -- " << e.v << ", w=" << e.w << ")\n";
    return 0;
}
