#include <iostream>
#include <map>
#include <set>
#include <string>
using namespace std;

int main() {
    // std::set and std::map are Red-Black Trees in GCC, Clang, and MSVC
    set<int> rbt = {10, 20, 30, 40, 50};
    cout << "set: ";
    for (int x : rbt) cout << x << " ";
    cout << "\n";

    // Update 30 -> 35 (erase + insert) and delete 20
    rbt.erase(30);
    rbt.insert(35);
    rbt.erase(20);
    cout << "After update & delete: ";
    for (int x : rbt) cout << x << " ";
    cout << "\n";

    // Key-value Red-Black Tree
    map<int, string> labels;
    labels[10] = "low";
    labels[35] = "mid";
    labels[50] = "high";
    labels[35] = "mid-updated";
    cout << "map[35] = " << labels[35] << "\n";
    return 0;
}
