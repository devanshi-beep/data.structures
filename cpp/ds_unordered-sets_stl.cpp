#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>
#include <utility>

void printSorted(const std::unordered_set<int>& us, const char* prefix) {
    std::vector<int> v(us.begin(), us.end());
    std::sort(v.begin(), v.end());
    std::cout << prefix << "{ ";
    for (size_t i = 0; i < v.size(); ++i) {
        std::cout << v[i] << (i + 1 < v.size() ? ", " : " ");
    }
    std::cout << "}\n";
}

int main() {
    std::unordered_set<int> us;
    us.reserve(10);

    // CREATE
    us.insert(10);
    us.insert(20);
    us.insert(30);
    us.insert(40);
    us.insert(50);
    auto r = us.insert(30);
    std::cout << "Re-insert 30 succeeded? " << (r.second ? "YES" : "NO") << "\n";
    printSorted(us, "After CREATE: ");

    // READ
    std::cout << "find(30): " << (us.find(30) != us.end() ? "FOUND" : "MISSING")
              << ", count(99): " << us.count(99) << "\n";

    // UPDATE (erase + insert; works in all C++11/14/17 compilers including GCC 6.3)
    // Note: On GCC 7+, us.extract(30) can also mutate and reinsert without reallocating.
    if (us.erase(30) > 0) {
        us.insert(35);
    }
    printSorted(us, "After UPDATE (30->35): ");

    // DELETE
    us.erase(20);
    printSorted(us, "After DELETE (20): ");
    std::cout << "size=" << us.size() << ", buckets=" << us.bucket_count()
              << ", load=" << us.load_factor() << "\n";

    // Quick deduplication
    std::vector<int> raw = {5, 3, 5, 1, 3, 9};
    std::unordered_set<int> uniqueVals(raw.begin(), raw.end());
    printSorted(uniqueVals, "Deduplicated: ");
    return 0;
}