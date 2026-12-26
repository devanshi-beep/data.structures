#include <iostream>
#include <iterator>
#include <set>
using namespace std;

int main() {
    set<int> s;
    int vals[] = {30, 10, 50, 20, 40};
    for (int i = 0; i < 5; i++) s.insert(vals[i]);

    // Update 30 -> 35, delete 20
    s.erase(30);
    s.insert(35);
    s.erase(20);

    cout << "std::set: ";
    for (set<int>::iterator it = s.begin(); it != s.end(); it++) {
        cout << *it << " ";
    }
    cout << endl;

    // k-th smallest (k=1) takes O(n) on std::set
    set<int>::iterator it = s.begin();
    advance(it, 1);
    cout << "kthSmallest(1): " << *it << endl;

    // countLess(50) takes O(n) via distance on std::set
    cout << "countLess(50): " << distance(s.begin(), s.lower_bound(50)) << endl;
    return 0;
}