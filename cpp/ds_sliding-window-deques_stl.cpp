#include <deque>
#include <iostream>
#include <vector>

std::vector<int> maxSlidingWindow(const std::vector<int>& nums, std::size_t k) {
    std::vector<int> res;
    std::deque<std::size_t> dq;
    for (std::size_t i = 0; i < nums.size(); ++i) {
        if (!dq.empty() && dq.front() + k <= i) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i + 1 >= k) res.push_back(nums[dq.front()]);
    }
    return res;
}

int main() {
    std::vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};
    std::vector<int> ans = maxSlidingWindow(nums, 3);
    std::cout << "std::deque Sliding Window Max (k=3): [";
    for (std::size_t i = 0; i < ans.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << ans[i];
    }
    std::cout << "]\n";
    return 0;
}
