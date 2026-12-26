#include <iostream>
#include <stdexcept>

class Stack {
private:
    int* data;
    int topIdx;   // -1 when empty
    int cap;

    void grow() {
        int newCap = cap * 2;
        int* next = new int[newCap];
        for (int i = 0; i <= topIdx; ++i) {
            next[i] = data[i];
        }
        delete[] data;
        data = next;
        cap = newCap;
    }

public:
    explicit Stack(int initialCap = 4)
        : data(nullptr), topIdx(-1), cap(initialCap > 0 ? initialCap : 4) {
        data = new int[cap];
    }

    Stack(const Stack&) = delete;
    Stack& operator=(const Stack&) = delete;

    ~Stack() {
        delete[] data;
    }

    bool empty() const { return topIdx == -1; }
    int size() const { return topIdx + 1; }
    int capacity() const { return cap; }

    // CREATE: Push onto top - O(1) amortized
    void push(int val) {
        if (topIdx + 1 == cap) {
            grow();
        }
        data[++topIdx] = val;
    }

    // READ: Peek top element - O(1)
    int top() const {
        if (empty()) {
            throw std::underflow_error("top(): stack is empty");
        }
        return data[topIdx];
    }

    // DELETE: Pop top element - O(1)
    int pop() {
        if (empty()) {
            throw std::underflow_error("pop(): stack is empty");
        }
        return data[topIdx--];
    }

    // --- Auxiliary CRUD helpers preserving LIFO discipline (O(n) time & space) ---

    // READ: Distance from top (0 = top), or -1 if not found - O(n)
    int searchFromTop(int target) {
        Stack temp(cap);
        int dist = 0;
        int found = -1;

        while (!empty()) {
            int val = pop();
            temp.push(val);
            if (val == target && found == -1) {
                found = dist;
                break;
            }
            ++dist;
        }
        while (!temp.empty()) {
            push(temp.pop());
        }
        return found;
    }

    // UPDATE: Replace top occurrence matching oldVal -> newVal - O(n)
    bool updateValue(int oldVal, int newVal) {
        Stack temp(cap);
        bool updated = false;

        while (!empty()) {
            int val = pop();
            if (val == oldVal && !updated) {
                temp.push(newVal);
                updated = true;
                break;
            }
            temp.push(val);
        }
        while (!temp.empty()) {
            push(temp.pop());
        }
        return updated;
    }

    // DELETE: Remove first (top-most) occurrence matching val - O(n)
    bool deleteValue(int target) {
        Stack temp(cap);
        bool removed = false;

        while (!empty()) {
            int val = pop();
            if (val == target && !removed) {
                removed = true;
                break;
            }
            temp.push(val);
        }
        while (!temp.empty()) {
            push(temp.pop());
        }
        return removed;
    }

    // READ: Display from bottom to top without losing elements
    void display() const {
        if (empty()) {
            std::cout << "[empty]\n";
            return;
        }
        std::cout << "[bottom] ";
        for (int i = 0; i <= topIdx; ++i) {
            std::cout << data[i];
            if (i < topIdx) std::cout << " | ";
        }
        std::cout << " [top=" << data[topIdx] << ", size=" << size() << "]\n";
    }
};

int main() {
    Stack st;

    std::cout << "Initial: ";
    st.display();

    // CREATE: push 10..50 (triggers dynamic resize from cap=4 -> cap=8)
    st.push(10);
    st.push(20);
    st.push(30);
    st.push(40);
    st.push(50);
    std::cout << "After push(10..50): ";
    st.display();
    std::cout << "Capacity after resize: " << st.capacity() << "\n";

    // READ
    std::cout << "top() -> " << st.top() << "\n";
    std::cout << "searchFromTop(30) -> distance " << st.searchFromTop(30) << "\n";
    std::cout << "searchFromTop(99) -> " << st.searchFromTop(99) << "\n";

    // UPDATE (via temporary stack, preserving LIFO order)
    st.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    st.display();

    // DELETE (arbitrary element via temporary stack)
    st.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    st.display();

    // Native O(1) pop
    int popped = st.pop();
    std::cout << "pop() -> " << popped << ", remaining: ";
    st.display();

    // Underflow protection check
    Stack emptySt;
    try {
        emptySt.pop();
    } catch (const std::underflow_error& e) {
        std::cout << "Caught underflow: " << e.what() << "\n";
    }

    return 0;
}
