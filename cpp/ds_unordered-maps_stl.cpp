#include <iostream>
#include <unordered_map>
#include <vector>
#include <algorithm>
using namespace std;

void printSorted(const unordered_map<int, int>& um) {
    vector<pair<int, int>> v(um.begin(), um.end());
    sort(v.begin(), v.end());
    cout << "{ ";
    for (auto& p : v) cout << p.first << ":" << p.second << " ";
    cout << "}\n";
}

int main() {
    unordered_map<int, int> um;
    um.reserve(10);
    um[10] = 100;
    um[20] = 200;
    um[33] = 330;
    um[47] = 470;
    printSorted(um);

    cout << "at(33) = " << um.at(33) << "\n";
    cout << "find(99) missing? " << (um.find(99) == um.end() ? "Yes" : "No") << "\n";

    um[20] = 250;
    um.erase(33);
    printSorted(um);
    cout << "size=" << um.size() << ", buckets=" << um.bucket_count()
         << ", load=" << um.load_factor() << "\n";
    return 0;
}