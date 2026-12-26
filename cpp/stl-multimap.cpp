#include <iostream>
#include <map>
#include <string>

void printMM(const std::multimap<std::string, int>& mm, const char* label) {
    std::cout << label << " (size=" << mm.size() << "): {";
    bool first = true;
    for (const auto& kv : mm) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << kv.first << "->" << kv.second;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (duplicate keys allowed, sorted by key)
    std::multimap<std::string, int> grades = {
        {"alice", 90},
        {"bob", 82},
        {"alice", 95}
    };
    printMM(grades, "Init");

    // CREATE (no [] or at() exists; insert returns iterator)
    grades.emplace("bob", 88);
    auto itChar = grades.insert(std::make_pair("charlie", 79));
    grades.insert(std::make_pair("alice", 85));
    printMM(grades, "After create");

    // READ all values for a single key using equal_range
    std::cout << "count(alice)=" << grades.count("alice") << ", scores: ";
    auto range = grades.equal_range("alice");
    for (auto it = range.first; it != range.second; ++it) {
        std::cout << it->second << " ";
    }
    std::cout << "\n";

    // UPDATE value via iterator
    itChar->second = 84;
    std::cout << "Updated charlie -> " << itChar->second << "\n";

    // DELETE ONE specific (key, value) pair: bob->82
    auto bRange = grades.equal_range("bob");
    for (auto it = bRange.first; it != bRange.second; ++it) {
        if (it->second == 82) {
            grades.erase(it);
            break;
        }
    }
    printMM(grades, "After deleting bob->82");

    // DELETE ALL entries for a key
    std::size_t removed = grades.erase("alice");
    std::cout << "erase('alice') removed " << removed << " entries\n";
    printMM(grades, "After erase('alice')");

    // Reverse traversal
    std::cout << "Reverse: ";
    for (auto rit = grades.rbegin(); rit != grades.rend(); ++rit) {
        std::cout << rit->first << ":" << rit->second << " ";
    }
    std::cout << "\n";

    return 0;
}
