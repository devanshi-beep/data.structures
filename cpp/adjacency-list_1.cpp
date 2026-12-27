#include <iostream>
#include <vector>
using namespace std;

typedef pair<int, int> Pii;

void addEdge(vector<vector<Pii>>& adj, int u, int v, int w) {
    adj[u].push_back(make_pair(v, w));
    adj[v].push_back(make_pair(u, w));
}

int main() {
    int V = 5;
    vector<vector<Pii>> adj(V);
    addEdge(adj, 0, 1, 4);
    addEdge(adj, 0, 2, 2);
    addEdge(adj, 1, 3, 5);
    addEdge(adj, 2, 3, 1);
    addEdge(adj, 2, 4, 7);

    for (int u = 0; u < V; u++) {
        cout << "[" << u << "] ->";
        for (size_t i = 0; i < adj[u].size(); i++) {
            cout << " " << adj[u][i].first << "(" << adj[u][i].second << ")";
        }
        cout << "\n";
    }
    return 0;
}
