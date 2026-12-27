#include <iostream>
#include <stack>
using namespace std;

class TwoStackQueue {
    stack<int> inSt, outSt;

    void shift() {
        if (outSt.empty()) {
            while (!inSt.empty()) {
                outSt.push(inSt.top());
                inSt.pop();
            }
        }
    }
public:
    void push(int x) { inSt.push(x); }

    int pop() {
        shift();
        int val = outSt.top();
        outSt.pop();
        return val;
    }

    int front() {
        shift();
        return outSt.top();
    }

    bool empty() const { return inSt.empty() && outSt.empty(); }
};

int main() {
    TwoStackQueue q;
    q.push(1);
    q.push(2);
    cout << "Pop: " << q.pop() << "\n";
    q.push(3);
    q.push(4);
    cout << "Remaining: ";
    while (!q.empty()) cout << q.pop() << " ";
    cout << "\n";
    return 0;
}