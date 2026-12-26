#include <cstddef>
#include <iostream>
#include <stdexcept>

// Singly Linked List maintaining head, tail (for O(1) append), and size.
class SinglyLinkedList {
private:
    struct Node {
        int data;
        Node* next;
        explicit Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}
    };

    Node* head;
    Node* tail;
    std::size_t sz;

public:
    SinglyLinkedList() : head(nullptr), tail(nullptr), sz(0) {}

    SinglyLinkedList(const SinglyLinkedList& other)
        : head(nullptr), tail(nullptr), sz(0) {
        for (Node* curr = other.head; curr != nullptr; curr = curr->next) {
            insertTail(curr->data);
        }
    }

    SinglyLinkedList& operator=(const SinglyLinkedList& other) {
        if (this == &other) {
            return *this;
        }
        SinglyLinkedList temp(other);
        std::swap(head, temp.head);
        std::swap(tail, temp.tail);
        std::swap(sz, temp.sz);
        return *this;
    }

    ~SinglyLinkedList() {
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

    // CREATE / replace with array contents
    void create(const int* values, std::size_t count) {
        clear();
        for (std::size_t i = 0; i < count; ++i) {
            insertTail(values[i]);
        }
    }

    // INSERT at head (O(1))
    void insertHead(int value) {
        Node* node = new Node(value, head);
        head = node;
        if (tail == nullptr) {
            tail = node;
        }
        ++sz;
    }

    // INSERT at tail (O(1) thanks to tail pointer)
    void insertTail(int value) {
        Node* node = new Node(value);
        if (tail == nullptr) {
            head = tail = node;
        } else {
            tail->next = node;
            tail = node;
        }
        ++sz;
    }

    // INSERT at index [0..sz] (O(n))
    void insertAt(std::size_t index, int value) {
        if (index > sz) {
            throw std::out_of_range("Insert index out of bounds");
        }
        if (index == 0) {
            insertHead(value);
            return;
        }
        if (index == sz) {
            insertTail(value);
            return;
        }
        Node* prev = head;
        for (std::size_t i = 0; i + 1 < index; ++i) {
            prev = prev->next;
        }
        prev->next = new Node(value, prev->next);
        ++sz;
    }

    // READ value at index (O(n))
    int read(std::size_t index) const {
        if (index >= sz) {
            throw std::out_of_range("Read index out of bounds");
        }
        Node* curr = head;
        for (std::size_t i = 0; i < index; ++i) {
            curr = curr->next;
        }
        return curr->data;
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

    // UPDATE value at index (O(n))
    void update(std::size_t index, int newValue) {
        if (index >= sz) {
            throw std::out_of_range("Update index out of bounds");
        }
        Node* curr = head;
        for (std::size_t i = 0; i < index; ++i) {
            curr = curr->next;
        }
        curr->data = newValue;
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

    // DELETE first occurrence of target
    bool deleteElement(int target) {
        Node* prev = nullptr;
        Node* curr = head;
        while (curr != nullptr && curr->data != target) {
            prev = curr;
            curr = curr->next;
        }
        if (curr == nullptr) {
            return false;
        }
        if (prev == nullptr) {
            head = curr->next;
        } else {
            prev->next = curr->next;
        }
        if (curr == tail) {
            tail = prev;
        }
        delete curr;
        --sz;
        return true;
    }

    std::size_t size() const { return sz; }

    void display(const char* label = "SLL") const {
        std::cout << label << ": ";
        for (Node* curr = head; curr != nullptr; curr = curr->next) {
            std::cout << curr->data << " -> ";
        }
        std::cout << "null (size=" << sz << ")\n";
    }
};

int main() {
    SinglyLinkedList list;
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
    return 0;
}
