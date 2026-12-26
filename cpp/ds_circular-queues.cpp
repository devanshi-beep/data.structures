#include <iostream>
#include <stdexcept>

class CircularQueue {
private:
    int* buf;
    int cap;
    int head;    // index of current front
    int tail;    // index where next enqueue will write
    int count;

public:
    explicit CircularQueue(int capacity = 5)
        : buf(nullptr), cap(capacity > 0 ? capacity : 5), head(0), tail(0), count(0) {
        buf = new int[cap];
    }

    CircularQueue(const CircularQueue&) = delete;
    CircularQueue& operator=(const CircularQueue&) = delete;

    ~CircularQueue() {
        delete[] buf;
    }

    bool empty() const { return count == 0; }
    bool full() const { return count == cap; }
    int size() const { return count; }
    int capacity() const { return cap; }

    // CREATE: Enqueue at rear with wrap-around - O(1)
    bool enqueue(int val) {
        if (full()) {
            return false; // overflow rejected cleanly
        }
        buf[tail] = val;
        tail = (tail + 1) % cap;
        ++count;
        return true;
    }

    // READ: Inspect front element - O(1)
    int front() const {
        if (empty()) {
            throw std::underflow_error("front(): circular queue is empty");
        }
        return buf[head];
    }

    // READ: Inspect rear element - O(1)
    int rear() const {
        if (empty()) {
            throw std::underflow_error("rear(): circular queue is empty");
        }
        int rearIdx = (tail - 1 + cap) % cap;
        return buf[rearIdx];
    }

    // DELETE: Dequeue from front with wrap-around - O(1)
    int dequeue() {
        if (empty()) {
            throw std::underflow_error("dequeue(): circular queue is empty");
        }
        int val = buf[head];
        head = (head + 1) % cap;
        --count;
        return val;
    }

    // --- Auxiliary CRUD helpers operating across logical ring order (O(n)) ---

    // READ: Search logical 0-based position from front, or -1 - O(n)
    int search(int target) const {
        for (int i = 0; i < count; ++i) {
            if (buf[(head + i) % cap] == target) {
                return i;
            }
        }
        return -1;
    }

    // UPDATE: Update first matching value in logical FIFO order - O(n)
    bool updateValue(int oldVal, int newVal) {
        for (int i = 0; i < count; ++i) {
            int idx = (head + i) % cap;
            if (buf[idx] == oldVal) {
                buf[idx] = newVal;
                return true;
            }
        }
        return false;
    }

    // DELETE: Delete first matching value and compact ring logically - O(n)
    bool deleteValue(int target) {
        int foundOffset = search(target);
        if (foundOffset == -1) return false;

        for (int i = foundOffset; i < count - 1; ++i) {
            int dst = (head + i) % cap;
            int src = (head + i + 1) % cap;
            buf[dst] = buf[src];
        }
        tail = (tail - 1 + cap) % cap;
        --count;
        return true;
    }

    // READ: Print logical FIFO order + physical ring indices
    void display() const {
        if (empty()) {
            std::cout << "[empty] (head=" << head << ", tail=" << tail << ")\n";
            return;
        }
        std::cout << "[front] ";
        for (int i = 0; i < count; ++i) {
            std::cout << buf[(head + i) % cap];
            if (i + 1 < count) std::cout << " <- ";
        }
        std::cout << " [rear] (head=" << head << ", tail=" << tail
                  << ", size=" << count << "/" << cap << ")\n";
    }

    void displayRawSlots() const {
        std::cout << "raw slots: [";
        for (int i = 0; i < cap; ++i) {
            bool active = false;
            for (int k = 0; k < count; ++k) {
                if ((head + k) % cap == i) {
                    active = true;
                    break;
                }
            }
            if (active) std::cout << buf[i];
            else std::cout << "_";
            if (i + 1 < cap) std::cout << ", ";
        }
        std::cout << "]\n";
    }
};

int main() {
    CircularQueue cq(5);

    std::cout << "Initial: ";
    cq.display();

    // CREATE: fill ring buffer with 10..50
    for (int x : {10, 20, 30, 40, 50}) {
        cq.enqueue(x);
    }
    std::cout << "After enqueue(10..50): ";
    cq.display();
    std::cout << "Attempt enqueue(60) when full -> "
              << (cq.enqueue(60) ? "ok" : "rejected (full)") << "\n";

    // READ
    std::cout << "front() -> " << cq.front() << ", rear() -> " << cq.rear() << "\n";
    std::cout << "search(30) -> logical offset " << cq.search(30) << "\n";

    // UPDATE
    cq.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    cq.display();

    // DELETE arbitrary element
    cq.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    cq.display();

    // Demonstrate true circular wrap-around reuse!
    std::cout << "dequeue() -> " << cq.dequeue() << "\n";
    cq.enqueue(60);
    cq.enqueue(70);
    std::cout << "After dequeue + enqueue(60, 70) [wrap-around]: ";
    cq.display();
    cq.displayRawSlots();

    // Underflow check
    CircularQueue emptyCq(3);
    try {
        emptyCq.dequeue();
    } catch (const std::underflow_error& e) {
        std::cout << "Caught underflow: " << e.what() << "\n";
    }

    return 0;
}
