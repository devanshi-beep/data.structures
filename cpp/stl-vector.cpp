#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>

void printVec(const std::vector<int>& v, const char* label) {
    std::cout << label << " (size=" << v.size() << "): [";
    for (std::size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << v[i];
    }
    std::cout << "]\n";
}

int main() {
    // Declaration and initialization
    std::vector<int> v = {10, 20, 30};
    std::vector<int> filled(4, 7);
    printVec(filled, "Filled");

    // Reserve avoids repeated reallocations
    v.reserve(10);

    // CREATE
    v.push_back(40);
    v.emplace_back(50);
    v.insert(v.begin() + 2, 25); // insert 25 at index 2
    printVec(v, "After create");

    // READ
    std::cout << "front=" << v.front() << ", back=" << v.back()
              << ", at(2)=" << v.at(2) << ", empty=" << (v.empty() ? "true" : "false")
              << ", cap>=10: " << (v.capacity() >= 10 ? "yes" : "no") << "\n";

    // SEARCH (linear)
    auto it = std::find(v.begin(), v.end(), 30);
    if (it != v.end()) {
        std::cout << "Found 30 at index " << (it - v.begin()) << "\n";
    }

    // UPDATE
    v[0] = 15;
    v.at(1) = 22;
    printVec(v, "After update");

    // DELETE: pop_back, erase, erase-remove idiom
    v.pop_back(); // removes 50
    v.erase(v.begin() + 2); // removes 25
    v.push_back(22);
    v.erase(std::remove(v.begin(), v.end(), 22), v.end()); // removes all 22s
    printVec(v, "After delete");

    // Sort, binary search, accumulate
    std::vector<int> nums = {40, 10, 30, 20, 30};
    std::sort(nums.begin(), nums.end());
    auto lb = std::lower_bound(nums.begin(), nums.end(), 30);
    std::cout << "lower_bound(30) index=" << (lb - nums.begin())
              << ", sum=" << std::accumulate(nums.begin(), nums.end(), 0) << "\n";

    // Remove duplicates from sorted vector
    nums.erase(std::unique(nums.begin(), nums.end()), nums.end());
    printVec(nums, "Unique sorted");

    // TRAVERSAL: reverse iterator
    std::cout << "Reverse: ";
    for (auto rit = nums.rbegin(); rit != nums.rend(); ++rit) {
        std::cout << *rit << " ";
    }
    std::cout << "\n";

    // Resize and clear
    nums.resize(6, 99);
    printVec(nums, "Resized to 6");
    nums.clear();
    std::cout << "After clear, size=" << nums.size() << "\n";

    // 2D vector initialization
    std::vector<std::vector<int>> grid(2, std::vector<int>(3, 1));
    std::cout << "2D grid dims: " << grid.size() << "x" << grid[0].size()
              << ", grid[1][2]=" << grid[1][2] << "\n";

    return 0;
}
