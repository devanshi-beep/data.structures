#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    // 1. Declare a sorted multimap (duplicate keys allowed)
    multimap<string, int> mm;

    // 2. Create (insert duplicate keys)
    mm.insert(make_pair("a", 1));
    mm.insert(make_pair("b", 2));
    mm.insert(make_pair("a", 3));

    // 3. Read and search all values for key "a"
    cout << "count(a): " << mm.count("a") << "\n";
    auto range = mm.equal_range("a");
    cout << "Values for a: ";
    for (auto it = range.first; it != range.second; ++it)
        cout << it->second << " ";
    cout << "\n";

    // 4. Update value via iterator (no [] operator)
    auto it = mm.find("b");
    if (it != mm.end()) it->second = 20;

    // 5. Delete ONE entry for "a" (erase("a") removes all)
    auto firstA = mm.find("a");
    if (firstA != mm.end()) mm.erase(firstA);

    // 6. Traverse (sorted by key)
    cout << "Multimap: ";
    for (auto p : mm) cout << p.first << ":" << p.second << " ";
    cout << "\n";
    return 0;
}
