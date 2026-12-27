#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(nullptr) {}
};

void insertFront(Node*& tail, int val) {
    Node* node = new Node(val);
    if (!tail) {
        node->next = node;
        tail = node;
        return;
    }
    node->next = tail->next;
    tail->next = node;
}

void insertBack(Node*& tail, int val) {
    insertFront(tail, val);
    tail = tail->next;
}

void printRing(Node* tail) {
    if (!tail) { cout << "empty\n"; return; }
    Node* head = tail->next;
    Node* cur = head;
    do {
        cout << cur->data << " -> ";
        cur = cur->next;
    } while (cur != head);
    cout << "(back to " << head->data << ")\n";
}

void freeRing(Node*& tail) {
    if (!tail) return;
    Node* cur = tail->next;
    tail->next = nullptr;
    while (cur) {
        Node* nxt = cur->next;
        delete cur;
        cur = nxt;
    }
    tail = nullptr;
}

int main() {
    Node* tail = nullptr;
    insertBack(tail, 20);
    insertBack(tail, 30);
    insertFront(tail, 10);
    insertBack(tail, 40);
    printRing(tail);
    cout << "Head: " << tail->next->data << ", Tail: " << tail->data << "\n";
    freeRing(tail);
    return 0;
}