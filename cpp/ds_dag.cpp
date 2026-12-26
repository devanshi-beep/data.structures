#include <iostream>
#include <vector>
#include <queue>
using namespace std;

const int MAXN = 10;
vector<int> adj[MAXN];

bool hasPath(int start, int target) {
    bool visited[MAXN] = {false};
    queue<int> q;
    q.push(start);
    visited[start] = true;

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (u == target) return true;
        for (int i = 0; i < (int)adj[u].size(); i++) {
            int v = adj[u][i];
            if (!visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    return false;
}

bool addEdge(int u, int v) {
    if (u == v || hasPath(v, u)) {
        return false; // would create a cycle
    }
    adj[u].push_back(v);
    return true;
}

void topoSort(int n) {
    int indeg[MAXN] = {0};
    for (int u = 0; u < n; u++) {
        for (int i = 0; i < (int)adj[u].size(); i++) {
            indeg[adj[u][i]]++;
        }
    }

    queue<int> q;
    for (int i = 0; i < n; i++) {
        if (indeg[i] == 0) q.push(i);
    }

    cout << "Topological Order (Kahn): ";
    int count = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << u << " ";
        count++;
        for (int i = 0; i < (int)adj[u].size(); i++) {
            int v = adj[u][i];
            indeg[v]--;
            if (indeg[v] == 0) q.push(v);
        }
    }
    if (count != n) cout << "(cycle detected!)";
    cout << endl;
}

int main() {
    int n = 6;
    addEdge(5, 2);
    addEdge(5, 0);
    addEdge(4, 0);
    addEdge(4, 1);
    addEdge(2, 3);
    addEdge(3, 1);

    cout << "Add edge 1 -> 5? " << (addEdge(1, 5) ? "Added" : "Rejected (cycle)") << endl;

    cout << "Adjacency List:" << endl;
    for (int u = 0; u < n; u++) {
        cout << "  " << u << " -> ";
        for (int i = 0; i < (int)adj[u].size(); i++) cout << adj[u][i] << " ";
        cout << endl;
    }

    topoSort(n);
    return 0;
}