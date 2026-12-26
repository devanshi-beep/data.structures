#include <iostream>
#include <vector>
#include <queue>
#include <iomanip>
using namespace std;

int main() {
    int n = 5;
    vector<vector<int>> mat(n, vector<int>(n, 0));
    mat[0][1] = mat[1][0] = 4;
    mat[0][2] = mat[2][0] = 2;
    mat[1][3] = mat[3][1] = 5;
    mat[2][3] = mat[3][2] = 1;
    mat[2][4] = mat[4][2] = 7;

    cout << "hasEdge(0,2): " << (mat[0][2] != 0) << "\n";
    mat[0][2] = mat[2][0] = 9;
    mat[1][3] = mat[3][1] = 0;

    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) cout << setw(3) << mat[i][j];
        cout << "\n";
    }
    vector<bool> vis(n, false); queue<int> q;
    vis[0] = true; q.push(0);
    cout << "BFS(0): ";
    while (!q.empty()) {
        int u = q.front(); q.pop(); cout << u << " ";
        for (int v = 0; v < n; v++) if (mat[u][v] && !vis[v]) { vis[v] = true; q.push(v); }
    }
    cout << "\n";
    return 0;
}
