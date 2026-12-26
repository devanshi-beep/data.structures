#include <iostream>
#include <set>
using namespace std;

void printMs(const multiset<int>& ms) {
    cout << "{ ";
    for (int x : ms) cout << x << " ";
    cout << "}\n";
}

int main() {
    multiset<int> ms;
    ms.insert(30);
    ms.insert(10);
    ms.insert(20);
    ms.insert(20);
    ms.insert(20);
    printMs(ms);

    cout << "count(20)=" << ms.count(20) << ", min=" << *ms.begin()
         << ", max=" << *ms.rbegin() << "\n";

    auto it = ms.find(30);
    if (it != ms.end()) { ms.erase(it); ms.insert(35); }
    auto one = ms.find(20);
    if (one != ms.end()) ms.erase(one);
    printMs(ms);

    cout << "erase(20) removed: " << ms.erase(20) << "\n";
    printMs(ms);
    return 0;
}