#include <iostream>
#include <vector>
#include <queue>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

vector<int> multiSourceBFS(const vector<vector<int>>& adj,
                           const vector<int>& sources) {
    int n = static_cast<int>(adj.size());
    vector<int> dist(n, -1);
    queue<int> q;

    for (int s : sources) {
        dist[s] = 0;
        q.push(s);
    }
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}

int main() {
    int V = 6;
    vector<vector<int>> adj(V);
    addEdge(adj, 0, 1);
    addEdge(adj, 1, 2);
    addEdge(adj, 2, 3);
    addEdge(adj, 3, 4);
    addEdge(adj, 4, 5);

    vector<int> sources = {0, 4};
    vector<int> dist = multiSourceBFS(adj, sources);
    cout << "Min dist to nearest source {0,4}:";
    for (int i = 0; i < V; i++) cout << " " << i << ":" << dist[i];
    cout << "\n";
    return 0;
}
