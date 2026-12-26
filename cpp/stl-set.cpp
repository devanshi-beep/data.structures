#include <iostream>
#include <set>
#include <functional>

void printSet(const std::set<int>& s, const char* label) {
    std::cout << label << " (size=" << s.size() << "): {";
    bool first = true;
    for (int x : s) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << x;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (auto-sorted, auto-deduplicated)
    std::set<int> s = {40, 10, 30, 20, 30};
    printSet(s, "Init");

    // CREATE (returns pair<iterator, bool>)
    std::pair<std::set<int>::iterator, bool> r1 = s.insert(25);
    std::pair<std::set<int>::iterator, bool> r2 = s.insert(20);
    std::cout << "insert(25) ok=" << (r1.second ? "true" : "false")
              << ", insert(20) ok=" << (r2.second ? "true" : "false") << "\n";
    s.emplace(5);
    printSet(s, "After create");

    // READ & SEARCH
    auto it = s.find(25);
    if (it != s.end()) {
        std::cout << "find(25)=" << *it << ", count(25)=" << s.count(25) << "\n";
    }
    std::cout << "min=" << *s.begin() << ", max=" << *s.rbegin() << "\n";

    // Ordered queries: member lower_bound & upper_bound (O(log N))
    auto lb = s.lower_bound(25); // first >= 25
    auto ub = s.upper_bound(25); // first > 25
    std::cout << "lower_bound(25)=" << *lb << ", upper_bound(25)=" << *ub << "\n";

    // UPDATE (erase old + insert new, since keys are const)
    s.erase(25);
    s.insert(27);
    printSet(s, "After update (25->27)");

    // DELETE: by key, by iterator, safe erase while iterating
    std::size_t removed = s.erase(10);
    std::cout << "erase(10) removed " << removed << "\n";
    for (auto cur = s.begin(); cur != s.end(); ) {
        if (*cur >= 30) {
            cur = s.erase(cur);
        } else {
            ++cur;
        }
    }
    printSet(s, "After erase >= 30");

    // Descending set comparator
    std::set<int, std::greater<int>> desc = {1, 5, 3, 2};
    std::cout << "Descending set: ";
    for (int x : desc) std::cout << x << " ";
    std::cout << "\n";

    return 0;
}
