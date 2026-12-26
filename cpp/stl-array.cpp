#include <iostream>
#include <array>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a fixed-size array of 5 ints
    array<int, 5> a = {30, 10, 50, 20, 40};

    // 2. Read basic properties
    cout << "Front: " << a.front() << ", Back: " << a.back() << "\n";
    cout << "At index 2: " << a.at(2) << ", Size: " << a.size() << "\n";

    // 3. Search for value 20
    auto it = find(a.begin(), a.end(), 20);
    if (it != a.end()) {
        cout << "Found 20 at index: " << (it - a.begin()) << "\n";
    }

    // 4. Update element at index 1
    a[1] = 25;

    // 5. "Delete" (size is fixed, so reset slot to 0)
    a[0] = 0;

    // 6. Sort and traverse with range-for
    sort(a.begin(), a.end());
    cout << "Sorted: ";
    for (int x : a) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
