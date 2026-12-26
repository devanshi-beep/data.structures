#include <deque>
#include <iostream>
#include <vector>

std::vector<int> slidingWindowMin(const std::vector<int>& arr, std::size_t k) {
    std::vector<int> result;
    std::deque<std::size_t> dq; // indices with increasing values
    for (std::size_t i = 0; i < arr.size(); ++i) {
        while (!dq.empty() && dq.front() + k <= i) dq.pop_front();
        while (!dq.empty() && arr[dq.back()] >= arr[i]) dq.pop_back();
        dq.push_back(i);
        if (i + 1 >= k) result.push_back(arr[dq.front()]);
    }
    return result;
}

int main() {
    std::vector<int> nums = {10, 5, 2, 7, 8, 7};
    std::vector<int> mins = slidingWindowMin(nums, 3);
    std::cout << "Sliding Window Min (k=3) on {10,5,2,7,8,7}: ";
    for (std::size_t i = 0; i < mins.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << mins[i];
    }
    std::cout << "\n";
    return 0;
}
