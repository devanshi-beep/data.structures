#include <iostream>
#include <forward_list>
using namespace std;

int main() {
    // 1. Declare a singly linked list
    forward_list<int> fl = {20, 30, 40};

    // 2. Create (only front and after-iterator inserts)
    fl.push_front(10);
    fl.insert_after(fl.begin(), 15); // after 10

    // 3. Read front and search
    cout << "Front: " << fl.front() << "\n";
    bool found = false;
    for (int x : fl) {
        if (x == 30) found = true;
    }
    cout << "Found 30: " << (found ? "yes" : "no") << "\n";

    // 4. Update front element
    fl.front() = 5;

    // 5. Delete front, after-iterator, and by value
    fl.pop_front();                  // removes 5
    fl.erase_after(fl.begin());      // removes 20 (after 15)
    fl.remove(30);                   // removes 30

    // 6. Traverse with range-for
    cout << "Forward list: ";
    for (int x : fl) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
