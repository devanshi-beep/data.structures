#include <iostream>
#include <list>
using namespace std;

int main() {
    list<int> lst = {10, 20, 30, 40, 50};

    lst.push_front(5);
    lst.push_back(60);
    cout << "After pushes: ";
    for (int x : lst) cout << x << " <-> ";
    cout << "NULL\n";

    lst.pop_front();
    lst.pop_back();
    lst.remove(30);

    cout << "Forward: ";
    for (int x : lst) cout << x << " <-> ";
    cout << "NULL\n";

    cout << "Backward: ";
    for (auto it = lst.rbegin(); it != lst.rend(); ++it) cout << *it << " <-> ";
    cout << "NULL\n";

    return 0;
}