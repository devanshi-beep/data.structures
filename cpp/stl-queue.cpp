#include <iostream>
#include <queue>
using namespace std;

int main() {
    // 1. Declare a FIFO queue
    queue<int> q;

    // 2. Create (push to back)
    q.push(10);
    q.push(20);
    q.push(30);

    // 3. Read front, back, and size
    cout << "Front: " << q.front() << ", Back: " << q.back()
         << ", Size: " << q.size() << "\n";

    // 4. Update front element
    q.front() = 15;

    // 5. Delete front element (pop)
    q.pop(); // removes 15

    // 6. Search and traverse (FIFO order)
    bool found = false;
    cout << "Queue (front to back): ";
    while (!q.empty()) {
        if (q.front() == 20) found = true;
        cout << q.front() << " ";
        q.pop();
    }
    cout << "\nFound 20: " << (found ? "yes" : "no") << "\n";

    return 0;
}
