#include <iostream>
using namespace std;

class ArrayDeque {
    static const int CAP = 6;
    int arr[CAP];
    int frontIdx = 0, rearIdx = 0, count = 0;
public:
    bool empty() const { return count == 0; }
    bool full() const { return count == CAP; }

    void pushFront(int val) {
        if (full()) return;
        frontIdx = (frontIdx - 1 + CAP) % CAP;
        arr[frontIdx] = val;
        ++count;
    }

    void pushBack(int val) {
        if (full()) return;
        arr[rearIdx] = val;
        rearIdx = (rearIdx + 1) % CAP;
        ++count;
    }

    int popFront() {
        int val = arr[frontIdx];
        frontIdx = (frontIdx + 1) % CAP;
        --count;
        return val;
    }

    int popBack() {
        rearIdx = (rearIdx - 1 + CAP) % CAP;
        --count;
        return arr[rearIdx];
    }
};

int main() {
    ArrayDeque dq;
    dq.pushBack(20);
    dq.pushFront(10);
    dq.pushBack(30);
    dq.pushFront(5);
    cout << "popFront: " << dq.popFront() << "\n";
    cout << "popBack:  " << dq.popBack() << "\n";
    cout << "Remaining: ";
    while (!dq.empty()) cout << dq.popFront() << " ";
    cout << "\n";
    return 0;
}