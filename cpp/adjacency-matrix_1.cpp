#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

void addEdge(vector<vector<int>>& mat, int u, int v, int w) {
    mat[u][v] = w;
    mat[v][u] = w;
}

int main() {
    int V = 4;
    vector<vector<int>> mat(V, vector<int>(V, 0));
    addEdge(mat, 0, 1, 4);
    addEdge(mat, 0, 2, 2);
    addEdge(mat, 1, 3, 5);
    addEdge(mat, 2, 3, 1);

    cout << "Adjacency Matrix:\n";
    for (int i = 0; i < V; i++) {
        for (int j = 0; j < V; j++) cout << setw(3) << mat[i][j];
        cout << "\n";
    }
    cout << "hasEdge(0, 2): " << (mat[0][2] != 0 ? "true" : "false")
         << ", weight=" << mat[0][2] << "\n";
    cout << "hasEdge(0, 3): " << (mat[0][3] != 0 ? "true" : "false") << "\n";
    return 0;
}
