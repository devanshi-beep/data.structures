#include <algorithm>
#include <iostream>
#include <unordered_set>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {5, 3, 8, 3, 9, 5, 1, 5, 8};
    unordered_set<int> seen;
    unordered_set<int> dupSet;

    for (int x : nums) {
        if (!seen.insert(x).second) {
            dupSet.insert(x);
        }
    }

    vector<int> dups(dupSet.begin(), dupSet.end());
    sort(dups.begin(), dups.end());

    cout << "Has duplicates: " << (dups.empty() ? "no" : "yes") << "\n";
    cout << "Duplicate values:";
    for (int d : dups) cout << " " << d;
    cout << "\n";
    return 0;
}