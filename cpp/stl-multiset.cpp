#include <iostream>
#include <set>
#include <vector>

void printMS(const std::multiset<int>& ms, const char* label) {
    std::cout << label << " (size=" << ms.size() << "): {";
    bool first = true;
    for (int x : ms) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << x;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (keeps duplicates, sorted)
    std::multiset<int> ms = {30, 10, 20, 20, 40, 20};
    printMS(ms, "Init");

    // CREATE (returns iterator directly)
    auto inserted = ms.insert(20);
    ms.emplace(10);
    std::cout << "Inserted " << *inserted << ", count(20)=" << ms.count(20) << "\n";
    printMS(ms, "After create");

    // READ: min, max, equal_range
    std::cout << "min=" << *ms.begin() << ", max=" << *ms.rbegin() << "\n";
    auto range = ms.equal_range(20);
    std::cout << "All 20s: ";
    for (auto it = range.first; it != range.second; ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    // DELETE ONE occurrence (CRITICAL idiom)
    auto one = ms.find(20);
    if (one != ms.end()) {
        ms.erase(one);
    }
    std::cout << "After erasing ONE 20, count(20)=" << ms.count(20) << "\n";
    printMS(ms, "After single erase");

    // UPDATE one copy: 10 -> 15
    auto ten = ms.find(10);
    if (ten != ms.end()) {
        ms.erase(ten);
        ms.insert(15);
    }
    printMS(ms, "After update (one 10->15)");

    // DELETE ALL occurrences of a value
    std::size_t removed = ms.erase(20);
    std::cout << "erase(20) removed ALL " << removed << " copies\n";
    printMS(ms, "After erase(20)");

    // Classic interview demo: Sliding Window Maximum using multiset (k = 3)
    std::vector<int> arr = {1, 3, -1, -3, 5, 3, 6, 7};
    int k = 3;
    std::multiset<int> win;
    std::cout << "Sliding window max (k=3): ";
    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {
        win.insert(arr[i]);
        if (i >= k) {
            win.erase(win.find(arr[i - k])); // remove leaving element
        }
        if (i >= k - 1) {
            std::cout << *win.rbegin() << " ";
        }
    }
    std::cout << "\n";

    return 0;
}
