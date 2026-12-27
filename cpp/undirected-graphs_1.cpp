#include <iostream>
#include <vector>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

bool dfsCycle(const vector<vector<int>>& adj, int u, int parent,
              vector<bool>& visited) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (!visited[v]) {
            if (dfsCycle(adj, v, u, visited)) return true;
        } else if (v != parent) {
            return true;
        }
    }
    return false;
}

bool hasCycle(const vector<vector<int>>& adj) {
    int n = static_cast<int>(adj.size());
    vector<bool> visited(n, false);
    for (int i = 0; i < n; i++) {
        if (!visited[i] && dfsCycle(adj, i, -1, visited)) return true;
    }
    return false;
}

int main() {
    vector<vector<int>> tree(4);
    addEdge(tree, 0, 1);
    addEdge(tree, 1, 2);
    addEdge(tree, 2, 3);
    cout << "Tree has cycle: " << (hasCycle(tree) ? "Yes" : "No") << "\n";

    vector<vector<int>> g(4);
    addEdge(g, 0, 1);
    addEdge(g, 1, 2);
    addEdge(g, 2, 0);
    addEdge(g, 2, 3);
    cout << "Graph with triangle has cycle: " << (hasCycle(g) ? "Yes" : "No") << "\n";
    return 0;
}
