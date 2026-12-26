#include <iostream>
#include <queue>
#include <iomanip>
using namespace std;

const int MAXN = 10;
int mat[MAXN][MAXN];

void addEdge(int u, int v) {
    if (u == v) return;
    mat[u][v] = 1;
    mat[v][u] = 1;
}

void removeEdge(int u, int v) {
    mat[u][v] = 0;
    mat[v][u] = 0;
}

bool hasEdge(int u, int v) {
    return mat[u][v] == 1;
}

int countEdges(int n) {
    int e = 0;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (mat[i][j] == 1) e++;
        }
    }
    return e;
}

double density(int n) {
    if (n < 2) return 0.0;
    return (2.0 * countEdges(n)) / (n * (n - 1));
}

void printMatrix(int n) {
    for (int i = 0; i < n; i++) {
        cout << "  ";
        for (int j = 0; j < n; j++) {
            cout << mat[i][j] << " ";
        }
        cout << endl;
    }
}

void bfs(int start, int n) {
    bool visited[MAXN] = {false};
    queue<int> q;
    visited[start] = true;
    q.push(start);

    cout << "BFS from " << start << ": ";
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        cout << u << " ";
        for (int v = 0; v < n; v++) {
            if (mat[u][v] == 1 && !visited[v]) {
                visited[v] = true;
                q.push(v);
            }
        }
    }
    cout << endl;
}

int main() {
    int n = 5;
    addEdge(0, 1);
    addEdge(0, 2);
    addEdge(0, 3);
    addEdge(1, 2);
    addEdge(1, 4);
    addEdge(2, 3);
    addEdge(3, 4);

    cout << "Dense Graph Adjacency Matrix:" << endl;
    printMatrix(n);
    cout << fixed << setprecision(3);
    cout << "Edges: " << countEdges(n) << ", Density: " << density(n) << endl;
    cout << "hasEdge(1, 3): " << (hasEdge(1, 3) ? "true" : "false") << endl;
    cout << "hasEdge(2, 3): " << (hasEdge(2, 3) ? "true" : "false") << endl;

    bfs(0, n);

    removeEdge(0, 3);
    cout << "After removing (0, 3), Edges: " << countEdges(n)
         << ", Density: " << density(n) << endl;
    return 0;
}