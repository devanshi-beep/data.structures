#include <iostream>
#include <set>
#include <utility>

void printMs(const std::multiset<int>& ms, const char* label) {
    std::cout << label << "{ ";
    for (auto it = ms.begin(); it != ms.end(); ++it) {
        std::cout << *it << " ";
    }
    std::cout << "}(size=" << ms.size() << ")\n";
}

int main() {
    std::multiset<int> ms;

    // CREATE
    ms.insert(30);
    ms.insert(10);
    ms.insert(20);
    ms.insert(20);
    ms.insert(40);
    ms.insert(50);
    printMs(ms, "After CREATE: ");

    // READ
    std::cout << "count(20) = " << ms.count(20)
              << ", min = " << *ms.begin()
              << ", max = " << *ms.rbegin() << "\n";
    auto lb = ms.lower_bound(25);
    std::cout << "lower_bound(25) = " << (lb != ms.end() ? *lb : -1) << "\n";

    // UPDATE ONE (30 -> 35): erase single iterator + insert (GCC 6.3 compatible)
    // Note: On GCC 7+, ms.extract(30) can update the node handle in place without reallocating.
    auto it30 = ms.find(30);
    if (it30 != ms.end()) {
        ms.erase(it30);
        ms.insert(35);
    }
    printMs(ms, "After UPDATE (30->35): ");

    // DELETE ONE copy using iterator (CRITICAL!)
    auto it = ms.find(20);
    if (it != ms.end()) ms.erase(it);
    printMs(ms, "After erase(find(20)): ");

    // DELETE ALL copies using value
    ms.insert(20);
    ms.insert(20);
    size_t gone = ms.erase(20);
    std::cout << "ms.erase(20) deleted ALL " << gone << " copies!\n";
    printMs(ms, "Final: ");
    return 0;
}