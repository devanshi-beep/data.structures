#include <iomanip>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<int> bfsAdjList(int n, int src, const vector<vector<int>>& adj) {
    vector<bool> vis(n, false);
    queue<int> q;
    vector<int> order;
    vis[src] = true;
    q.push(src);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v : adj[u]) {
            if (!vis[v]) {
                vis[v] = true;
                q.push(v);
            }
        }
    }
    return order;
}

int main() {
    int n = 6, e = 6;
    vector<vector<int>> adj(n);
    auto addEdge = [&](int u, int v) {
        adj[u].push_back(v);
        adj[v].push_back(u);
    };
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3);
    addEdge(2, 4); addEdge(3, 5); addEdge(4, 5);

    double density = (2.0 * e) / (n * (n - 1));
    cout << fixed << setprecision(2) << "Density: " << density
         << (density < 0.5 ? " (sparse)" : " (dense)") << '\n';
    cout << "BFS:";
    for (int v : bfsAdjList(n, 0, adj)) cout << ' ' << v;
    cout << '\n';
    return 0;
}
