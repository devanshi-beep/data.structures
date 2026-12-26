#include <iostream>
#include <forward_list>
using namespace std;

void printList(forward_list<int> &fl) {
    for (int x : fl) cout << x << " -> ";
    cout << "NULL\n";
}

int main() {
    forward_list<int> fl = {10, 20, 30, 40, 50};
    cout << "Initial: ";
    printList(fl);

    fl.push_front(5);
    auto it = fl.begin();
    advance(it, 1);
    fl.insert_after(it, 15);
    cout << "After inserts: ";
    printList(fl);

    fl.pop_front();
    fl.remove(30);
    cout << "After pop_front & remove(30): ";
    printList(fl);

    fl.reverse();
    cout << "Reversed: ";
    printList(fl);

    return 0;
}