#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> transpose(const vector<vector<int>>& mat) {
    int rows = static_cast<int>(mat.size());
    int cols = static_cast<int>(mat[0].size());
    vector<vector<int>> res(cols, vector<int>(rows, 0));

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            res[c][r] = mat[r][c];
        }
    }
    return res;
}

void printMatrix(const vector<vector<int>>& mat) {
    for (int r = 0; r < static_cast<int>(mat.size()); r++) {
        for (int c = 0; c < static_cast<int>(mat[r].size()); c++) {
            cout << mat[r][c] << (c + 1 < static_cast<int>(mat[r].size()) ? " " : "");
        }
        cout << endl;
    }
}

int main() {
    vector<vector<int>> mat = {{1, 2, 3}, {4, 5, 6}};
    cout << "Original:" << endl;
    printMatrix(mat);
    cout << "Transposed:" << endl;
    printMatrix(transpose(mat));
    return 0;
}