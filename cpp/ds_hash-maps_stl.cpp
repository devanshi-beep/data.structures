#include <iostream>
#include <unordered_map>
#include <string>
#include <vector>
#include <algorithm>
#include <utility>

void printMap(const std::unordered_map<int, int>& mp) {
    std::vector<std::pair<int, int>> v(mp.begin(), mp.end());
    std::sort(v.begin(), v.end());
    std::cout << "{ ";
    for (size_t i = 0; i < v.size(); ++i) {
        std::cout << v[i].first << " -> " << v[i].second;
        if (i + 1 < v.size()) std::cout << ", ";
    }
    std::cout << " }\n";
}

int main() {
    std::unordered_map<int, int> mp;

    // CREATE
    mp.try_emplace(10, 1);
    mp.try_emplace(20, 2);
    mp.try_emplace(30, 3);
    mp.try_emplace(40, 4);
    mp[50] = 5;
    std::cout << "After CREATE: ";
    printMap(mp);

    // READ
    auto it = mp.find(30);
    std::cout << "find(30): " << (it != mp.end() ? it->second : -1) << "\n";
    std::cout << "count(99): " << mp.count(99) << "\n";

    // UPDATE
    mp.insert_or_assign(30, 35);
    std::cout << "After UPDATE (30 -> 35): ";
    printMap(mp);

    // DELETE
    mp.erase(20);
    std::cout << "After DELETE (20): ";
    printMap(mp);

    // String frequency example
    std::unordered_map<std::string, int> freq;
    std::vector<std::string> words = {"dsa", "cpp", "dsa", "hash", "cpp", "dsa"};
    for (size_t i = 0; i < words.size(); ++i) ++freq[words[i]];
    std::cout << "freq[\"dsa\"] = " << freq["dsa"] << ", freq[\"cpp\"] = " << freq["cpp"] << "\n";
    return 0;
}