#include <deque>
#include <iostream>
#include <vector>
using namespace std;

long long sumOfMinAndMax(const vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    deque<int> minDq, maxDq;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        if (!minDq.empty() && minDq.front() <= i - k) minDq.pop_front();
        if (!maxDq.empty() && maxDq.front() <= i - k) maxDq.pop_front();
        while (!minDq.empty() && nums[minDq.back()] >= nums[i]) minDq.pop_back();
        while (!maxDq.empty() && nums[maxDq.back()] <= nums[i]) maxDq.pop_back();
        minDq.push_back(i);
        maxDq.push_back(i);
        if (i >= k - 1) {
            total += nums[minDq.front()] + nums[maxDq.front()];
        }
    }
    return total;
}

int main() {
    vector<int> nums = {2, 5, -1, 7, -3, -1, -2};
    cout << "Sum of min+max (k=4): " << sumOfMinAndMax(nums, 4) << '\n';
    return 0;
}
