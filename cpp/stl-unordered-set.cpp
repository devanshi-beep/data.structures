#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a hash set of unique values
    unordered_set<int> us = {30, 10, 20, 20}; // duplicate ignored

    // 2. Create (insert value)
    us.insert(40);

    // 3. Read and search
    cout << "Size: " << us.size() << ", count(20): " << us.count(20) << "\n";
    if (us.find(30) != us.end()) {
        cout << "Found 30\n";
    }

    // 4. Update (erase old value, insert new value)
    us.erase(20);
    us.insert(25);

    // 5. Delete a value
    us.erase(10);

    // 6. Traverse (sort first for deterministic output)
    vector<int> sorted(us.begin(), us.end());
    sort(sorted.begin(), sorted.end());
    cout << "Unordered set (sorted): ";
    for (int x : sorted) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
