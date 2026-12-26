#include <iostream>
#include <set>

static void printSet(const char* label, const std::set<int>& s) {
    std::cout << label << ": [";
    std::size_t i = 0;
    for (std::set<int>::const_iterator it = s.begin(); it != s.end(); ++it, ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << *it;
    }
    std::cout << "]\n";
}

int main() {
    // std::set is a self-balancing BST (Red-Black Tree in libstdc++)
    std::set<int> bst = {30, 20, 40, 10, 50};
    printSet("Initial std::set", bst);

    // Search & ordered queries
    std::cout << "Contains 30? " << (bst.find(30) != bst.end() ? "Yes" : "No") << "\n";
    std::cout << "Min = " << *bst.begin() << ", Max = " << *bst.rbegin() << "\n";
    std::set<int>::iterator lb = bst.lower_bound(25);
    if (lb != bst.end()) std::cout << "lower_bound(25) = " << *lb << "\n";

    // Update 30 -> 35 (erase old key + insert new key)
    if (bst.erase(30) > 0) bst.insert(35);
    printSet("After update 30 -> 35", bst);

    // Delete 20
    bst.erase(20);
    printSet("After delete 20", bst);
    return 0;
}
