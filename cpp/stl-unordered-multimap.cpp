#include <iostream>
#include <unordered_map>
#include <string>
#include <vector>
#include <algorithm>

void printSorted(const std::unordered_multimap<std::string, int>& umm, const char* label) {
    std::vector<std::pair<std::string, int>> items(umm.begin(), umm.end());
    std::sort(items.begin(), items.end());
    std::cout << label << " (size=" << items.size() << "): {";
    for (std::size_t i = 0; i < items.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << items[i].first << "->" << items[i].second;
    }
    std::cout << "}\n";
}

int main() {
    // Declaration and initialization (duplicate keys allowed, unordered)
    std::unordered_multimap<std::string, int> events = {
        {"login", 10},
        {"click", 12},
        {"login", 25}
    };
    printSorted(events, "Init (sorted display)");

    // CREATE (no [] or at(); insert returns iterator)
    events.emplace("click", 30);
    auto itLogout = events.insert(std::make_pair("logout", 40));
    events.insert(std::make_pair("login", 50));
    printSorted(events, "After create");

    // READ all values for 'login' using equal_range (sort for deterministic display)
    auto range = events.equal_range("login");
    std::vector<int> loginTimes;
    for (auto it = range.first; it != range.second; ++it) {
        loginTimes.push_back(it->second);
    }
    std::sort(loginTimes.begin(), loginTimes.end());
    std::cout << "count(login)=" << events.count("login") << ", times: ";
    for (int t : loginTimes) std::cout << t << " ";
    std::cout << "\n";

    // UPDATE value through iterator
    itLogout->second = 42;
    std::cout << "Updated logout -> " << itLogout->second << "\n";

    // DELETE ONE specific (key, value) pair: click->12
    auto cRange = events.equal_range("click");
    for (auto it = cRange.first; it != cRange.second; ++it) {
        if (it->second == 12) {
            events.erase(it);
            break;
        }
    }
    printSorted(events, "After deleting click->12");

    // DELETE ALL entries for 'login'
    std::size_t removed = events.erase("login");
    std::cout << "erase('login') removed " << removed << " entries\n";
    printSorted(events, "After erase('login')");

    return 0;
}
