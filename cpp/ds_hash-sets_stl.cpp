#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>
using namespace std;

void printSorted(const unordered_set<int>& s) {
    vector<int> v(s.begin(), s.end());
    sort(v.begin(), v.end());
    cout << "{ ";
    for (int x : v) cout << x << " ";
    cout << "}\n";
}

int main() {
    unordered_set<int> s;
    s.insert(10);
    s.insert(20);
    s.insert(35);
    auto res = s.insert(20);
    cout << "insert(20) again? " << (res.second ? "Yes" : "No") << "\n";
    printSorted(s);

    cout << "contains(35): " << (s.count(35) ? "Yes" : "No") << "\n";
    cout << "contains(99): " << (s.find(99) != s.end() ? "Yes" : "No") << "\n";

    if (s.erase(35)) s.insert(37);
    s.erase(10);
    printSorted(s);
    cout << "size=" << s.size() << ", buckets=" << s.bucket_count() << "\n";
    return 0;
}