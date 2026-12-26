#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>

// Sort keys before printing so output is deterministic across hash implementations
void printSorted(const std::unordered_set<int>& us, const char* label) {
    std::vector<int> tmp(us.begin(), us.end());
    std::sort(tmp.begin(), tmp.end());
    std::cout << label << " (size=" << tmp.size() << "): {";
    for (std::size_t i = 0; i < tmp.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << tmp[i];
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (unique keys, unordered)
    std::unordered_set<int> us = {30, 10, 20, 10, 40};
    us.reserve(16); // pre-allocate buckets to avoid rehashing
    printSorted(us, "Init (sorted display)");

    // CREATE
    auto r1 = us.insert(25);
    auto r2 = us.insert(20); // duplicate ignored
    us.emplace(5);
    std::cout << "insert(25) ok=" << (r1.second ? "true" : "false")
              << ", insert(20) ok=" << (r2.second ? "true" : "false") << "\n";
    printSorted(us, "After create");

    // READ & SEARCH
    auto it = us.find(25);
    if (it != us.end()) {
        std::cout << "find(25)=" << *it << ", count(25)=" << us.count(25)
                  << ", count(99)=" << us.count(99) << "\n";
    }
    std::cout << "has buckets: " << (us.bucket_count() > 0 ? "yes" : "no")
              << ", load_factor<=1: " << (us.load_factor() <= us.max_load_factor() ? "yes" : "no") << "\n";

    // UPDATE (erase old key + insert new key)
    us.erase(25);
    us.insert(27);
    printSorted(us, "After update (25->27)");

    // DELETE
    std::size_t removed = us.erase(10);
    std::cout << "erase(10) removed " << removed << "\n";
    for (auto cur = us.begin(); cur != us.end(); ) {
        if (*cur >= 30) {
            cur = us.erase(cur);
        } else {
            ++cur;
        }
    }
    printSorted(us, "After delete (>=30)");

    // Classic interview demo: Longest Consecutive Sequence in O(N)
    std::vector<int> nums = {100, 4, 200, 1, 3, 2};
    std::unordered_set<int> pool(nums.begin(), nums.end());
    int best = 0;
    for (int x : pool) {
        if (!pool.count(x - 1)) { // start of a sequence
            int len = 1;
            while (pool.count(x + len)) ++len;
            if (len > best) best = len;
        }
    }
    std::cout << "Longest consecutive sequence length: " << best << "\n";

    return 0;
}
