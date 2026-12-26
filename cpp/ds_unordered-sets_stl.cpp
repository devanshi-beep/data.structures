#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>
using namespace std;

void printSorted(const unordered_set<int>& us, const char* label) {
    vector<int> v(us.begin(), us.end());
    sort(v.begin(), v.end());
    cout << label << "{ ";
    for (int x : v) cout << x << " ";
    cout << "}\n";
}

int main() {
    unordered_set<int> us;
    us.reserve(10);
    us.insert(10);
    us.insert(20);
    us.insert(32);
    us.insert(45);
    printSorted(us, "Set: ");

    cout << "find(32): " << (us.find(32) != us.end() ? "Found" : "Missing") << "\n";
    if (us.erase(32)) us.insert(37);
    us.erase(10);
    printSorted(us, "Updated: ");
    cout << "size=" << us.size() << ", buckets=" << us.bucket_count()
         << ", load=" << us.load_factor() << "\n";

    vector<int> raw = {5, 3, 5, 1, 3, 9};
    unordered_set<int> uniq(raw.begin(), raw.end());
    printSorted(uniq, "Unique: ");
    return 0;
}