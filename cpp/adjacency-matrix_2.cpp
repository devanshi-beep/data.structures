#include <iostream>
#include <vector>
#include <queue>
using namespace std;

void addEdge(vector<vector<int>>& mat, int u, int v) {
    mat[u][v] = 1;
    mat[v][u] = 1;
}

int main() {
    int V = 5;
    vector<vector<int>> mat(V, vector<int>(V, 0));
    addEdge(mat, 0, 1);
    addEdge(mat, 0, 2);
    addEdge(mat, 1, 3);
    addEdge(mat, 2, 3);
    addEdge(mat, 2, 4);

    vector<bool> visited(V, false);
    queue<int> q;
    visited[0] = true;
    q.push(0);

    cout << "BFS on Matrix from 0:";
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << " " << u;
        for (int v = 0; v < V; v++) {
            if (mat[u][v] != 0 && !visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    cout << "\n";
    return 0;
}
