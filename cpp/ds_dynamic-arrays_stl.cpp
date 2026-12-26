#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> arr;
    for (int val = 10; val <= 50; val += 10) {
        arr.push_back(val);
    }
    cout << "Initial: ";
    for (int x : arr) cout << x << " ";
    cout << "(size=" << arr.size() << ", cap=" << arr.capacity() << ")\n";

    arr.insert(arr.begin() + 2, 25);
    auto it = find(arr.begin(), arr.end(), 40);
    if (it != arr.end()) {
        cout << "Found 40 at index " << (it - arr.begin()) << "\n";
    }

    arr[0] = 15;
    arr.erase(arr.begin() + 3);
    cout << "After edits: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    arr.pop_back();
    cout << "After pop_back: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    return 0;
}