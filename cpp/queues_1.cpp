#include <iostream>
using namespace std;

class LinearQueue {
    static const int CAP = 5;
    int arr[CAP];
    int frontIdx = 0;
    int rearIdx = 0;
public:
    bool empty() const { return frontIdx == rearIdx; }
    bool full() const { return rearIdx == CAP; }

    void enqueue(int val) {
        if (full()) { cout << "Queue full\n"; return; }
        arr[rearIdx++] = val;
    }

    void dequeue() {
        if (empty()) { cout << "Queue empty\n"; return; }
        ++frontIdx;
    }

    int front() const { return empty() ? -1 : arr[frontIdx]; }
};

int main() {
    LinearQueue q;
    q.enqueue(10);
    q.enqueue(20);
    q.enqueue(30);
    cout << "Front: " << q.front() << "\n";
    q.dequeue();
    cout << "After dequeue, front: " << q.front() << "\n";
    cout << "Remaining: ";
    while (!q.empty()) {
        cout << q.front() << " ";
        q.dequeue();
    }
    cout << "\n";
    return 0;
}