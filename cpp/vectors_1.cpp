#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {38, 12, 54, 7, 29, 19};
    sort(nums.begin(), nums.end());

    cout << "Sorted: ";
    for (int i = 0; i < static_cast<int>(nums.size()); i++) {
        cout << nums[i] << (i + 1 < static_cast<int>(nums.size()) ? " " : "");
    }
    cout << endl;

    int target = 29;
    auto it = lower_bound(nums.begin(), nums.end(), target);
    if (it != nums.end() && *it == target) {
        cout << "Found " << target << " at index " << (it - nums.begin()) << endl;
    } else {
        cout << target << " not found" << endl;
    }
    return 0;
}