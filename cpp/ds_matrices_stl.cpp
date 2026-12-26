#include <iostream>
#include <vector>
using namespace std;

void printMat(vector<vector<int>> &mat) {
    for (int i = 0; i < (int)mat.size(); i++) {
        for (int j = 0; j < (int)mat[i].size(); j++) {
            cout << mat[i][j] << "\t";
        }
        cout << "\n";
    }
}

int main() {
    vector<vector<int>> mat = {
        {10, 20, 30},
        {40, 50, 60}
    };

    cout << "Initial:\n";
    printMat(mat);

    cout << "Read mat.at(1).at(0): " << mat.at(1).at(0) << "\n";
    mat[0][1] = 25;

    mat.push_back({70, 80, 90});
    cout << "After adding row:\n";
    printMat(mat);

    mat.erase(mat.begin() + 1);
    cout << "After removing row 1:\n";
    printMat(mat);

    return 0;
}