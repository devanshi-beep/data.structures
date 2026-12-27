#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {3, 5, 2, -4, 8, 11, 5, 2};
    int target = 7;
    unordered_set<int> seen;
    vector<pair<int, int>> pairs;

    for (int x : nums) {
        int need = target - x;
        if (seen.find(need) != seen.end()) {
            pairs.push_back(make_pair(min(x, need), max(x, need)));
        }
        seen.insert(x);
    }

    sort(pairs.begin(), pairs.end());
    pairs.erase(unique(pairs.begin(), pairs.end()), pairs.end());

    cout << "Pairs summing to " << target << ":\n";
    for (const auto& p : pairs) {
        cout << "  (" << p.first << ", " << p.second << ")\n";
    }
    return 0;
}