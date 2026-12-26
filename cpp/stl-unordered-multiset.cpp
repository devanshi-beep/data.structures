#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>

void printSorted(const std::unordered_multiset<int>& ums, const char* label) {
    std::vector<int> tmp(ums.begin(), ums.end());
    std::sort(tmp.begin(), tmp.end());
    std::cout << label << " (size=" << tmp.size() << "): {";
    for (std::size_t i = 0; i < tmp.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << tmp[i];
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (allows duplicates, unordered)
    std::unordered_multiset<int> ums = {20, 10, 20, 30, 20, 10};
    printSorted(ums, "Init (sorted display)");

    // CREATE (always succeeds, returns iterator)
    ums.insert(20);
    ums.emplace(40);
    printSorted(ums, "After create");

    // READ & SEARCH
    std::cout << "count(20)=" << ums.count(20) << ", count(99)=" << ums.count(99) << "\n";
    auto range = ums.equal_range(20);
    std::cout << "equal_range(20): ";
    for (auto it = range.first; it != range.second; ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    // DELETE ONE copy (find + erase iterator)
    auto one = ums.find(20);
    if (one != ums.end()) {
        ums.erase(one);
    }
    std::cout << "After single erase, count(20)=" << ums.count(20) << "\n";

    // UPDATE one copy: 10 -> 15
    auto ten = ums.find(10);
    if (ten != ums.end()) {
        ums.erase(ten);
        ums.insert(15);
    }
    printSorted(ums, "After update (one 10->15)");

    // DELETE ALL copies of 20
    std::size_t removed = ums.erase(20);
    std::cout << "erase(20) removed ALL " << removed << " copies\n";
    printSorted(ums, "After erase(20)");

    return 0;
}
