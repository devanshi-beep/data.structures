#include <iostream>
#include <set>
using namespace std;

int main() {
    // 1. Declare a sorted set of unique values
    set<int> s = {30, 10, 20, 20}; // duplicate 20 is ignored

    // 2. Create (insert values)
    s.insert(40);
    s.insert(10); // already exists, ignored

    // 3. Read and search
    cout << "Size: " << s.size() << ", count(20): " << s.count(20) << "\n";
    if (s.find(30) != s.end()) {
        cout << "Found 30 in set\n";
    }

    // 4. Update (erase old key, insert new key)
    s.erase(20);
    s.insert(25);

    // 5. Delete a value
    s.erase(10);

    // 6. Traverse (always sorted ascending)
    cout << "Set: ";
    for (int x : s) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
