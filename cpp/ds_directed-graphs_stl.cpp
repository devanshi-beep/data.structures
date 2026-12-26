#include <iostream>
#include <map>
#include <vector>
#include <queue>
#include <set>
#include <algorithm>
using namespace std;

void addEdge(map<int, vector<int>>& g, int u, int v) {
    g[u].push_back(v);
    g[v];
}

void removeEdge(map<int, vector<int>>& g, int u, int v) {
    g[u].erase(remove(g[u].begin(), g[u].end(), v), g[u].end());
}

int main() {
    map<int, vector<int>> g;
    addEdge(g, 10, 20); addEdge(g, 10, 30);
    addEdge(g, 20, 40); addEdge(g, 30, 40); addEdge(g, 40, 30);
    removeEdge(g, 10, 30);

    for (auto& p : g) {
        cout << p.first << " -> ";
        for (int v : p.second) cout << v << " ";
        cout << "\n";
    }
    set<int> vis; queue<int> q;
    vis.insert(10); q.push(10);
    cout << "BFS(10): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (int v : g[u]) if (!vis.count(v)) { vis.insert(v); q.push(v); }
    }
    cout << "\n";
    return 0;
}
