#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void printVector(const vector<int>& v) {
    for (int i = 0; i < static_cast<int>(v.size()); i++) {
        cout << v[i] << (i + 1 < static_cast<int>(v.size()) ? " " : "");
    }
    cout << endl;
}

int main() {
    vector<int> nums = {3, 1, 4, 1, 5, 1, 9};
    cout << "Before: ";
    printVector(nums);

    int target = 1;
    nums.erase(remove(nums.begin(), nums.end(), target), nums.end());

    cout << "After removing " << target << ": ";
    printVector(nums);
    return 0;
}