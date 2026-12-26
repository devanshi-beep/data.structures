#include <iostream>
#include <map>
#include <string>
#include <utility>

void printAll(const std::multimap<int, std::string>& mm, const char* label) {
    std::cout << label << "{ ";
    for (auto it = mm.begin(); it != mm.end(); ++it) {
        std::cout << it->first << ":" << it->second << " ";
    }
    std::cout << "}(size=" << mm.size() << ")\n";
}

int main() {
    std::multimap<int, std::string> mm;

    // CREATE (duplicate key 20 allowed; returns iterator directly)
    mm.emplace(10, "ten");
    mm.emplace(20, "twenty-a");
    mm.emplace(20, "twenty-b");
    mm.emplace(30, "thirty");
    mm.emplace(40, "forty");
    mm.emplace(50, "fifty");
    printAll(mm, "After CREATE: ");

    // READ via count + equal_range
    std::cout << "count(20) = " << mm.count(20) << "\n";
    auto range = mm.equal_range(20);
    std::cout << "equal_range(20): ";
    for (auto it = range.first; it != range.second; ++it) {
        std::cout << it->second << " ";
    }
    std::cout << "\n";

    // UPDATE via iterator (no operator[]!)
    auto it30 = mm.find(30);
    if (it30 != mm.end()) it30->second = "thirty-five";
    printAll(mm, "After UPDATE (30): ");

    // DELETE single entry vs all entries for key 20
    auto first20 = mm.find(20);
    if (first20 != mm.end()) mm.erase(first20);
    printAll(mm, "After erase(iterator for 20): ");

    mm.emplace(20, "twenty-c");
    size_t bulk = mm.erase(20); // deletes ALL 20s!
    std::cout << "erase(20) removed " << bulk << " entries.\n";
    printAll(mm, "Final: ");
    return 0;
}