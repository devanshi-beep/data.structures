#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

void dfsTopo(const vector<vector<int>>& adj, int u,
             vector<bool>& visited, vector<int>& order) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (!visited[v]) dfsTopo(adj, v, visited, order);
    }
    order.push_back(u);
}

vector<int> topoSort(const vector<vector<int>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<bool> visited(n, false);
    vector<int> order;
    for (int i = 0; i < n; i++) {
        if (!visited[i]) dfsTopo(adj, i, visited, order);
    }
    reverse(order.begin(), order.end());
    return order;
}

int main() {
    int V = 6;
    vector<vector<int>> adj(V);
    adj[5] = {2, 0};
    adj[4] = {0, 1};
    adj[2] = {3};
    adj[3] = {1};

    vector<int> order = topoSort(adj);
    cout << "Topological Order:";
    for (int v : order) cout << " " << v;
    cout << "\n";
    return 0;
}
