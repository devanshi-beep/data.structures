#include <iostream>
#include <unordered_map>
#include <vector>
#include <algorithm>
#include <utility>
#include <stdexcept>

struct PairHash {
    size_t operator()(const std::pair<int, int>& p) const {
        size_t h1 = std::hash<int>()(p.first);
        size_t h2 = std::hash<int>()(p.second);
        return h1 ^ (h2 + 0x9e3779b9 + (h1 << 6) + (h1 >> 2));
    }
};

void printSorted(const std::unordered_map<int, int>& um) {
    std::vector<std::pair<int, int>> v(um.begin(), um.end());
    std::sort(v.begin(), v.end());
    std::cout << "{ ";
    for (size_t i = 0; i < v.size(); ++i) {
        std::cout << v[i].first << ":" << v[i].second;
        if (i + 1 < v.size()) std::cout << ", ";
    }
    std::cout << " }\n";
}

int main() {
    std::unordered_map<int, int> um;
    um.reserve(10);

    // CREATE
    um.insert(std::make_pair(10, 100));
    um.emplace(20, 200);
    um.try_emplace(30, 300);
    um[40] = 400;
    um.insert_or_assign(50, 500);
    std::cout << "After CREATE: ";
    printSorted(um);

    // READ
    std::cout << "at(30) = " << um.at(30) << "\n";
    auto it = um.find(99);
    std::cout << "find(99) missing? " << (it == um.end() ? "YES" : "NO") << "\n";

    // UPDATE
    um.insert_or_assign(30, 35);
    std::cout << "After UPDATE (30->35): ";
    printSorted(um);

    // DELETE
    um.erase(20);
    std::cout << "After DELETE (20): ";
    printSorted(um);
    std::cout << "buckets=" << um.bucket_count() << ", load=" << um.load_factor() << "\n";

    // Custom key example: pair<int, int>
    std::unordered_map<std::pair<int, int>, int, PairHash> grid;
    grid[std::make_pair(2, 3)] = 42;
    std::cout << "grid[(2,3)] = " << grid.at(std::make_pair(2, 3)) << "\n";
    return 0;
}