#include <iostream>
using namespace std;

void display(int mat[10][10], int r, int c) {
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) cout << mat[i][j] << "\t";
        cout << "\n";
    }
}

void searchMatrix(int mat[10][10], int r, int c, int key) {
    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            if (mat[i][j] == key) {
                cout << "Found " << key << " at (" << i << ", " << j << ")\n";
                return;
            }
        }
    }
    cout << key << " not found\n";
}

void updateCell(int mat[10][10], int r, int c, int ri, int ci, int val) {
    if (ri < 0 || ri >= r || ci < 0 || ci >= c) {
        cout << "Invalid cell position\n";
        return;
    }
    mat[ri][ci] = val;
}

void deleteCell(int mat[10][10], int r, int c, int ri, int ci) {
    updateCell(mat, r, c, ri, ci, 0);
}

void printTranspose(int mat[10][10], int r, int c) {
    for (int j = 0; j < c; j++) {
        for (int i = 0; i < r; i++) cout << mat[i][j] << "\t";
        cout << "\n";
    }
}

int main() {
    int r = 2, c = 3;
    int mat[10][10] = {
        {10, 20, 30},
        {40, 50, 60}
    };

    cout << "Initial 2x3 Matrix:\n";
    display(mat, r, c);

    cout << "Read mat[0][2]: " << mat[0][2] << "\n";
    searchMatrix(mat, r, c, 40);
    searchMatrix(mat, r, c, 99);

    updateCell(mat, r, c, 0, 1, 25);
    cout << "After update (0,1) to 25:\n";
    display(mat, r, c);

    deleteCell(mat, r, c, 1, 2);
    cout << "After delete (1,2) -> set 0:\n";
    display(mat, r, c);

    cout << "Transpose (3x2):\n";
    printTranspose(mat, r, c);

    return 0;
}