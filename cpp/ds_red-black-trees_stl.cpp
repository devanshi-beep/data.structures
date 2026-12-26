#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    // In GCC libstdc++, Clang libc++, and MSVC STL, std::set and std::map
    // are implemented directly as Red-Black Trees!
    std::set<int> rbtSet = {10, 20, 30, 40, 50};
    std::cout << "std::set: ";
    for (std::set<int>::const_iterator it = rbtSet.begin(); it != rbtSet.end(); ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    // Update 30 -> 35 (erase + insert)
    rbtSet.erase(30);
    rbtSet.insert(35);
    rbtSet.erase(20);
    std::cout << "After update(30->35) & delete(20): ";
    for (std::set<int>::const_iterator it = rbtSet.begin(); it != rbtSet.end(); ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    // Key-value Red-Black Tree via std::map
    std::map<int, std::string> labels;
    labels[10] = "root-low";
    labels[35] = "mid";
    labels[50] = "high";
    labels[35] = "mid-updated"; // value update is O(log n) without rebalancing
    std::cout << "std::map[35] = " << labels[35] << "\n";
    return 0;
}
