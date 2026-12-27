#include <functional>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int kthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minPQ;
    for (int x : nums) {
        minPQ.push(x);
        if (static_cast<int>(minPQ.size()) > k) {
            minPQ.pop();
        }
    }
    return minPQ.top();
}

int main() {
    vector<int> nums = {3, 2, 3, 1, 2, 4, 5, 5, 6};
    int k = 4;
    cout << k << "th largest element: " << kthLargest(nums, k) << "\n";
    return 0;
}