#include <deque>
#include <iostream>
#include <vector>
using namespace std;

vector<int> slidingWindowMax(const vector<int>& nums, int k) {
    int n = static_cast<int>(nums.size());
    deque<int> dq;
    vector<int> ans;
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) ans.push_back(nums[dq.front()]);
    }
    return ans;
}

int main() {
    vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};
    vector<int> res = slidingWindowMax(nums, 3);
    cout << "Window Max (k=3):";
    for (int x : res) cout << ' ' << x;
    cout << '\n';
    return 0;
}
