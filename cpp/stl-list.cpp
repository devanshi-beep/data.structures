#include <iostream>
#include <list>
#include <algorithm>

void printList(const std::list<int>& lst, const char* label) {
    std::cout << label << " (size=" << lst.size() << "): [";
    bool first = true;
    for (int x : lst) {
        if (!first) std::cout << ", ";
        first = false;
        std::cout << x;
    }
    std::cout << "]\n";
}

int main() {
    // Declaration and initialization
    std::list<int> lst = {20, 30, 40};

    // CREATE
    lst.push_front(10);
    lst.push_back(50);
    auto it = std::next(lst.begin(), 2); // points to 30
    lst.insert(it, 25); // inserts 25 BEFORE 30; `it` still points to 30!
    printList(lst, "After create");

    // READ & SEARCH
    std::cout << "front=" << lst.front() << ", back=" << lst.back()
              << ", stable *it=" << *it << "\n";
    auto found = std::find(lst.begin(), lst.end(), 40);
    if (found != lst.end()) {
        std::cout << "Found " << *found << "\n";
    }

    // UPDATE via iterator
    *it = 35;
    printList(lst, "After update");

    // DELETE: pop_front, pop_back, erase, remove, remove_if
    lst.pop_front();
    lst.pop_back();
    lst.erase(it); // removes 35 in O(1)
    lst.push_back(25);
    lst.remove(25); // removes all 25s
    printList(lst, "After delete");

    // Unique list operations: splice (O(1) node transfer), sort, unique, reverse
    std::list<int> a = {40, 10, 30, 30, 20};
    std::list<int> b = {15, 25};
    a.sort(); // must use member sort(), NOT std::sort
    a.unique();
    a.merge(b); // merges sorted b into sorted a; b becomes empty
    printList(a, "Merged & unique");
    std::cout << "b.empty() after merge: " << (b.empty() ? "true" : "false") << "\n";

    std::list<int> c = {100, 200};
    auto cIt = c.begin();
    a.splice(std::next(a.begin(), 1), c, cIt); // move 100 from c into a in O(1)
    printList(a, "After splice");
    printList(c, "c after splice");

    // Safe erase while iterating
    for (auto cur = a.begin(); cur != a.end(); ) {
        if (*cur >= 100) {
            cur = a.erase(cur);
        } else {
            ++cur;
        }
    }
    a.reverse();
    printList(a, "Filtered & reversed");

    return 0;
}
