#include <iostream>
#include <stdexcept>
#include <cstddef>

class CircularDoublyLinkedList {
private:
    struct Node {
        int data;
        Node* prev;
        Node* next;
        explicit Node(int val) : data(val), prev(nullptr), next(nullptr) {}
    };

    Node* head;       // tail is always head->prev when non-empty
    std::size_t count;

    // Helper: link a new node directly before `pos`
    void insertBefore(Node* pos, int val) {
        Node* node = new Node(val);
        Node* before = pos->prev;
        node->prev = before;
        node->next = pos;
        before->next = node;
        pos->prev = node;
        ++count;
    }

    // Helper: unlink and delete an existing non-null node
    void unlinkAndDelete(Node* target) {
        if (count == 1) {
            head = nullptr;
        } else {
            target->prev->next = target->next;
            target->next->prev = target->prev;
            if (target == head) {
                head = target->next;
            }
        }
        delete target;
        --count;
    }

    // Helper: walk from whichever end is closer - still O(n), half the hops
    Node* nodeAt(std::size_t idx) const {
        if (idx >= count) {
            throw std::out_of_range("index out of range");
        }
        Node* cur = head;
        if (idx <= count / 2) {
            for (std::size_t i = 0; i < idx; ++i) cur = cur->next;
        } else {
            cur = head->prev; // start at tail
            for (std::size_t i = count - 1; i > idx; --i) cur = cur->prev;
        }
        return cur;
    }

public:
    CircularDoublyLinkedList() : head(nullptr), count(0) {}

    CircularDoublyLinkedList(const CircularDoublyLinkedList&) = delete;
    CircularDoublyLinkedList& operator=(const CircularDoublyLinkedList&) = delete;

    ~CircularDoublyLinkedList() {
        clear();
    }

    bool empty() const { return count == 0; }
    std::size_t size() const { return count; }

    void clear() {
        if (!head) return;
        Node* cur = head;
        for (std::size_t i = 0; i < count; ++i) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
        head = nullptr;
        count = 0;
    }

    // CREATE: Insert at head - O(1)
    void insertFront(int val) {
        if (!head) {
            Node* node = new Node(val);
            node->next = node;
            node->prev = node;
            head = node;
            count = 1;
            return;
        }
        insertBefore(head, val);
        head = head->prev; // new node is now head
    }

    // CREATE: Insert at tail - O(1)
    void insertBack(int val) {
        if (!head) {
            insertFront(val);
            return;
        }
        insertBefore(head, val); // directly before head == after tail
    }

    // CREATE: Insert at 0-based index [0..count] - O(n)
    void insertAt(std::size_t idx, int val) {
        if (idx > count) {
            throw std::out_of_range("insertAt: index out of range");
        }
        if (idx == 0) { insertFront(val); return; }
        if (idx == count) { insertBack(val); return; }
        insertBefore(nodeAt(idx), val);
    }

    // READ: Search first occurrence, returns index or -1 - O(n)
    int search(int val) const {
        if (!head) return -1;
        Node* cur = head;
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == val) return static_cast<int>(i);
            cur = cur->next;
        }
        return -1;
    }

    // READ: Access by index - O(n)
    int getAt(std::size_t idx) const {
        return nodeAt(idx)->data;
    }

    // UPDATE: Update first matching value - O(n)
    bool updateValue(int oldVal, int newVal) {
        if (!head) return false;
        Node* cur = head;
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == oldVal) {
                cur->data = newVal;
                return true;
            }
            cur = cur->next;
        }
        return false;
    }

    // UPDATE: Update at index - O(n)
    void updateAt(std::size_t idx, int newVal) {
        nodeAt(idx)->data = newVal;
    }

    // DELETE: Remove head - O(1)
    bool deleteFront() {
        if (!head) return false;
        unlinkAndDelete(head);
        return true;
    }

    // DELETE: Remove tail - O(1)
    bool deleteBack() {
        if (!head) return false;
        unlinkAndDelete(head->prev);
        return true;
    }

    // DELETE: Remove first matching value - O(n)
    bool deleteValue(int val) {
        if (!head) return false;
        Node* cur = head;
        for (std::size_t i = 0; i < count; ++i) {
            if (cur->data == val) {
                unlinkAndDelete(cur);
                return true;
            }
            cur = cur->next;
        }
        return false;
    }

    // READ: Forward display
    void displayForward() const {
        if (!head) {
            std::cout << "[empty]\n";
            return;
        }
        Node* cur = head;
        do {
            std::cout << cur->data;
            cur = cur->next;
            if (cur != head) std::cout << " <-> ";
        } while (cur != head);
        std::cout << " <-> (wrap to " << head->data << ") [size=" << count << "]\n";
    }

    // READ: Backward display starting from tail
    void displayBackward() const {
        if (!head) {
            std::cout << "[empty]\n";
            return;
        }
        Node* tail = head->prev;
        Node* cur = tail;
        do {
            std::cout << cur->data;
            cur = cur->prev;
            if (cur != tail) std::cout << " <-> ";
        } while (cur != tail);
        std::cout << " <-> (wrap to " << tail->data << ") [size=" << count << "]\n";
    }
};

int main() {
    CircularDoublyLinkedList list;

    std::cout << "Initial: ";
    list.displayForward();

    // CREATE
    list.insertBack(10);
    list.insertBack(20);
    list.insertBack(30);
    list.insertBack(40);
    list.insertBack(50);
    std::cout << "Forward (10..50): ";
    list.displayForward();
    std::cout << "Backward (50..10): ";
    list.displayBackward();

    // Insert front & middle
    list.insertFront(5);
    list.insertAt(3, 25);
    std::cout << "After insertFront(5) & insertAt(3, 25): ";
    list.displayForward();

    // READ / SEARCH
    std::cout << "Search 30 -> index: " << list.search(30) << "\n";
    std::cout << "getAt(4) -> " << list.getAt(4) << "\n";

    // UPDATE
    list.updateValue(30, 35);
    std::cout << "After updateValue(30, 35): ";
    list.displayForward();

    // DELETE (middle, front, back)
    list.deleteValue(20);
    std::cout << "After deleteValue(20): ";
    list.displayForward();

    list.deleteFront();
    std::cout << "After deleteFront(): ";
    list.displayForward();

    list.deleteBack();
    std::cout << "After deleteBack() [O(1) tail delete]: ";
    list.displayForward();

    std::cout << "Backward check: ";
    list.displayBackward();

    // Single-node edge case
    list.clear();
    list.insertFront(99);
    std::cout << "Single node: ";
    list.displayForward();
    list.deleteBack();
    std::cout << "After deleteBack() on single node: ";
    list.displayForward();

    return 0;
}
