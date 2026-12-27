#include <iostream>
#include <vector>
using namespace std;

void addEdge(vector<vector<int>>& adj, int u, int v) {
    adj[u].push_back(v);
    adj[v].push_back(u);
}

void collect(const vector<vector<int>>& adj, int u,
             vector<bool>& visited, vector<int>& comp) {
    visited[u] = true;
    comp.push_back(u);
    for (int v : adj[u]) {
        if (!visited[v]) collect(adj, v, visited, comp);
    }
}

int main() {
    int V = 7;
    vector<vector<int>> adj(V);
    addEdge(adj, 0, 1);
    addEdge(adj, 1, 2);
    addEdge(adj, 3, 4);
    // Vertices 5 and 6 are isolated -> 4 components total

    vector<bool> visited(V, false);
    int count = 0;
    for (int i = 0; i < V; i++) {
        if (!visited[i]) {
            vector<int> comp;
            collect(adj, i, visited, comp);
            count++;
            cout << "Component " << count << ":";
            for (int v : comp) cout << " " << v;
            cout << "\n";
        }
    }
    cout << "Total components: " << count << "\n";
    return 0;
}
