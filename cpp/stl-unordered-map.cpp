#include <iostream>
#include <unordered_map>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a hash map
    unordered_map<string, int> um;

    // 2. Create (insert key-value pairs)
    um["banana"] = 2;
    um["apple"] = 5;
    um.insert(make_pair("cherry", 4));

    // 3. Read and search safely with find/count
    auto it = um.find("banana");
    if (it != um.end()) cout << "banana: " << it->second << "\n";
    cout << "count(mango): " << um.count("mango") << "\n";

    // 4. Update existing value
    um["banana"] = 8;

    // 5. Delete by key
    um.erase("cherry");

    // 6. Traverse (sort pairs for deterministic output)
    vector<pair<string, int>> items(um.begin(), um.end());
    sort(items.begin(), items.end());
    cout << "Unordered map (sorted): ";
    for (auto p : items) cout << p.first << ":" << p.second << " ";
    cout << "\n";
    return 0;
}
