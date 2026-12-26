#include <iostream>
#include <vector>
#include <queue>
#include <climits>
using namespace std;

const int MAX = 20;
int n = 5;
vector<pair<int, int>> adj[MAX];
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

void updateWeight(int u, int v, int w) {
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
        cout << i << " -> ";
        for (auto e : adj[i]) cout << e.first << "(w=" << e.second << ") ";
        cout << "\n";
    }
}

void bfs(int start) {
    bool visited[MAX] = {false}; queue<int> q;
    visited[start] = true; q.push(start);
    cout << "BFS(" << start << "): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (auto e : adj[u]) if (active[e.first] && !visited[e.first]) { visited[e.first] = true; q.push(e.first); }
    }
    cout << "\n";
}

void dijkstra(int src) {
    int dist[MAX]; bool done[MAX] = {false};
    for (int i = 0; i < n; i++) dist[i] = INT_MAX;
    dist[src] = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (active[i] && !done[i] && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1 || dist[u] == INT_MAX) break;
        done[u] = true;
        for (auto e : adj[u])
            if (active[e.first] && dist[u] + e.second < dist[e.first])
                dist[e.first] = dist[u] + e.second;
    }
    cout << "Dijkstra from " << src << ": ";
    for (int i = 0; i < n; i++)
        if (active[i]) cout << i << "=" << (dist[i] == INT_MAX ? -1 : dist[i]) << " ";
    cout << "\n";
}

int main() {
    addEdge(0, 1, 4); addEdge(0, 2, 1); addEdge(2, 1, 2);
    addEdge(1, 3, 1); addEdge(2, 3, 5); addEdge(3, 4, 3);
    cout << "Initial Weighted Graph:\n"; display();
    cout << "hasEdge(0, 2): " << (hasEdge(0, 2) ? "true" : "false") << "\n";
    bfs(0); dijkstra(0);
    updateWeight(0, 2, 10); removeEdge(1, 3); removeVertex(4);
    cout << "\nAfter update(0-2=10), removeEdge(1-3), removeVertex(4):\n";
    display(); dijkstra(0);
    return 0;
}
