#include <iostream>
using namespace std;

class SentinelCircularQueue {
    static const int USABLE = 3;
    static const int SIZE = USABLE + 1;
    int arr[SIZE];
    int frontIdx = 0, rearIdx = 0;
public:
    bool empty() const { return frontIdx == rearIdx; }
    bool full() const { return (rearIdx + 1) % SIZE == frontIdx; }
    int size() const { return (rearIdx - frontIdx + SIZE) % SIZE; }

    bool push(int val) {
        if (full()) return false;
        arr[rearIdx] = val;
        rearIdx = (rearIdx + 1) % SIZE;
        return true;
    }

    bool pop() {
        if (empty()) return false;
        frontIdx = (frontIdx + 1) % SIZE;
        return true;
    }
};

int main() {
    SentinelCircularQueue q;
    cout << "Start empty=" << q.empty() << " full=" << q.full() << "\n";
    q.push(1); q.push(2); q.push(3);
    cout << "After 3 pushes: size=" << q.size() << " full=" << q.full() << "\n";
    q.pop(); q.push(4);
    cout << "After pop+wrap push: size=" << q.size() << " full=" << q.full() << "\n";
    q.pop(); q.pop(); q.pop();
    cout << "After draining: size=" << q.size() << " empty=" << q.empty() << "\n";
    return 0;
}