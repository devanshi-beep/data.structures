#include <iostream>
#include <map>
#include <queue>
#include <set>
using namespace std;

void addEdge(map<int, map<int, int>>& g, int u, int v, int w) {
    g[u][v] = w;
    g[v][u] = w;
}

void removeVertex(map<int, map<int, int>>& g, int v) {
    for (auto& p : g[v]) g[p.first].erase(v);
    g.erase(v);
}

void display(map<int, map<int, int>>& g) {
    for (auto& row : g) {
        cout << row.first << " -> ";
        for (auto& e : row.second)
            cout << e.first << "(" << e.second << ") ";
        cout << "\n";
    }
}

int main() {
    map<int, map<int, int>> g;
    addEdge(g, 10, 20, 4); addEdge(g, 10, 30, 2);
    addEdge(g, 20, 40, 5); addEdge(g, 30, 40, 1); addEdge(g, 30, 50, 7);
    cout << "Initial Graph:\n"; display(g);
    g[10][30] = g[30][10] = 9;
    removeVertex(g, 40);
    cout << "\nAfter update(10-30=9) & removeVertex(40):\n"; display(g);

    set<int> vis; queue<int> q;
    vis.insert(10); q.push(10);
    cout << "BFS(10): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (auto& e : g[u]) if (!vis.count(e.first)) { vis.insert(e.first); q.push(e.first); }
    }
    cout << "\n";
    return 0;
}
