#include <iostream>
#include <set>
using namespace std;

void printSet(string label, set<int> s) {
    cout << label << ": ";
    for (int x : s) cout << x << " ";
    cout << "(size=" << s.size() << ")" << endl;
}

int main() {
    set<int> s;
    int arr[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) {
        s.insert(arr[i]);
    }
    printSet("1. Build", s);

    cout << "2. Search 30: " << (s.count(30) ? "Found" : "Not Found") << endl;
    cout << "   Lower bound of 25: " << *s.lower_bound(25) << endl;

    // Update 30 -> 35 (erase old key, insert new key)
    s.erase(30);
    s.insert(35);
    printSet("3. Update 30->35", s);

    // Delete 20
    s.erase(20);
    printSet("4. Delete 20", s);
    return 0;
}
