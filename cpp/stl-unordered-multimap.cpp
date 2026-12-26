#include <iostream>
#include <unordered_map>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a hash multimap (duplicate keys allowed)
    unordered_multimap<string, int> umm;

    // 2. Create (insert duplicate keys)
    umm.insert(make_pair("a", 1));
    umm.insert(make_pair("b", 2));
    umm.insert(make_pair("a", 3));

    // 3. Read and search
    cout << "count(a): " << umm.count("a") << ", Size: " << umm.size() << "\n";
    auto it = umm.find("b");
    if (it != umm.end()) cout << "Found b -> " << it->second << "\n";

    // 4. Update value via iterator (no [] operator)
    if (it != umm.end()) it->second = 20;

    // 5. Delete ALL entries for "a" (erase(it) removes one)
    umm.erase("a");

    // 6. Traverse (sort pairs for deterministic output)
    vector<pair<string, int>> items(umm.begin(), umm.end());
    sort(items.begin(), items.end());
    cout << "Unordered multimap (sorted): ";
    for (auto p : items) cout << p.first << ":" << p.second << " ";
    cout << "\n";
    return 0;
}
