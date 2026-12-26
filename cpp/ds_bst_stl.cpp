#include <iostream>
#include <set>
using namespace std;

void printSet(string label, set<int>& s) {
    cout << label << ": ";
    for (int x : s) cout << x << " ";
    cout << "\n";
}

int main() {
    set<int> bst = {30, 20, 40, 10, 50};
    printSet("Initial set", bst);

    cout << "Search 30: " << (bst.find(30) != bst.end() ? "Found" : "Not found") << "\n";
    cout << "Min = " << *bst.begin() << ", Max = " << *bst.rbegin() << "\n";
    cout << "lower_bound(25) = " << *bst.lower_bound(25) << "\n";

    // Update 30 -> 35 (erase + insert)
    if (bst.erase(30)) bst.insert(35);
    printSet("After update 30 -> 35", bst);

    // Delete 20
    bst.erase(20);
    printSet("After delete 20", bst);
    return 0;
}
