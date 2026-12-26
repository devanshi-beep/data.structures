#include <iostream>
#include <vector>
#include <queue>
#include <algorithm>
using namespace std;

const int MAX = 20;
int n = 5;
vector<int> adj[MAX];
char label[MAX] = {'A', 'B', 'C', 'D', 'E'};
bool active[MAX] = {true, true, true, true, true};

void addEdge(int u, int v) {
    adj[u].push_back(v);
    if (u != v) adj[v].push_back(u);
}

bool hasEdge(int u, int v) {
    if (!active[u] || !active[v]) return false;
    for (int x : adj[u]) if (x == v) return true;
    return false;
}

void removeEdge(int u, int v) {
    adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());
    adj[v].erase(remove(adj[v].begin(), adj[v].end(), u), adj[v].end());
}

void removeVertex(int v) {
    active[v] = false;
    for (int x : adj[v]) {
        adj[x].erase(remove(adj[x].begin(), adj[x].end(), v), adj[x].end());
    }
    adj[v].clear();
}

void display() {
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        cout << label[i] << " (deg=" << adj[i].size() << ") -- ";
        for (int x : adj[i]) cout << label[x] << " ";
        cout << "\n";
    }
}

void dfsHelper(int u, bool visited[], bool show) {
    visited[u] = true;
    if (show) cout << label[u] << " ";
    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited, show);
}

int countComponents() {
    bool visited[MAX] = {false};
    int comps = 0;
    for (int i = 0; i < n; i++) {
        if (active[i] && !visited[i]) { comps++; dfsHelper(i, visited, false); }
    }
    return comps;
}

void bfs(int start) {
    bool visited[MAX] = {false}; queue<int> q;
    visited[start] = true; q.push(start);
    cout << "BFS(" << label[start] << "): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << label[u] << " ";
        for (int v : adj[u]) if (active[v] && !visited[v]) { visited[v] = true; q.push(v); }
    }
    cout << "\n";
}

int main() {
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(1, 4); addEdge(2, 3);
    cout << "Initial Graph (components=" << countComponents() << "):\n"; display();
    cout << "hasEdge(A, B): " << (hasEdge(0, 1) ? "true" : "false")
         << " | hasEdge(B, A): " << (hasEdge(1, 0) ? "true" : "false") << "\n";
    bfs(0);
    bool vis[MAX] = {false};
    cout << "DFS(A): "; dfsHelper(0, vis, true); cout << "\n";
    label[4] = 'Z'; removeEdge(0, 2); removeVertex(1);
    cout << "\nAfter rename(E->Z), removeEdge(A-C), removeVertex(B):\n";
    cout << "Components: " << countComponents() << "\n"; display();
    return 0;
}
