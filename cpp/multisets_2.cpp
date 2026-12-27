#include <iomanip>
#include <iostream>
#include <set>
#include <vector>
using namespace std;

vector<double> medianSlidingWindow(const vector<int>& nums, int k) {
    multiset<int> low, high;
    auto rebalance = [&]() {
        while (low.size() > high.size() + 1) {
            high.insert(*low.rbegin());
            low.erase(prev(low.end()));
        }
        while (low.size() < high.size()) {
            low.insert(*high.begin());
            high.erase(high.begin());
        }
    };

    vector<double> medians;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        if (low.empty() || nums[i] <= *low.rbegin()) low.insert(nums[i]);
        else high.insert(nums[i]);
        rebalance();

        if (i >= k) {
            int out = nums[i - k];
            auto it = low.find(out);
            if (it != low.end()) low.erase(it);
            else high.erase(high.find(out));
            rebalance();
        }
        if (i >= k - 1) {
            if (k % 2 == 1) medians.push_back(static_cast<double>(*low.rbegin()));
            else medians.push_back((static_cast<double>(*low.rbegin()) + *high.begin()) / 2.0);
        }
    }
    return medians;
}

int main() {
    vector<int> nums = {1, 3, -1, -3, 5, 3, 6, 7};
    int k = 3;
    vector<double> res = medianSlidingWindow(nums, k);
    cout << fixed << setprecision(1) << "Medians (k=" << k << "):";
    for (double m : res) cout << " " << m;
    cout << "\n";
    return 0;
}