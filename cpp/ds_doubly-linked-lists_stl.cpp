#include <algorithm>
#include <iostream>
#include <list>

int main() {
    std::list<int> lst;

    // Insert 10, 20, 30, 40, 50 at back in O(1) each
    int vals[] = {10, 20, 30, 40, 50};
    for (int v : vals) {
        lst.push_back(v);
    }

    auto display = [&](const char* label) {
        std::cout << label << " (fwd): ";
        for (auto it = lst.begin(); it != lst.end(); ++it) {
            if (it != lst.begin()) std::cout << " <-> ";
            std::cout << *it;
        }
        std::cout << " (size=" << lst.size() << ")\n";
    };

    display("After Insert");

    // Read index 2 & Search 40
    std::cout << "Read index 2: " << *std::next(lst.begin(), 2) << "\n";
    auto found = std::find(lst.begin(), lst.end(), 40);
    if (found != lst.end()) {
        std::cout << "Search 40: index " << std::distance(lst.begin(), found) << "\n";
    }

    // Update 30 -> 35
    std::replace(lst.begin(), lst.end(), 30, 35);
    display("After Update 30->35");

    // Delete 20 (erase is O(1) once iterator is found)
    auto del = std::find(lst.begin(), lst.end(), 20);
    if (del != lst.end()) {
        lst.erase(del);
    }
    display("Final");

    // Reverse traversal via reverse iterators
    std::cout << "Final (rev): ";
    for (auto rit = lst.rbegin(); rit != lst.rend(); ++rit) {
        if (rit != lst.rbegin()) std::cout << " <-> ";
        std::cout << *rit;
    }
    std::cout << "\n";

    return 0;
}
