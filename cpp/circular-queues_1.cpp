#include <iostream>
using namespace std;

class RingBuffer {
    static const int CAP = 4;
    int arr[CAP];
    int frontIdx = 0, rearIdx = 0, count = 0;
public:
    bool enqueue(int val) {
        if (count == CAP) return false;
        arr[rearIdx] = val;
        rearIdx = (rearIdx + 1) % CAP;
        ++count;
        return true;
    }

    bool dequeue(int& out) {
        if (count == 0) return false;
        out = arr[frontIdx];
        frontIdx = (frontIdx + 1) % CAP;
        --count;
        return true;
    }

    bool empty() const { return count == 0; }
};

int main() {
    RingBuffer rb;
    rb.enqueue(10); rb.enqueue(20); rb.enqueue(30); rb.enqueue(40);
    cout << "Enqueue 50 when full: " << (rb.enqueue(50) ? "ok" : "full") << "\n";
    int x = 0;
    rb.dequeue(x); cout << "Dequeued: " << x << "\n";
    rb.enqueue(50);
    cout << "Remaining in order: ";
    while (rb.dequeue(x)) cout << x << " ";
    cout << "\n";
    return 0;
}