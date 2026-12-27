#include <iostream>
#include <vector>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

void dfsHelper(const vector<vector<int>>& adj, int u,
               vector<bool>& visited, vector<int>& order) {
    visited[u] = true;
    order.push_back(u);
    for (int v : adj[u]) {
        if (!visited[v]) {
            dfsHelper(adj, v, visited, order);
        }
    }
}

vector<int> dfs(const vector<vector<int>>& adj, int src) {
    int n = static_cast<int>(adj.size());
    vector<bool> visited(n, false);
    vector<int> order;
    dfsHelper(adj, src, visited, order);
    return order;
}

int main() {
    int V = 6;
    vector<vector<int>> adj(V);
    addEdge(adj, 0, 1);
    addEdge(adj, 0, 2);
    addEdge(adj, 1, 3);
    addEdge(adj, 2, 4);
    addEdge(adj, 3, 5);
    addEdge(adj, 4, 5);

    vector<int> order = dfs(adj, 0);
    cout << "DFS from 0:";
    for (int v : order) cout << " " << v;
    cout << "\n";
    return 0;
}
