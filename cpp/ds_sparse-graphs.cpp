#include <iostream>
#include <vector>
#include <queue>
#include <iomanip>
using namespace std;

const int MAXN = 10;
vector<int> adj[MAXN];

bool hasEdge(int u, int v) {
    for (int i = 0; i < (int)adj[u].size(); i++) {
        if (adj[u][i] == v) return true;
    }
    return false;
}

void addEdge(int u, int v) {
    if (u == v || hasEdge(u, v)) return;
    adj[u].push_back(v);
    adj[v].push_back(u);
}

void removeEdge(int u, int v) {
    for (int i = 0; i < (int)adj[u].size(); i++) {
        if (adj[u][i] == v) {
            adj[u].erase(adj[u].begin() + i);
            break;
        }
    }
    for (int i = 0; i < (int)adj[v].size(); i++) {
        if (adj[v][i] == u) {
            adj[v].erase(adj[v].begin() + i);
            break;
        }
    }
}

int countEdges(int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += (int)adj[i].size();
    return total / 2;
}

double density(int n) {
    if (n < 2) return 0.0;
    return (2.0 * countEdges(n)) / (n * (n - 1));
}

void bfs(int start) {
    bool visited[MAXN] = {false};
    queue<int> q;
    visited[start] = true;
    q.push(start);

    cout << "BFS from " << start << ": ";
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << u << " ";
        for (int i = 0; i < (int)adj[u].size(); i++) {
            int v = adj[u][i];
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    cout << endl;
}

void printGraph(int n) {
    for (int u = 0; u < n; u++) {
        cout << "  " << u << " -> ";
        for (int i = 0; i < (int)adj[u].size(); i++) cout << adj[u][i] << " ";
        cout << endl;
    }
}

int main() {
    int n = 6;
    addEdge(0, 1);
    addEdge(0, 2);
    addEdge(1, 3);
    addEdge(2, 4);
    addEdge(4, 5);

    cout << "Sparse Graph Adjacency List:" << endl;
    printGraph(n);
    cout << fixed << setprecision(3);
    cout << "Edges: " << countEdges(n) << ", Density: " << density(n) << endl;

    bfs(0);

    removeEdge(2, 4);
    cout << "After removing edge (2, 4), Edges: " << countEdges(n)
         << ", Density: " << density(n) << endl;
    return 0;
}