#include <iostream>
#include <set>
#include <vector>
using namespace std;

int main() {
    vector<int> vals = {30, 10, 20, 40, 20, 10, 20, 50};
    multiset<int> ms(vals.begin(), vals.end());

    cout << "Sorted elements:";
    for (int x : ms) cout << " " << x;
    cout << "\n";
    cout << "size=" << ms.size()
         << ", count(20)=" << ms.count(20)
         << ", min=" << *ms.begin()
         << ", max=" << *ms.rbegin() << "\n";
    cout << "lower_bound(25)=" << *ms.lower_bound(25)
         << ", upper_bound(20)=" << *ms.upper_bound(20) << "\n";
    return 0;
}