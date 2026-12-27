#include <iomanip>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<int> bfsMatrix(int src, const vector<vector<int>>& mat) {
    int n = static_cast<int>(mat.size());
    vector<bool> vis(n, false);
    queue<int> q;
    vector<int> order;
    vis[src] = true;
    q.push(src);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        for (int v = 0; v < n; ++v) {
            if (mat[u][v] != 0 && !vis[v]) {
                vis[v] = true;
                q.push(v);
            }
        }
    }
    return order;
}

int main() {
    vector<vector<int>> mat = {
        {0, 1, 1, 1, 0},
        {1, 0, 1, 1, 1},
        {1, 1, 0, 1, 1},
        {1, 1, 1, 0, 1},
        {0, 1, 1, 1, 0}
    };
    int n = static_cast<int>(mat.size()), edges = 0;
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            if (mat[i][j] != 0) edges++;

    double density = (2.0 * edges) / (n * (n - 1));
    cout << fixed << setprecision(2) << "Density: " << density
         << (density >= 0.5 ? " (dense)" : " (sparse)") << '\n';
    cout << "BFS:";
    for (int v : bfsMatrix(0, mat)) cout << ' ' << v;
    cout << '\n';
    return 0;
}
