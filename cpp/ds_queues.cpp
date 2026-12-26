#include <iostream>
#include <stdexcept>
#include <cstddef>

class Queue {
private:
    struct Node {
        int data;
        Node* next;
        explicit Node(int val) : data(val), next(nullptr) {}
    };

    Node* head;       // front (dequeue here)
    Node* tail;       // rear  (enqueue here)
    std::size_t count;

public:
    Queue() : head(nullptr), tail(nullptr), count(0) {}

    Queue(const Queue&) = delete;
    Queue& operator=(const Queue&) = delete;

    ~Queue() {
        clear();
    }

    bool empty() const { return count == 0; }
    std::size_t size() const { return count; }

    void clear() {
        while (head) {
            Node* nxt = head->next;
            delete head;
            head = nxt;
        }
        tail = nullptr;
        count = 0;
    }

    // CREATE: Enqueue at rear - O(1)
    void enqueue(int val) {
        Node* node = new Node(val);
        if (!tail) {
            head = tail = node;
        } else {
            tail->next = node;
            tail = node;
        }
        ++count;
    }

    // READ: Inspect front element - O(1)
    int front() const {
        if (!head) {
            throw std::underflow_error("front(): queue is empty");
        }
        return head->data;
    }

    // READ: Inspect rear element - O(1)
    int back() const {
        if (!tail) {
            throw std::underflow_error("back(): queue is empty");
        }
        return tail->data;
    }

    // DELETE: Dequeue from front - O(1)
    int dequeue() {
        if (!head) {
            throw std::underflow_error("dequeue(): queue is empty");
        }
        Node* old = head;
        int val = old->data;
        head = head->next;
        if (!head) {
            tail = nullptr; // queue became empty
        }
        delete old;
        --count;
        return val;
    }

    // --- Auxiliary CRUD helpers preserving FIFO discipline (O(n) time & space) ---

    // READ: Search first occurrence from front, returns 0-based position or -1 - O(n)
    int search(int target) {
        Queue temp;
        int idx = 0;
        int found = -1;
        while (!empty()) {
            int val = dequeue();
            if (val == target && found == -1) {
                found = idx;
            }
            temp.enqueue(val);
            ++idx;
        }
        while (!temp.empty()) {
            enqueue(temp.dequeue());
        }
        return found;
    }

    // UPDATE: Update first occurrence oldVal -> newVal while preserving FIFO order - O(n)
    bool updateValue(int oldVal, int newVal) {
        Queue temp;
        bool updated = false;
        while (!empty()) {
            int val = dequeue();
            if (val == oldVal && !updated) {
                temp.enqueue(newVal);
                updated = true;
            } else {
                temp.enqueue(val);
            }
        }
        while (!temp.empty()) {
            enqueue(temp.dequeue());
        }
        return updated;
    }

    // DELETE: Delete first occurrence of target while preserving FIFO order - O(n)
    bool deleteValue(int target) {
        Queue temp;
        bool removed = false;
        while (!empty()) {
            int val = dequeue();
            if (val == target && !removed) {
                removed = true;
            } else {
                temp.enqueue(val);
            }
        }
        while (!temp.empty()) {
            enqueue(temp.dequeue());
        }
        return removed;
    }

    // READ: Display from front to rear
    void display() const {
        if (!head) {
            std::cout << "[empty]\n";
            return;
        }
        std::cout << "[front] ";
        Node* cur = head;
        while (cur) {
            std::cout << cur->data;
            if (cur->next) std::cout << " <- ";
            cur = cur->next;
        }
        std::cout << " [rear, size=" << count << "]\n";
    }
};

int main() {
    Queue q;

    std::cout << "Initial: ";
    q.display();

    // CREATE: enqueue 10..50
    for (int x : {10, 20, 30, 40, 50}) {
        q.enqueue(x);
    }
    std::cout << "After enqueue(10..50): ";
    q.display();

    // READ
    std::cout << "front() -> " << q.front() << ", back() -> " << q.back() << "\n";
    std::cout << "search(30) -> position " << q.search(30) << "\n";
    std::cout << "search(99) -> " << q.search(99) << "\n";

    // UPDATE (via temp queue, preserves FIFO order)
    q.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    q.display();

    // DELETE (arbitrary element via temp queue)
    q.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    q.display();

    // Native O(1) dequeue
    int removed = q.dequeue();
    std::cout << "dequeue() -> " << removed << ", remaining: ";
    q.display();

    // Underflow check
    Queue emptyQ;
    try {
        emptyQ.dequeue();
    } catch (const std::underflow_error& e) {
        std::cout << "Caught underflow: " << e.what() << "\n";
    }

    return 0;
}
