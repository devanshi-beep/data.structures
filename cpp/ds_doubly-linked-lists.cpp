#include <cstddef>
#include <iostream>
#include <stdexcept>
#include <utility>

// Doubly Linked List supporting O(1) head/tail ops, O(1) unlink, and reverse traversal.
class DoublyLinkedList {
private:
    struct Node {
        int data;
        Node* prev;
        Node* next;
        Node(int val, Node* p = nullptr, Node* n = nullptr)
            : data(val), prev(p), next(n) {}
    };

    Node* head;
    Node* tail;
    std::size_t sz;

    // Helper: pick closer end (head or tail) to reach index in <= sz/2 hops
    Node* nodeAt(std::size_t index) const {
        if (index >= sz) {
            throw std::out_of_range("Index out of bounds");
        }
        if (index < sz / 2) {
            Node* curr = head;
            for (std::size_t i = 0; i < index; ++i) {
                curr = curr->next;
            }
            return curr;
        } else {
            Node* curr = tail;
            for (std::size_t i = sz - 1; i > index; --i) {
                curr = curr->prev;
            }
            return curr;
        }
    }

    // Helper: O(1) unlink any valid node belonging to this list
    void unlinkAndDelete(Node* node) {
        if (node->prev != nullptr) {
            node->prev->next = node->next;
        } else {
            head = node->next;
        }
        if (node->next != nullptr) {
            node->next->prev = node->prev;
        } else {
            tail = node->prev;
        }
        delete node;
        --sz;
    }

public:
    DoublyLinkedList() : head(nullptr), tail(nullptr), sz(0) {}

    DoublyLinkedList(const DoublyLinkedList& other)
        : head(nullptr), tail(nullptr), sz(0) {
        for (Node* curr = other.head; curr != nullptr; curr = curr->next) {
            insertTail(curr->data);
        }
    }

    DoublyLinkedList& operator=(const DoublyLinkedList& other) {
        if (this == &other) {
            return *this;
        }
        DoublyLinkedList temp(other);
        std::swap(head, temp.head);
        std::swap(tail, temp.tail);
        std::swap(sz, temp.sz);
        return *this;
    }

    ~DoublyLinkedList() {
        clear();
    }

    void clear() {
        Node* curr = head;
        while (curr != nullptr) {
            Node* nextNode = curr->next;
            delete curr;
            curr = nextNode;
        }
        head = nullptr;
        tail = nullptr;
        sz = 0;
    }

    // CREATE / populate from array
    void create(const int* values, std::size_t count) {
        clear();
        for (std::size_t i = 0; i < count; ++i) {
            insertTail(values[i]);
        }
    }

    // INSERT at head (O(1))
    void insertHead(int value) {
        Node* node = new Node(value, nullptr, head);
        if (head != nullptr) {
            head->prev = node;
        } else {
            tail = node;
        }
        head = node;
        ++sz;
    }

    // INSERT at tail (O(1))
    void insertTail(int value) {
        Node* node = new Node(value, tail, nullptr);
        if (tail != nullptr) {
            tail->next = node;
        } else {
            head = node;
        }
        tail = node;
        ++sz;
    }

    // READ at index (O(n), traverses from nearer end)
    int read(std::size_t index) const {
        return nodeAt(index)->data;
    }

    // SEARCH first occurrence returning index or -1 (O(n))
    int search(int target) const {
        Node* curr = head;
        std::size_t idx = 0;
        while (curr != nullptr) {
            if (curr->data == target) {
                return static_cast<int>(idx);
            }
            curr = curr->next;
            ++idx;
        }
        return -1;
    }

    // UPDATE value at index
    void update(std::size_t index, int newValue) {
        nodeAt(index)->data = newValue;
    }

    // UPDATE first occurrence of oldValue
    bool updateValue(int oldValue, int newValue) {
        for (Node* curr = head; curr != nullptr; curr = curr->next) {
            if (curr->data == oldValue) {
                curr->data = newValue;
                return true;
            }
        }
        return false;
    }

    // DELETE first occurrence (O(n) search + O(1) unlink)
    bool deleteElement(int target) {
        for (Node* curr = head; curr != nullptr; curr = curr->next) {
            if (curr->data == target) {
                unlinkAndDelete(curr);
                return true;
            }
        }
        return false;
    }

    std::size_t size() const { return sz; }

    void display(const char* label = "DLL") const {
        std::cout << label << " (fwd): ";
        for (Node* curr = head; curr != nullptr; curr = curr->next) {
            std::cout << curr->data;
            if (curr->next != nullptr) std::cout << " <-> ";
        }
        std::cout << " (size=" << sz << ")\n";
    }

    void displayReverse(const char* label = "DLL") const {
        std::cout << label << " (rev): ";
        for (Node* curr = tail; curr != nullptr; curr = curr->prev) {
            std::cout << curr->data;
            if (curr->prev != nullptr) std::cout << " <-> ";
        }
        std::cout << " (size=" << sz << ")\n";
    }
};

int main() {
    DoublyLinkedList list;
    list.display("Initial");

    int vals[] = {10, 20, 30, 40, 50};
    for (int v : vals) {
        list.insertTail(v);
    }
    list.display("After Insert");

    std::cout << "Read index 2: " << list.read(2) << "\n";
    std::cout << "Search 40: index " << list.search(40) << "\n";

    list.updateValue(30, 35);
    list.display("After Update 30->35");

    list.deleteElement(20);
    list.display("Final");
    list.displayReverse("Final");
    return 0;
}
