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
        {0, 1, 4}, {0, 2, 5}, {1, 2, -3}, {2, 3, 2}, {3, 4, 1}, {1, 3, 6}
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

    bool negCycle = false;
    for (size_t i = 0; i < edges.size(); i++) {
        int u = edges[i].u, v = edges[i].v, w = edges[i].w;
        if (dist[u] != INF && dist[u] + w < dist[v]) {
            negCycle = true;
        }
    }

    cout << "Negative cycle: " << (negCycle ? "Yes" : "No") << "\n";
    cout << "Bellman-Ford from 0:";
    for (int i = 0; i < V; i++) cout << " " << i << ":" << dist[i];
    cout << "\n";
    return 0;
}
