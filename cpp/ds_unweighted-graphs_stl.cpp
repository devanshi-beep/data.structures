#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

int main() {
    int n = 5;
    vector<vector<int>> adj(n);
    addEdge(adj, 0, 1); addEdge(adj, 0, 2); addEdge(adj, 1, 3); addEdge(adj, 2, 4); addEdge(adj, 3, 4);

    vector<int> dist(n, -1), parent(n, -1);
    queue<int> q;
    dist[0] = 0; q.push(0);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) if (dist[v] == -1) {
            dist[v] = dist[u] + 1; parent[v] = u; q.push(v);
        }
    }
    vector<int> path;
    for (int cur = 4; cur != -1; cur = parent[cur]) path.push_back(cur);
    reverse(path.begin(), path.end());
    cout << "Shortest hops(0 -> 4) = " << dist[4] << " | Path: ";
    for (int x : path) cout << x << " ";
    cout << "\n";
    return 0;
}
