#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> firstNegativeInWindow(const vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    deque<int> dq;
    vector<int> ans;
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        if (nums[i] < 0) dq.push_back(i);
        if (i >= k - 1) {
            ans.push_back(dq.empty() ? 0 : nums[dq.front()]);
        }
    }
    return ans;
}

int main() {
    vector<int> nums = {12, -1, -7, 8, -15, 30, 16, 28};
    vector<int> res = firstNegativeInWindow(nums, 3);
    cout << "First Negative (k=3):";
    for (int x : res) cout << ' ' << x;
    cout << '\n';
    return 0;
}
