#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

void addEdge(vector<vector<pair<int, int>>>& adj, int u, int v, int w) {
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
}

int main() {
    int n = 5;
    vector<vector<pair<int, int>>> adj(n);
    addEdge(adj, 0, 1, 4); addEdge(adj, 0, 2, 1); addEdge(adj, 2, 1, 2);
    addEdge(adj, 1, 3, 1); addEdge(adj, 2, 3, 5); addEdge(adj, 3, 4, 3);

    vector<int> dist(n, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    dist[0] = 0; pq.push({0, 0});
    while (!pq.empty()) {
        int d = pq.top().first, u = pq.top().second; pq.pop();
        if (d > dist[u]) continue;
        for (auto e : adj[u]) {
            if (dist[u] + e.second < dist[e.first]) {
                dist[e.first] = dist[u] + e.second;
                pq.push({dist[e.first], e.first});
            }
        }
    }
    cout << "Dijkstra from 0: ";
    for (int i = 0; i < n; i++) cout << i << "=" << dist[i] << " ";
    cout << "\n";
    return 0;
}
