#include <iostream>
#include <deque>
#include <algorithm>
using namespace std;

int main() {
    // 1. Declare a double-ended queue
    deque<int> dq = {20, 30};

    // 2. Create (insert at both ends)
    dq.push_front(10);
    dq.push_back(40);

    // 3. Read and search
    cout << "Front: " << dq.front() << ", Back: " << dq.back()
         << ", dq[1]: " << dq[1] << "\n";
    auto it = find(dq.begin(), dq.end(), 30);
    if (it != dq.end()) {
        cout << "Found 30 at index: " << (it - dq.begin()) << "\n";
    }

    // 4. Update element by index
    dq[1] = 25;

    // 5. Delete from both ends
    dq.pop_front(); // removes 10
    dq.pop_back();  // removes 40

    // 6. Traverse with range-for
    cout << "Deque: ";
    for (int x : dq) {
        cout << x << " ";
    }
    cout << "\n";

    return 0;
}
