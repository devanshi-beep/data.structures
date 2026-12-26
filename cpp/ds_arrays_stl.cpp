#include <iostream>
#include <array>
#include <algorithm>
using namespace std;

int main() {
    array<int, 5> arr = {10, 20, 30, 40, 50};

    cout << "Initial: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    cout << "Read arr.at(2): " << arr.at(2) << "\n";
    arr[1] = 90;

    auto it = find(arr.begin(), arr.end(), 40);
    if (it != arr.end()) {
        cout << "Found 40 at index " << (it - arr.begin()) << "\n";
    }

    sort(arr.begin(), arr.end());
    cout << "Sorted: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    reverse(arr.begin(), arr.end());
    cout << "Reversed: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    return 0;
}