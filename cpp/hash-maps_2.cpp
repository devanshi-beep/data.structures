#include <algorithm>
#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {4, 2, 4, 1, 2, 4, 3, 1, 1, 1};
    unordered_map<int, int> freq;
    for (int x : nums) {
        ++freq[x];
    }

    vector<pair<int, int>> sortedFreq(freq.begin(), freq.end());
    sort(sortedFreq.begin(), sortedFreq.end());

    cout << "Frequencies (sorted by key):\n";
    for (const auto& entry : sortedFreq) {
        cout << "  " << entry.first << " -> " << entry.second << "\n";
    }
    return 0;
}