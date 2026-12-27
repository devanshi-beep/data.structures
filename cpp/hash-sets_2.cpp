#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {100, 4, 200, 1, 3, 2, 2, 5};
    unordered_set<int> values(nums.begin(), nums.end());

    int bestLen = 0;
    int bestStart = 0;
    for (int x : values) {
        if (values.find(x - 1) == values.end()) {
            int cur = x;
            while (values.find(cur + 1) != values.end()) {
                ++cur;
            }
            int len = cur - x + 1;
            if (len > bestLen || (len == bestLen && x < bestStart)) {
                bestLen = len;
                bestStart = x;
            }
        }
    }

    cout << "Longest length: " << bestLen << "\n";
    cout << "Sequence:";
    for (int i = 0; i < bestLen; ++i) cout << " " << (bestStart + i);
    cout << "\n";
    return 0;
}