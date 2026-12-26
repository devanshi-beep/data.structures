#include <iostream>
#include <map>
#include <set>
#include <queue>
using namespace std;

void addEdge(map<int, set<int>>& g, int u, int v) {
    g[u].insert(v);
    g[v].insert(u);
}

void removeVertex(map<int, set<int>>& g, int v) {
    for (int x : g[v]) g[x].erase(v);
    g.erase(v);
}

int main() {
    map<int, set<int>> g;
    addEdge(g, 10, 20); addEdge(g, 10, 30); addEdge(g, 20, 40); addEdge(g, 20, 50);
    g[10].erase(30); g[30].erase(10);
    removeVertex(g, 20);

    for (auto& p : g) {
        cout << p.first << " (deg=" << p.second.size() << ") -- ";
        for (int x : p.second) cout << x << " ";
        cout << "\n";
    }
    addEdge(g, 10, 30); addEdge(g, 30, 50);
    set<int> vis; queue<int> q;
    vis.insert(10); q.push(10);
    cout << "BFS(10): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (int x : g[u]) if (!vis.count(x)) { vis.insert(x); q.push(x); }
    }
    cout << "\n";
    return 0;
}
