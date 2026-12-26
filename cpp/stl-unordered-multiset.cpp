#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a hash multiset (allows duplicates)
    unordered_multiset<int> ums = {20, 10, 20, 30};

    // 2. Create (insert duplicate)
    ums.insert(20);

    // 3. Read and search
    cout << "Size: " << ums.size() << ", count(20): " << ums.count(20) << "\n";

    // 4. Update value (erase iterator, insert new)
    auto it = ums.find(10);
    if (it != ums.end()) { ums.erase(it); ums.insert(15); }

    // 5. Delete ONE copy of 20 (erase(20) deletes ALL 20s)
    auto one20 = ums.find(20);
    if (one20 != ums.end()) ums.erase(one20);

    // 6. Traverse (sort first for deterministic output)
    vector<int> sorted(ums.begin(), ums.end());
    sort(sorted.begin(), sorted.end());
    cout << "Unordered multiset (sorted): ";
    for (int x : sorted) cout << x << " ";
    cout << "\n";
    return 0;
}
