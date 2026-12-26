#include <iostream>
#include <set>

void printSet(const char* label, const std::set<int>& s) {
    std::cout << label << ": ";
    if (s.empty()) {
        std::cout << "[empty]\n";
        return;
    }
    bool first = true;
    for (int x : s) {
        if (!first) std::cout << " ";
        first = false;
        std::cout << x;
    }
    std::cout << " (size=" << s.size() << ")\n";
}

int main() {
    // std::set is guaranteed by C++17 to be a self-balancing BST (Red-Black Tree)
    std::set<int> s;
    printSet("1. Empty", s);

    // Create / Insert sorted sequence (remains O(log n) height)
    for (int v : {10, 20, 30, 40, 50}) {
        s.insert(v);
    }
    printSet("2. After insert 10..50", s);

    // Read / Search
    auto it = s.find(30);
    std::cout << "3. Search 30: " << (it != s.end() ? "Found" : "Not Found") << "\n";
    std::cout << "   Lower bound of 25: " << *s.lower_bound(25) << "\n";

    // Update 30 -> 35 (keys are immutable in std::set: erase then insert)
    if (it != s.end()) {
        s.erase(it);
        s.insert(35);
    }
    printSet("4. After update 30->35", s);

    // Delete 20
    size_t erased = s.erase(20);
    std::cout << "5. Erased count for 20: " << erased << "\n";
    printSet("6. Final state", s);
    return 0;
}
