#include <iostream>
#include <stdexcept>

class Deque {
private:
    int* buf;
    int cap;
    int head;    // index of current front
    int count;

    void grow() {
        int newCap = cap * 2;
        int* next = new int[newCap];
        for (int i = 0; i < count; ++i) {
            next[i] = buf[(head + i) % cap]; // linearize from index 0
        }
        delete[] buf;
        buf = next;
        cap = newCap;
        head = 0;
    }

public:
    explicit Deque(int initialCap = 4)
        : buf(nullptr), cap(initialCap > 0 ? initialCap : 4), head(0), count(0) {
        buf = new int[cap];
    }

    Deque(const Deque&) = delete;
    Deque& operator=(const Deque&) = delete;

    ~Deque() {
        delete[] buf;
    }

    bool empty() const { return count == 0; }
    int size() const { return count; }
    int capacity() const { return cap; }

    // CREATE: Push to front - O(1) amortized
    void pushFront(int val) {
        if (count == cap) grow();
        head = (head - 1 + cap) % cap; // safe negative wrap-around
        buf[head] = val;
        ++count;
    }

    // CREATE: Push to back - O(1) amortized
    void pushBack(int val) {
        if (count == cap) grow();
        int tailIdx = (head + count) % cap;
        buf[tailIdx] = val;
        ++count;
    }

    // READ: Front / Back / Random access - O(1)
    int front() const {
        if (empty()) throw std::underflow_error("front(): deque is empty");
        return buf[head];
    }

    int back() const {
        if (empty()) throw std::underflow_error("back(): deque is empty");
        return buf[(head + count - 1) % cap];
    }

    int at(int idx) const {
        if (idx < 0 || idx >= count) {
            throw std::out_of_range("at(): index out of range");
        }
        return buf[(head + idx) % cap];
    }

    // READ: Search first occurrence - O(n)
    int search(int target) const {
        for (int i = 0; i < count; ++i) {
            if (buf[(head + i) % cap] == target) return i;
        }
        return -1;
    }

    // UPDATE: Update by index - O(1)
    void updateAt(int idx, int newVal) {
        if (idx < 0 || idx >= count) {
            throw std::out_of_range("updateAt(): index out of range");
        }
        buf[(head + idx) % cap] = newVal;
    }

    // UPDATE: Update first matching value - O(n)
    bool updateValue(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        buf[(head + idx) % cap] = newVal;
        return true;
    }

    // DELETE: Pop from front - O(1)
    int popFront() {
        if (empty()) throw std::underflow_error("popFront(): deque is empty");
        int val = buf[head];
        head = (head + 1) % cap;
        --count;
        return val;
    }

    // DELETE: Pop from back - O(1)
    int popBack() {
        if (empty()) throw std::underflow_error("popBack(): deque is empty");
        int idx = (head + count - 1) % cap;
        int val = buf[idx];
        --count;
        return val;
    }

    // DELETE: Delete first matching value - O(n)
    bool deleteValue(int target) {
        int idx = search(target);
        if (idx == -1) return false;
        for (int i = idx; i < count - 1; ++i) {
            buf[(head + i) % cap] = buf[(head + i + 1) % cap];
        }
        --count;
        return true;
    }

    void display() const {
        if (empty()) {
            std::cout << "[empty]\n";
            return;
        }
        std::cout << "[front] ";
        for (int i = 0; i < count; ++i) {
            std::cout << buf[(head + i) % cap];
            if (i + 1 < count) std::cout << " <-> ";
        }
        std::cout << " [back] (size=" << count << ", cap=" << cap << ")\n";
    }
};

int main() {
    Deque dq;

    std::cout << "Initial: ";
    dq.display();

    // CREATE: 10..50 (mix pushBack to populate 10..50, trigger resize 4->8)
    for (int x : {10, 20, 30, 40, 50}) {
        dq.pushBack(x);
    }
    std::cout << "After pushBack(10..50): ";
    dq.display();

    // Demonstrate pushFront wrapping around head
    dq.pushFront(5);
    std::cout << "After pushFront(5): ";
    dq.display();

    // READ: O(1) ends + O(1) random access + O(n) search
    std::cout << "front() -> " << dq.front() << ", back() -> " << dq.back()
              << ", at(3) -> " << dq.at(3) << "\n";
    std::cout << "search(30) -> index " << dq.search(30) << "\n";

    // UPDATE
    dq.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    dq.display();

    // DELETE (middle, front, back)
    dq.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    dq.display();

    std::cout << "popFront() -> " << dq.popFront() << "\n";
    std::cout << "popBack() -> " << dq.popBack() << "\n";
    std::cout << "Final: ";
    dq.display();

    return 0;
}
