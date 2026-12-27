#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

typedef pair<int, int> Pii;

void addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {
    adj[u].push_back(make_pair(v, w));
    adj[v].push_back(make_pair(u, w));
}

vector<int> dijkstra(const vector<vector<Pii>>& adj, int src) {
    int n = static_cast<int>(adj.size());
    vector<int> dist(n, INT_MAX);
    priority_queue<Pii, vector<Pii>, greater<Pii>> pq;

    dist[src] = 0;
    pq.push(make_pair(0, src));
    while (!pq.empty()) {
        int d = pq.top().first;
        int u = pq.top().second;
        pq.pop();
        if (d > dist[u]) continue;
        for (size_t i = 0; i < adj[u].size(); i++) {
            int v = adj[u][i].first;
            int w = adj[u][i].second;
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push(make_pair(dist[v], v));
            }
        }
    }
    return dist;
}

int main() {
    int V = 5;
    vector<vector<Pii>> adj(V);
    addEdge(adj, 0, 1, 4);
    addEdge(adj, 0, 2, 1);
    addEdge(adj, 2, 1, 2);
    addEdge(adj, 1, 3, 1);
    addEdge(adj, 2, 3, 5);
    addEdge(adj, 3, 4, 3);

    vector<int> dist = dijkstra(adj, 0);
    cout << "Dijkstra from 0:";
    for (int i = 0; i < V; i++) cout << " " << i << ":" << dist[i];
    cout << "\n";
    return 0;
}
