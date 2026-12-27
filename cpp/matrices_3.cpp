#include <iostream>
#include <vector>
using namespace std;

vector<vector<int>> multiply(const vector<vector<int>>& A,
                             const vector<vector<int>>& B) {
    int r1 = static_cast<int>(A.size());
    int c1 = static_cast<int>(A[0].size());
    int c2 = static_cast<int>(B[0].size());
    vector<vector<int>> C(r1, vector<int>(c2, 0));

    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c2; j++) {
            for (int k = 0; k < c1; k++) {
                C[i][j] += A[i][k] * B[k][j];
            }
        }
    }
    return C;
}

int main() {
    vector<vector<int>> A = {{1, 2, 3}, {4, 5, 6}};
    vector<vector<int>> B = {{7, 8}, {9, 10}, {11, 12}};
    vector<vector<int>> C = multiply(A, B);

    cout << "Product A x B:" << endl;
    for (int i = 0; i < static_cast<int>(C.size()); i++) {
        for (int j = 0; j < static_cast<int>(C[i].size()); j++) {
            cout << C[i][j] << (j + 1 < static_cast<int>(C[i].size()) ? " " : "");
        }
        cout << endl;
    }
    return 0;
}