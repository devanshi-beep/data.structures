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
}

bool hasEdge(int u, int v) {
    if (!active[u] || !active[v]) return false;
    for (int x : adj[u]) if (x == v) return true;
    return false;
}

void removeEdge(int u, int v) {
    adj[u].erase(remove(adj[u].begin(), adj[u].end(), v), adj[u].end());
}

void removeVertex(int v) {
    active[v] = false;
    adj[v].clear();
    for (int i = 0; i < n; i++) removeEdge(i, v);
}

int inDegree(int v) {
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        for (int x : adj[i]) if (x == v) cnt++;
    }
    return cnt;
}

void display() {
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        cout << label[i] << " [in=" << inDegree(i) << ", out=" << adj[i].size() << "] -> ";
        for (int x : adj[i]) if (active[x]) cout << label[x] << " ";
        cout << "\n";
    }
}

void bfs(int start) {
    bool visited[MAX] = {false};
    queue<int> q;
    visited[start] = true; q.push(start);
    cout << "BFS(" << label[start] << "): ";
    while (!q.empty()) {
        int u = q.front(); q.pop();
        cout << label[u] << " ";
        for (int v : adj[u]) {
            if (active[v] && !visited[v]) { visited[v] = true; q.push(v); }
        }
    }
    cout << "\n";
}

void dfsHelper(int u, bool visited[]) {
    visited[u] = true; cout << label[u] << " ";
    for (int v : adj[u]) if (active[v] && !visited[v]) dfsHelper(v, visited);
}

void dfs(int start) {
    bool visited[MAX] = {false};
    cout << "DFS(" << label[start] << "): ";
    dfsHelper(start, visited);
    cout << "\n";
}

int main() {
    addEdge(0, 1); addEdge(0, 2); addEdge(1, 3);
    addEdge(2, 3); addEdge(3, 4); addEdge(4, 2);
    cout << "Initial Directed Graph:\n"; display();
    cout << "hasEdge(A->B): " << (hasEdge(0, 1) ? "true" : "false")
         << " | hasEdge(B->A): " << (hasEdge(1, 0) ? "true" : "false") << "\n";
    bfs(0); dfs(0);
    label[4] = 'Z'; removeEdge(0, 2); removeVertex(3);
    cout << "\nAfter rename(E->Z), removeEdge(A->C), removeVertex(D):\n";
    display(); bfs(0);
    return 0;
}
