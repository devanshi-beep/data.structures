#include <iostream>
#include <forward_list>
#include <algorithm>
#include <iterator>

void printFL(const std::forward_list<int>& fl, const char* label) {
    std::cout << label << ": [";
    bool first = true;
    for (int x : fl) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << x;
    }
    std::cout << "]\n";
}

int main() {
    // Declaration and initialization
    std::forward_list<int> fl = {20, 30, 40};

    // CREATE: push_front and insert_after
    fl.push_front(10);
    fl.emplace_front(5);
    auto prev = fl.before_begin();
    std::advance(prev, 2); // points to 10
    fl.insert_after(prev, 15); // inserts 15 right after 10
    printFL(fl, "After create");

    // READ & SEARCH (no size() or back())
    std::cout << "front=" << fl.front()
              << ", empty=" << (fl.empty() ? "true" : "false")
              << ", length=" << std::distance(fl.begin(), fl.end()) << "\n";

    auto found = std::find(fl.begin(), fl.end(), 30);
    if (found != fl.end()) {
        std::cout << "Found " << *found << "\n";
        // UPDATE via iterator
        *found = 35;
    }
    printFL(fl, "After update");

    // DELETE: pop_front, erase_after, safe conditional erase
    fl.pop_front(); // removes 5
    fl.erase_after(prev); // removes 15 (the node after 10)
    printFL(fl, "After pop_front & erase_after");

    // Erase all elements >= 35 using trailing prev iterator
    prev = fl.before_begin();
    for (auto cur = fl.begin(); cur != fl.end(); ) {
        if (*cur >= 35) {
            cur = fl.erase_after(prev); // prev stays unchanged
        } else {
            prev = cur;
            ++cur;
        }
    }
    printFL(fl, "After erasing >= 35");

    // remove, sort, unique, reverse, merge
    std::forward_list<int> a = {4, 2, 4, 1};
    std::forward_list<int> b = {3, 5};
    a.sort();
    a.unique();
    a.merge(b);
    printFL(a, "Merged & unique");
    std::cout << "b.empty(): " << (b.empty() ? "true" : "false") << "\n";

    a.remove(4);
    a.reverse();
    printFL(a, "Removed 4 & reversed");

    // splice_after (O(1) node transfer)
    std::forward_list<int> c = {99, 100};
    a.splice_after(a.before_begin(), c, c.before_begin()); // moves 99 to front
    printFL(a, "After splice_after");
    printFL(c, "c after splice_after");

    return 0;
}
