#include <iostream>
#include <unordered_map>
#include <string>
#include <vector>
#include <algorithm>

void printSorted(const std::unordered_map<std::string, int>& um, const char* label) {
    std::vector<std::pair<std::string, int>> items(um.begin(), um.end());
    std::sort(items.begin(), items.end());
    std::cout << label << " (size=" << items.size() << "): {";
    for (std::size_t i = 0; i < items.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << items[i].first << ":" << items[i].second;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization
    std::unordered_map<std::string, int> counts = {
        {"banana", 2},
        {"apple", 5}
    };
    counts.reserve(16); // avoid rehashing during bulk inserts
    printSorted(counts, "Init (sorted display)");

    // CREATE
    counts["cherry"] = 4;
    counts.emplace("date", 1);
    auto res = counts.insert(std::make_pair("apple", 99)); // ignored, key exists
    std::cout << "Duplicate insert apple ok=" << (res.second ? "true" : "false") << "\n";
    printSorted(counts, "After create");

    // READ & SEARCH (safe: find / at / count)
    auto it = counts.find("banana");
    if (it != counts.end()) {
        std::cout << "find(banana)=" << it->second << ", at(apple)=" << counts.at("apple") << "\n";
    }
    std::cout << "count(mango)=" << counts.count("mango") << "\n";

    // UPDATE
    counts["banana"] += 3; // 2 -> 5
    counts.at("date") = 7;
    printSorted(counts, "After update");

    // DELETE
    counts.erase("date");
    for (auto cur = counts.begin(); cur != counts.end(); ) {
        if (cur->second < 5) {
            cur = counts.erase(cur);
        } else {
            ++cur;
        }
    }
    printSorted(counts, "After delete (<5)");

    // Classic interview demo: Two Sum in O(N)
    std::vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    std::unordered_map<int, int> seen; // value -> index
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        auto f = seen.find(need);
        if (f != seen.end()) {
            std::cout << "Two Sum indices: [" << f->second << ", " << i << "]\n";
            break;
        }
        seen[nums[i]] = i;
    }

    // Frequency counter & subarray sum equals k
    std::vector<int> arr = {1, 2, 3, -2, 2, 1};
    int k = 3, prefix = 0, ways = 0;
    std::unordered_map<int, int> prefCount;
    prefCount[0] = 1;
    for (int x : arr) {
        prefix += x;
        auto p = prefCount.find(prefix - k);
        if (p != prefCount.end()) ways += p->second;
        prefCount[prefix]++;
    }
    std::cout << "Subarrays summing to " << k << ": " << ways << "\n";

    return 0;
}
