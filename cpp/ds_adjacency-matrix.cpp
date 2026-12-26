#include <iostream>
#include <iomanip>
#include <queue>
using namespace std;

const int MAX = 20;
int n = 5;
int mat[MAX][MAX];
int label[MAX] = {10, 20, 30, 40, 50};
bool active[MAX] = {true, true, true, true, true};

void addEdge(int u, int v, int w) {
    mat[u][v] = w;
    mat[v][u] = w;
}

bool hasEdge(int u, int v) {
    return active[u] && active[v] && mat[u][v] != 0;
}

void updateEdge(int u, int v, int w) {
    if (hasEdge(u, v)) mat[u][v] = mat[v][u] = w;
}

void removeEdge(int u, int v) {
    mat[u][v] = mat[v][u] = 0;
}

void removeVertex(int v) {
    active[v] = false;
    for (int i = 0; i < n; i++) mat[v][i] = mat[i][v] = 0;
}

void display() {
    cout << "    ";
    for (int j = 0; j < n; j++) if (active[j]) cout << setw(4) << label[j];
    cout << "\n";
    for (int i = 0; i < n; i++) {
        if (!active[i]) continue;
        cout << setw(4) << label[i];
        for (int j = 0; j < n; j++) {
            if (!active[j]) continue;
            if (mat[i][j] == 0) cout << setw(4) << ".";
            else cout << setw(4) << mat[i][j];
        }
        cout << "\n";
    }
}

void bfs(int start) {
    bool visited[MAX] = {false}; queue<int> q;
    visited[start] = true; q.push(start);
    cout << "BFS(" << label[start] << "): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << label[u] << " ";
        for (int v = 0; v < n; v++)
            if (active[v] && mat[u][v] != 0 && !visited[v]) { visited[v] = true; q.push(v); }
    }
    cout << "\n";
}

void dfsHelper(int u, bool visited[]) {
    visited[u] = true; cout << label[u] << " ";
    for (int v = 0; v < n; v++)
        if (active[v] && mat[u][v] != 0 && !visited[v]) dfsHelper(v, visited);
}

int main() {
    addEdge(0, 1, 4); addEdge(0, 2, 2); addEdge(1, 3, 5);
    addEdge(2, 3, 1); addEdge(2, 4, 7);
    cout << "Initial Adjacency Matrix:\n"; display();
    cout << "hasEdge(10, 30): " << (hasEdge(0, 2) ? "true" : "false")
         << " | hasEdge(10, 50): " << (hasEdge(0, 4) ? "true" : "false") << "\n";
    bfs(0);
    bool vis[MAX] = {false};
    cout << "DFS(10): "; dfsHelper(0, vis); cout << "\n";
    updateEdge(0, 2, 9); removeEdge(1, 3); removeVertex(3);
    cout << "\nAfter update(10-30=9), removeEdge(20-40), removeVertex(40):\n";
    display(); bfs(0);
    return 0;
}
