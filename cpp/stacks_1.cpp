#include <iostream>
using namespace std;

class ArrayStack {
    static const int CAP = 5;
    int arr[CAP];
    int topIdx = -1;
public:
    bool empty() const { return topIdx == -1; }
    bool full() const { return topIdx == CAP - 1; }

    void push(int val) {
        if (full()) { cout << "Overflow: " << val << "\n"; return; }
        arr[++topIdx] = val;
    }

    void pop() {
        if (empty()) { cout << "Underflow\n"; return; }
        --topIdx;
    }

    int peek() const {
        return empty() ? -1 : arr[topIdx];
    }
};

int main() {
    ArrayStack st;
    st.push(10);
    st.push(20);
    st.push(30);
    cout << "Top: " << st.peek() << "\n";
    st.pop();
    cout << "After pop, top: " << st.peek() << "\n";
    st.push(40);
    cout << "Popping all: ";
    while (!st.empty()) {
        cout << st.peek() << " ";
        st.pop();
    }
    cout << "\n";
    st.pop();
    return 0;
}