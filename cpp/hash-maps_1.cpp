#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

pair<int, int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        auto it = seen.find(need);
        if (it != seen.end()) {
            return make_pair(it->second, i);
        }
        seen[nums[i]] = i;
    }
    return make_pair(-1, -1);
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    pair<int, int> ans = twoSum(nums, target);
    cout << "Indices for target " << target << ": "
         << ans.first << ", " << ans.second << "\n";
    cout << "Values: " << nums[ans.first] << " + " << nums[ans.second]
         << " = " << target << "\n";
    return 0;
}