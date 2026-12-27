#include <iostream>
#include <utility>
#include <vector>
using namespace std;

void partitionEvenOdd(vector<int>& nums) {
    int left = 0;
    int right = static_cast<int>(nums.size()) - 1;
    while (left < right) {
        while (left < right && nums[left] % 2 == 0) {
            left++;
        }
        while (left < right && nums[right] % 2 != 0) {
            right--;
        }
        if (left < right) {
            swap(nums[left], nums[right]);
        }
    }
}

int main() {
    vector<int> nums = {7, 4, 3, 8, 5, 2, 9, 6};
    partitionEvenOdd(nums);

    cout << "Partitioned (even first): ";
    for (int i = 0; i < static_cast<int>(nums.size()); i++) {
        cout << nums[i] << (i + 1 < static_cast<int>(nums.size()) ? " " : "");
    }
    cout << endl;
    return 0;
}