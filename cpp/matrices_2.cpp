#include <iostream>
#include <vector>
using namespace std;

void printSpiral(const vector<vector<int>>& mat) {
    int top = 0, bottom = static_cast<int>(mat.size()) - 1;
    int left = 0, right = static_cast<int>(mat[0].size()) - 1;
    bool first = true;

    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) {
            cout << (first ? "" : " ") << mat[top][c];
            first = false;
        }
        top++;
        for (int r = top; r <= bottom; r++) {
            cout << " " << mat[r][right];
        }
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) {
                cout << " " << mat[bottom][c];
            }
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) {
                cout << " " << mat[r][left];
            }
            left++;
        }
    }
    cout << endl;
}

int main() {
    vector<vector<int>> mat = {
        {1, 2, 3, 4},
        {5, 6, 7, 8},
        {9, 10, 11, 12}
    };
    cout << "Spiral order: ";
    printSpiral(mat);
    return 0;
}