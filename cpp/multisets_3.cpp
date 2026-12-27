#include <iostream>
#include <set>
#include <string>
using namespace std;

void printSet(const string& label, const multiset<int>& ms) {
    cout << label << " (size=" << ms.size() << "):";
    for (int x : ms) cout << " " << x;
    cout << "\n";
}

int main() {
    multiset<int> ms = {10, 20, 20, 20, 30, 30, 40};
    printSet("Initial", ms);

    auto it = ms.find(20);
    if (it != ms.end()) {
        ms.erase(it);
    }
    printSet("After erase(find(20))", ms);

    size_t removed = ms.erase(20);
    cout << "erase(20) removed " << removed << " copies\n";
    printSet("After erase(20)", ms);
    return 0;
}