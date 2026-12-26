#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {10, 20, 30, 40, 50};
    cout << "front=" << v.front() << ", back=" << v.back()
         << ", size=" << v.size() << ", cap=" << v.capacity() << "\n";

    v.push_back(60);
    v.pop_back();

    replace(v.begin(), v.end(), 30, 35);
    cout << "After replace 30->35: ";
    for (int x : v) cout << x << " ";
    cout << "\n";

    v.erase(remove(v.begin(), v.end(), 20), v.end());
    cout << "After remove 20: ";
    for (int x : v) cout << x << " ";
    cout << "\n";

    return 0;
}