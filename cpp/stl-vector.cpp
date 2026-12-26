#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare and initialize
    vector<int> v = {10, 20, 30};

    // 2. Create (insert elements)
    v.push_back(40);
    v.insert(v.begin() + 1, 15); // insert 15 at index 1

    // 3. Read and search
    cout << "Front: " << v.front() << ", Back: " << v.back() << "\n";
    cout << "At index 2: " << v.at(2) << ", Size: " << v.size() << "\n";
    auto it = find(v.begin(), v.end(), 30);
    if (it != v.end()) {
        cout << "Found 30 at index: " << (it - v.begin()) << "\n";
    }

    // 4. Update element at index 0
    v[0] = 5;

    // 5. Delete elements
    v.pop_back();                // remove 40
    v.erase(v.begin() + 1);      // remove 15

    // 6. Traverse with range-for
    cout << "Vector: ";
    for (int x : v) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
