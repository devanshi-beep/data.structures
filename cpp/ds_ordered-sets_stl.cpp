#include <iostream>
#include <iterator>
#include <set>

// Standard C++17 std::set provides O(log n) insert/find/erase/lower_bound,
// but lacks O(log n) order statistics (k-th element & rank take O(n) via std::distance/std::advance).
int main() {
    std::set<int> s;
    int vals[] = {30, 10, 50, 20, 40};
    for (int i = 0; i < 5; ++i) s.insert(vals[i]);

    // Update 30 -> 35 (erase + insert)
    s.erase(30);
    s.insert(35);

    // Delete 20
    s.erase(20);

    std::cout << "std::set contents: {";
    bool first = true;
    for (std::set<int>::const_iterator it = s.begin(); it != s.end(); ++it) {
        if (!first) std::cout << ", ";
        std::cout << *it;
        first = false;
    }
    std::cout << "}\n";

    // k-th smallest (k=1) takes O(k) = O(n) worst case on std::set
    std::set<int>::const_iterator itK = s.begin();
    std::advance(itK, 1);
    std::cout << "kthSmallest(1) via std::advance (O(n)): " << *itK << "\n";

    // countLessThan(50) takes O(n) via std::distance on bidirectional iterators
    std::cout << "countLessThan(50) via std::distance (O(n)): "
              << std::distance(s.begin(), s.lower_bound(50)) << "\n";
    return 0;
}
