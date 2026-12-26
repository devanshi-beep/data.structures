#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    // 1. Declare a sorted key-value map
    map<string, int> m;

    // 2. Create (insert key-value pairs)
    m["banana"] = 5;
    m["apple"] = 3;
    m.insert(make_pair("cherry", 2));

    // 3. Read and search
    cout << "apple: " << m["apple"] << ", count(date): " << m.count("date") << "\n";
    auto it = m.find("banana");
    if (it != m.end()) {
        cout << "Found banana -> " << it->second << "\n";
    }

    // 4. Update value for existing key
    m["apple"] = 10;

    // 5. Delete by key
    m.erase("cherry");

    // 6. Traverse (sorted by key)
    cout << "Map: ";
    for (auto p : m) {
        cout << p.first << ":" << p.second << " ";
    }
    cout << "\n";

    return 0;
}
