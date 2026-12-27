#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
    Node(int val) : data(val), prev(nullptr), next(nullptr) {}
};

void insertEnd(Node*& head, int val) {
    Node* node = new Node(val);
    if (!head) {
        node->next = node->prev = node;
        head = node;
        return;
    }
    Node* tail = head->prev;
    node->next = head;
    node->prev = tail;
    tail->next = node;
    head->prev = node;
}

void insertFront(Node*& head, int val) {
    insertEnd(head, val);
    head = head->prev;
}

void printRing(Node* head) {
    if (!head) { cout << "empty\n"; return; }
    Node* cur = head;
    do {
        cout << cur->data << " <-> ";
        cur = cur->next;
    } while (cur != head);
    cout << "(head " << head->data << ")\n";
}

void freeRing(Node*& head) {
    if (!head) return;
    Node* cur = head;
    head->prev->next = nullptr;
    while (cur) {
        Node* nxt = cur->next;
        delete cur;
        cur = nxt;
    }
    head = nullptr;
}

int main() {
    Node* head = nullptr;
    insertEnd(head, 20);
    insertEnd(head, 30);
    insertFront(head, 10);
    insertEnd(head, 40);
    printRing(head);
    cout << "Head: " << head->data << ", Tail: " << head->prev->data << "\n";
    freeRing(head);
    return 0;
}