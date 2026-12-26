#include <iostream>
#include <vector>
#include <queue>
using namespace std;

void addEdge(vector<vector<pair<int, int>>>& adj, int u, int v, int w) {
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
}

void removeEdge(vector<vector<pair<int, int>>>& adj, int u, int v) {
    for (int i = 0; i < (int)adj[u].size(); i++)
        if (adj[u][i].first == v) { adj[u].erase(adj[u].begin() + i); break; }
    for (int i = 0; i < (int)adj[v].size(); i++)
        if (adj[v][i].first == u) { adj[v].erase(adj[v].begin() + i); break; }
}

int main() {
    int n = 5;
    vector<vector<pair<int, int>>> adj(n);
    addEdge(adj, 0, 1, 4); addEdge(adj, 0, 2, 2);
    addEdge(adj, 1, 3, 5); addEdge(adj, 2, 3, 1); addEdge(adj, 2, 4, 7);
    removeEdge(adj, 1, 3);

    for (int i = 0; i < n; i++) {
        cout << "[" << i << "] -> ";
        for (auto e : adj[i]) cout << e.first << "(" << e.second << ") ";
        cout << "\n";
    }
    vector<bool> vis(n, false); queue<int> q;
    vis[0] = true; q.push(0);
    cout << "BFS(0): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (auto e : adj[u]) if (!vis[e.first]) { vis[e.first] = true; q.push(e.first); }
    }
    cout << "\n";
    return 0;
}
