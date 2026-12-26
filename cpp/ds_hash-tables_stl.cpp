#include <iostream>
#include <unordered_map>
#include <vector>
#include <algorithm>
#include <utility>

void printSorted(const std::unordered_map<int, int>& table) {
    std::vector<std::pair<int, int>> items(table.begin(), table.end());
    std::sort(items.begin(), items.end());
    std::cout << "{ ";
    for (size_t i = 0; i < items.size(); ++i) {
        std::cout << items[i].first << ":" << items[i].second;
        if (i + 1 < items.size()) std::cout << ", ";
    }
    std::cout << " }\n";
}

int main() {
    std::unordered_map<int, int> ht;
    ht.max_load_factor(0.75f);
    ht.reserve(5);

    // CREATE
    ht.insert(std::make_pair(10, 100));
    ht.insert(std::make_pair(20, 200));
    ht.insert(std::make_pair(30, 300));
    ht.insert(std::make_pair(40, 400));
    ht.emplace(50, 500);

    std::cout << "After CREATE: ";
    printSorted(ht);
    std::cout << "size=" << ht.size() << ", buckets=" << ht.bucket_count()
              << ", load=" << ht.load_factor() << "\n";

    // READ (find avoids accidental default-insertion unlike operator[])
    auto it = ht.find(30);
    if (it != ht.end()) {
        std::cout << "read(30) = " << it->second << "\n";
    }
    std::cout << "count(99) = " << ht.count(99) << "\n";

    // UPDATE (C++17 insert_or_assign updates if present, inserts if absent)
    ht.insert_or_assign(30, 35);
    std::cout << "After UPDATE (30->35): ";
    printSorted(ht);

    // DELETE
    size_t erased = ht.erase(20);
    std::cout << "erase(20) removed: " << erased << "\n";
    std::cout << "Final: ";
    printSorted(ht);
    std::cout << "Note: direct iteration order of unordered_map is implementation-defined.\n";
    return 0;
}