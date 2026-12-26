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
    adj[v].push_back(u);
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
    for (int x : adj[v])
        adj[x].erase(remove(adj[x].begin(), adj[x].end(), v), adj[x].end());
    adj[v].clear();
}

void display() {
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        cout << label[i] << " -> ";
        for (int x : adj[i]) cout << label[x] << " ";
        cout << "\n";
    }
}

void dfsHelper(int u, bool visited[]) {
    visited[u] = true; cout << label[u] << " ";
    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited);
}

void shortestPathBFS(int src, int dst) {
    int dist[MAX], parent[MAX];
    for (int i = 0; i < n; i++) { dist[i] = -1; parent[i] = -1; }
    queue<int> q;
    dist[src] = 0; q.push(src);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (active[v] && dist[v] == -1) {
                dist[v] = dist[u] + 1;
                parent[v] = u;
                q.push(v);
            }
        }
    }
    cout << "Shortest hops(" << label[src] << " -> " << label[dst] << ") = " << dist[dst];
    if (dist[dst] != -1) {
        vector<int> path;
        for (int cur = dst; cur != -1; cur = parent[cur]) path.push_back(cur);
        reverse(path.begin(), path.end());
        cout << " | Path: ";
        for (int x : path) cout << label[x] << " ";
    }
    cout << "\n";
}

int main() {
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3); addEdge(2, 4); addEdge(3, 4);
    cout << "Initial Unweighted Graph:\n"; display();
    cout << "hasEdge(A, C): " << (hasEdge(0, 2) ? "true" : "false") << "\n";
    bool vis[MAX] = {false};
    cout << "DFS(A): "; dfsHelper(0, vis); cout << "\n";
    shortestPathBFS(0, 4);
    label[2] = 'Z'; removeEdge(2, 4); removeVertex(1);
    cout << "\nAfter rename(C->Z), removeEdge(Z-E), removeVertex(B):\n";
    display(); shortestPathBFS(0, 4);
    return 0;
}
