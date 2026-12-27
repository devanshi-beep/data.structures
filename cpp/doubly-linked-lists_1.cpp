#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
    Node(int val) : data(val), prev(nullptr), next(nullptr) {}
};

struct DoublyList {
    Node* head = nullptr;
    Node* tail = nullptr;

    void pushFront(int val) {
        Node* node = new Node(val);
        if (!head) { head = tail = node; return; }
        node->next = head;
        head->prev = node;
        head = node;
    }

    void pushBack(int val) {
        Node* node = new Node(val);
        if (!tail) { head = tail = node; return; }
        tail->next = node;
        node->prev = tail;
        tail = node;
    }

    void popFront() {
        if (!head) return;
        Node* temp = head;
        head = head->next;
        if (head) head->prev = nullptr; else tail = nullptr;
        delete temp;
    }

    void popBack() {
        if (!tail) return;
        Node* temp = tail;
        tail = tail->prev;
        if (tail) tail->next = nullptr; else head = nullptr;
        delete temp;
    }

    void print() const {
        for (Node* c = head; c; c = c->next) cout << c->data << (c->next ? " <-> " : "");
        cout << endl;
    }
    ~DoublyList() { while (head) popFront(); }
};

int main() {
    DoublyList dll;
    dll.pushFront(20);
    dll.pushFront(10);
    dll.pushBack(30);
    dll.pushBack(40);
    cout << "After pushes: "; dll.print();
    dll.popFront();
    dll.popBack();
    cout << "After pops:   "; dll.print();
    return 0;
}