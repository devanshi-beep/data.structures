#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int subarraySum(const vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    freq[0] = 1;
    int prefix = 0;
    int count = 0;
    for (int x : nums) {
        prefix += x;
        auto it = freq.find(prefix - k);
        if (it != freq.end()) {
            count += it->second;
        }
        ++freq[prefix];
    }
    return count;
}

int main() {
    vector<int> nums = {1, 2, 3, -2, 2, 1, -1};
    int k = 3;
    cout << "Subarrays summing to " << k << ": " << subarraySum(nums, k) << "\n";
    return 0;
}