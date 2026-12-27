#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

using P = pair<int, int>;

vector<int> dijkstra(int n, int src, const vector<vector<P>>& adj) {
    vector<int> dist(n, INT_MAX);
    priority_queue<P, vector<P>, greater<P>> pq;
    dist[src] = 0;
    pq.push({0, src});

    while (!pq.empty()) {
        P top = pq.top();
        pq.pop();
        int d = top.first, u = top.second;
        if (d > dist[u]) continue;
        for (const auto& edge : adj[u]) {
            int v = edge.first, w = edge.second;
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}

int main() {
    int n = 5;
    vector<vector<P>> adj(n);
    adj[0] = {{1, 4}, {2, 1}};
    adj[2] = {{1, 2}, {3, 5}};
    adj[1] = {{3, 1}};
    adj[3] = {{4, 3}};

    vector<int> dist = dijkstra(n, 0, adj);
    cout << "Distances from 0:";
    for (int d : dist) cout << ' ' << d;
    cout << '\n';
    return 0;
}
