#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingWindowMin(const vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    deque<int> dq;
    vector<int> ans;
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] >= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(nums[dq.front()]);
    }
    return ans;
}

int main() {
    vector<int> nums = {4, 2, 12, 3, 5, 1, 7};
    vector<int> res = slidingWindowMin(nums, 3);
    cout << "Window Min (k=3):";
    for (int x : res) cout << ' ' << x;
    cout << '\n';
    return 0;
}
