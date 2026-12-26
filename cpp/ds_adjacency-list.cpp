#include <iostream>
#include <vector>
#include <queue>
using namespace std;

const int MAX = 20;
int n = 5;
vector<pair<int, int>> adj[MAX];
int label[MAX] = {10, 20, 30, 40, 50};
bool active[MAX] = {true, true, true, true, true};

void addEdge(int u, int v, int w) {
    adj[u].push_back({v, w});
    adj[v].push_back({u, w});
}

bool hasEdge(int u, int v) {
    if (!active[u] || !active[v]) return false;
    for (auto e : adj[u]) if (e.first == v) return true;
    return false;
}

void updateEdge(int u, int v, int w) {
    for (auto& e : adj[u]) if (e.first == v) e.second = w;
    for (auto& e : adj[v]) if (e.first == u) e.second = w;
}

void removeEdge(int u, int v) {
    for (int i = 0; i < (int)adj[u].size(); i++)
        if (adj[u][i].first == v) { adj[u].erase(adj[u].begin() + i); break; }
    for (int i = 0; i < (int)adj[v].size(); i++)
        if (adj[v][i].first == u) { adj[v].erase(adj[v].begin() + i); break; }
}

void removeVertex(int v) {
    active[v] = false;
    for (auto e : adj[v]) removeEdge(e.first, v);
    adj[v].clear();
}

void display() {
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        cout << "[" << label[i] << "] -> ";
        for (auto e : adj[i]) cout << label[e.first] << "(" << e.second << ") -> ";
        cout << "null\n";
    }
}

void bfs(int start) {
    bool visited[MAX] = {false}; queue<int> q;
    visited[start] = true; q.push(start);
    cout << "BFS(" << label[start] << "): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << label[u] << " ";
        for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) { visited[e.first] = true; q.push(e.first); }
    }
    cout << "\n";
}

void dfsHelper(int u, bool visited[]) {
    visited[u] = true; cout << label[u] << " ";
    for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) dfsHelper(e.first, visited);
}

int main() {
    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);
    addEdge(2, 3, 1); addEdge(2, 4, 7);
    cout << "Initial Adjacency List:\n"; display();
    cout << "hasEdge(10, 30): " << (hasEdge(0, 2) ? "true" : "false") << "\n";
    bfs(0);
    bool vis[MAX] = {false};
    cout << "DFS(10): "; dfsHelper(0, vis); cout << "\n";
    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);
    cout << "\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\n";
    display(); bfs(0);
    return 0;
}
