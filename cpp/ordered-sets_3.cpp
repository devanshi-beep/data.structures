#include <iostream>
#include <iterator>
#include <set>
using namespace std;

int main() {
    set<int> s = {10, 20, 30, 40, 50};
    int target = 30;

    set<int>::iterator lo = s.lower_bound(target);
    set<int>::iterator hi = s.upper_bound(target);

    cout << "lower_bound(30): " << *lo << '\n';
    cout << "upper_bound(30): " << *hi << '\n';
    cout << "predecessor(30): " << *prev(lo) << '\n';

    cout << "in [15, 45]:";
    for (auto it = s.lower_bound(15); it != s.upper_bound(45); ++it) {
        cout << ' ' << *it;
    }
    cout << '\n';
    return 0;
}
