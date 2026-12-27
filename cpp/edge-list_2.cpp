#include <iostream>
#include <vector>
#include <climits>
using namespace std;

struct Edge {
    int u, v, w;
};

int main() {
    int V = 5;
    vector<Edge> edges = {
        {0, 1, 6}, {0, 2, 7}, {1, 2, 8}, {1, 3, 5},
        {1, 4, -4}, {2, 3, -3}, {2, 4, 9}, {3, 1, -2}, {4, 3, 7}
    };
    const int INF = INT_MAX / 4;
    vector<int> dist(V, INF);
    dist[0] = 0;

    for (int iter = 0; iter < V - 1; iter++) {
        for (size_t i = 0; i < edges.size(); i++) {
            int u = edges[i].u, v = edges[i].v, w = edges[i].w;
            if (dist[u] != INF && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }

    cout << "Bellman-Ford distances from 0:";
    for (int i = 0; i < V; i++) cout << " " << i << ":" << dist[i];
    cout << "\n";
    return 0;
}
