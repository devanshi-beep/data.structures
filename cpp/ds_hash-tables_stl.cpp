#include <iostream>
#include <unordered_map>
#include <vector>
#include <algorithm>
using namespace std;

void printSorted(const unordered_map<int, int>& table) {
    vector<pair<int, int>> items(table.begin(), table.end());
    sort(items.begin(), items.end());
    cout << "{ ";
    for (auto& p : items) cout << p.first << ":" << p.second << " ";
    cout << "}\n";
}

int main() {
    unordered_map<int, int> table;
    table[12] = 100;
    table[22] = 200;
    table[32] = 300;
    table.insert({15, 150});
    printSorted(table);

    auto it = table.find(22);
    if (it != table.end()) cout << "Found 22 -> " << it->second << "\n";
    cout << "Key 99 found? " << (table.count(99) ? "Yes" : "No") << "\n";

    table[32] = 350;
    table.erase(22);
    printSorted(table);
    cout << "size=" << table.size() << ", buckets=" << table.bucket_count() << "\n";
    return 0;
}