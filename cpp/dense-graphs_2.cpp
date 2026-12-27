#include <climits>
#include <iostream>
#include <vector>
using namespace std;

int primMSTMatrix(const vector<vector<int>>& mat) {
    int n = static_cast<int>(mat.size());
    vector<int> key(n, INT_MAX);
    vector<bool> inMST(n, false);
    key[0] = 0;
    int total = 0;

    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i) {
            if (!inMST[i] && (u == -1 || key[i] < key[u])) u = i;
        }
        inMST[u] = true;
        total += key[u];
        for (int v = 0; v < n; ++v) {
            if (mat[u][v] > 0 && !inMST[v] && mat[u][v] < key[v]) {
                key[v] = mat[u][v];
            }
        }
    }
    return total;
}

int main() {
    vector<vector<int>> mat = {
        {0, 2, 0, 6, 3},
        {2, 0, 3, 8, 5},
        {0, 3, 0, 0, 7},
        {6, 8, 0, 0, 9},
        {3, 5, 7, 9, 0}
    };
    cout << "Prim MST weight: " << primMSTMatrix(mat) << '\n';
    return 0;
}
