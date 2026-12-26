#include <iostream>
#include <list>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a doubly linked list
    list<int> lst = {20, 30};

    // 2. Create (insert front, back, middle)
    lst.push_front(10);
    lst.push_back(40);
    auto it = find(lst.begin(), lst.end(), 30);
    if (it != lst.end()) lst.insert(it, 25); // before 30

    // 3. Read front/back and search
    cout << "Front: " << lst.front() << ", Back: " << lst.back() << "\n";
    cout << "Found 30: " << (it != lst.end() ? "yes" : "no") << "\n";

    // 4. Update value via iterator
    if (it != lst.end()) *it = 35;

    // 5. Delete from front and by value
    lst.pop_front();
    lst.remove(25);

    // 6. Traverse with range-for
    cout << "List: ";
    for (int x : lst) cout << x << " ";
    cout << "\n";
    return 0;
}
