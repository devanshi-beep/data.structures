#include <iostream>
#include <unordered_set>
#include <vector>
#include <algorithm>

void printSorted(const std::unordered_set<int>& s, const char* label) {
    std::vector<int> v(s.begin(), s.end());
    std::sort(v.begin(), v.end());
    std::cout << label << "{ ";
    for (size_t i = 0; i < v.size(); ++i) {
        std::cout << v[i];
        if (i + 1 < v.size()) std::cout << ", ";
    }
    std::cout << " }\n";
}

int main() {
    std::unordered_set<int> s;

    // CREATE
    s.insert(10);
    s.insert(20);
    s.insert(30);
    s.insert(40);
    s.insert(50);
    auto dup = s.insert(30);
    std::cout << "insert(30) again inserted? " << (dup.second ? "YES" : "NO") << "\n";
    printSorted(s, "After CREATE: ");

    // READ
    std::cout << "count(30): " << s.count(30) << ", found(99): "
              << (s.find(99) != s.end() ? "YES" : "NO") << "\n";

    // UPDATE (erase + insert)
    if (s.erase(30) > 0) s.insert(35);
    printSorted(s, "After UPDATE (30->35): ");

    // DELETE
    s.erase(20);
    printSorted(s, "After DELETE (20): ");
    std::cout << "size=" << s.size() << ", buckets=" << s.bucket_count()
              << ", load=" << s.load_factor() << "\n";
    return 0;
}