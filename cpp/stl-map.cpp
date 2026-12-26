#include <iostream>
#include <map>
#include <string>

void printMap(const std::map<std::string, int>& m, const char* label) {
    std::cout << label << " (size=" << m.size() << "): {";
    bool first = true;
    for (const auto& kv : m) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << kv.first << ":" << kv.second;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (always sorted by key)
    std::map<std::string, int> scores = {
        {"charlie", 88},
        {"alice", 95}
    };
    printMap(scores, "Init");

    // CREATE
    scores["bob"] = 91;
    scores.insert(std::make_pair("diana", 84));
    scores.emplace("eve", 97);
    auto res = scores.insert(std::make_pair("alice", 50)); // ignored, key exists
    std::cout << "Duplicate insert alice ok=" << (res.second ? "true" : "false") << "\n";
    printMap(scores, "After create");

    // READ & SEARCH (safe: find / at, avoid [] for pure reads)
    auto it = scores.find("bob");
    if (it != scores.end()) {
        std::cout << "find(bob)=" << it->second << ", at(alice)=" << scores.at("alice") << "\n";
    }
    std::cout << "count(frank)=" << scores.count("frank") << "\n";

    // Ordered bounds
    auto lb = scores.lower_bound("c"); // first key >= "c"
    if (lb != scores.end()) {
        std::cout << "lower_bound('c') -> " << lb->first << ":" << lb->second << "\n";
    }
    std::cout << "First=" << scores.begin()->first << ", Last=" << scores.rbegin()->first << "\n";

    // UPDATE
    scores["bob"] = 93;
    scores.at("diana") = 89;
    if (it != scores.end()) it->second += 1; // 93 -> 94 via stable iterator
    printMap(scores, "After update");

    // DELETE
    scores.erase("diana");
    for (auto cur = scores.begin(); cur != scores.end(); ) {
        if (cur->second < 90) {
            cur = scores.erase(cur);
        } else {
            ++cur;
        }
    }
    printMap(scores, "After delete (<90)");

    // Classic interview demo: ordered interval / frequency map
    std::map<int, int> freq;
    int arr[] = {3, 1, 2, 1, 3, 3};
    for (int x : arr) freq[x]++;
    std::cout << "Sorted frequencies: ";
    for (const auto& kv : freq) {
        std::cout << kv.first << "->" << kv.second << " ";
    }
    std::cout << "\n";

    return 0;
}
