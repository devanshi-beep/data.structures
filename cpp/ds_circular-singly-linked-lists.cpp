#include <iostream>
#include <stdexcept>
#include <cstddef>

class CircularSinglyLinkedList {
private:
    struct Node {
        int data;
        Node* next;
        explicit Node(int val) : data(val), next(nullptr) {}
    };

    Node* tail;       // tail->next is always head when non-empty
    std::size_t count;

public:
    CircularSinglyLinkedList() : tail(nullptr), count(0) {}

    // Prevent accidental shallow copies causing double-free
    CircularSinglyLinkedList(const CircularSinglyLinkedList&) = delete;
    CircularSinglyLinkedList& operator=(const CircularSinglyLinkedList&) = delete;

    ~CircularSinglyLinkedList() {
        clear();
    }

    bool empty() const { return count == 0; }
    std::size_t size() const { return count; }

    void clear() {
        if (!tail) return;
        Node* cur = tail->next; // start at head
        for (std::size_t i = 0; i < count; ++i) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
        tail = nullptr;
        count = 0;
    }

    // CREATE: Insert at head - O(1)
    void insertFront(int val) {
        Node* node = new Node(val);
        if (!tail) {
            node->next = node;
            tail = node;
        } else {
            node->next = tail->next;
            tail->next = node;
        }
        ++count;
    }

    // CREATE: Insert at tail - O(1)
    void insertBack(int val) {
        insertFront(val);
        tail = tail->next; // newly inserted head becomes new tail
    }

    // CREATE: Insert at 0-based index [0..count] - O(n)
    void insertAt(std::size_t idx, int val) {
        if (idx > count) {
            throw std::out_of_range("insertAt: index out of range");
        }
        if (idx == 0) { insertFront(val); return; }
        if (idx == count) { insertBack(val); return; }

        Node* prev = tail->next; // head
        for (std::size_t i = 0; i < idx - 1; ++i) {
            prev = prev->next;
        }
        Node* node = new Node(val);
        node->next = prev->next;
        prev->next = node;
        ++count;
    }

    // READ: Search first occurrence, returns 0-based index or -1 - O(n)
    int search(int val) const {
        if (!tail) return -1;
        Node* cur = tail->next;
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == val) return static_cast<int>(i);
            cur = cur->next;
        }
        return -1;
    }

    // READ: Access value at 0-based index - O(n)
    int getAt(std::size_t idx) const {
        if (idx >= count) {
            throw std::out_of_range("getAt: index out of range");
        }
        Node* cur = tail->next;
        for (std::size_t i = 0; i < idx; ++i) {
            cur = cur->next;
        }
        return cur->data;
    }

    // UPDATE: Update first node matching oldVal -> newVal - O(n)
    bool updateValue(int oldVal, int newVal) {
        if (!tail) return false;
        Node* cur = tail->next;
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == oldVal) {
                cur->data = newVal;
                return true;
            }
            cur = cur->next;
        }
        return false;
    }

    // UPDATE: Update node at 0-based index - O(n)
    void updateAt(std::size_t idx, int newVal) {
        if (idx >= count) {
            throw std::out_of_range("updateAt: index out of range");
        }
        Node* cur = tail->next;
        for (std::size_t i = 0; i < idx; ++i) {
            cur = cur->next;
        }
        cur->data = newVal;
    }

    // DELETE: Remove head node - O(1)
    bool deleteFront() {
        if (!tail) return false;
        Node* head = tail->next;
        if (head == tail) {
            // Single node case
            delete head;
            tail = nullptr;
        } else {
            tail->next = head->next;
            delete head;
        }
        --count;
        return true;
    }

    // DELETE: Remove first node matching val - O(n)
    bool deleteValue(int val) {
        if (!tail) return false;
        Node* prev = tail;
        Node* cur = tail->next; // head
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == val) {
                if (count == 1) {
                    tail = nullptr;
                } else {
                    prev->next = cur->next;
                    if (cur == tail) {
                        tail = prev; // update tail if last node deleted
                    }
                }
                delete cur;
                --count;
                return true;
            }
            prev = cur;
            cur = cur->next;
        }
        return false;
    }

    // READ: Display list showing wrap-around link to head
    void display() const {
        if (!tail) {
            std::cout << "[empty]\n";
            return;
        }
        Node* head = tail->next;
        Node* cur = head;
        do {
            std::cout << cur->data << " -> ";
            cur = cur->next;
        } while (cur != head);
        std::cout << "(back to " << head->data << ") [size=" << count << "]\n";
    }

    // Round-robin step demo: print `steps` items starting from head
    void roundRobin(int steps) const {
        if (!tail || steps <= 0) {
            std::cout << "[no turns]\n";
            return;
        }
        Node* cur = tail->next;
        for (int i = 0; i < steps; ++i) {
            if (i > 0) std::cout << " -> ";
            std::cout << cur->data;
            cur = cur->next;
        }
        std::cout << "\n";
    }
};

int main() {
    CircularSinglyLinkedList list;

    std::cout << "Initial: ";
    list.display();

    // CREATE
    list.insertBack(10);
    list.insertBack(20);
    list.insertBack(30);
    list.insertBack(40);
    list.insertBack(50);
    std::cout << "After inserting 10..50: ";
    list.display();

    // Insert at front and middle
    list.insertFront(5);
    list.insertAt(3, 25);
    std::cout << "After insertFront(5) & insertAt(3, 25): ";
    list.display();

    // READ / SEARCH
    std::cout << "Search 30 -> index: " << list.search(30) << "\n";
    std::cout << "Search 99 -> index: " << list.search(99) << "\n";
    std::cout << "getAt(2) -> " << list.getAt(2) << "\n";

    // UPDATE
    list.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    list.display();

    // DELETE (middle, head, tail)
    list.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    list.display();

    list.deleteFront();
    std::cout << "After deleteFront(): ";
    list.display();

    list.deleteValue(50);
    std::cout << "After deleteValue(50) [tail]: ";
    list.display();

    // Round-robin traversal across wrap-around boundary
    std::cout << "Round-robin (7 steps): ";
    list.roundRobin(7);

    // Single-node deletion edge case
    list.clear();
    list.insertBack(42);
    std::cout << "Single node: ";
    list.display();
    list.deleteValue(42);
    std::cout << "After deleting only node: ";
    list.display();

    return 0;
}
