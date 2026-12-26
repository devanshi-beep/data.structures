#include <algorithm>
#include <forward_list>
#include <iostream>

int main() {
    std::forward_list<int> fl;

    // Insert 10, 20, 30, 40, 50 at tail using insert_after
    auto tail = fl.before_begin();
    int vals[] = {10, 20, 30, 40, 50};
    for (int v : vals) {
        tail = fl.insert_after(tail, v);
    }

    auto display = [&](const char* label) {
        std::cout << label << ": ";
        for (int x : fl) {
            std::cout << x << " -> ";
        }
        std::cout << "null\n";
    };

    display("After Insert");

    // Read index 2 via std::next
    auto it2 = std::next(fl.begin(), 2);
    std::cout << "Read index 2: " << *it2 << "\n";

    // Search 40
    auto found = std::find(fl.begin(), fl.end(), 40);
    if (found != fl.end()) {
        std::cout << "Search 40: found at index "
                  << std::distance(fl.begin(), found) << "\n";
    }

    // Update 30 -> 35
    std::replace(fl.begin(), fl.end(), 30, 35);
    display("After Update 30->35");

    // Delete 20 using prev iterator + erase_after
    auto prev = fl.before_begin();
    for (auto curr = fl.begin(); curr != fl.end(); ++curr) {
        if (*curr == 20) {
            fl.erase_after(prev);
            break;
        }
        prev = curr;
    }
    display("Final");

    return 0;
}
