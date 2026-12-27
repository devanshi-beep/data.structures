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
    } else {
        Node* tail = head->prev;
        node->next = head;
        node->prev = tail;
        tail->next = node;
        head->prev = node;
    }
}

void printForward(Node* head) {
    if (!head) return;
    Node* cur = head;
    do {
        cout << cur->data << " ";
        cur = cur->next;
    } while (cur != head);
    cout << "\n";
}

void printBackward(Node* head) {
    if (!head) return;
    Node* tail = head->prev;
    Node* cur = tail;
    do {
        cout << cur->data << " ";
        cur = cur->prev;
    } while (cur != tail);
    cout << "\n";
}

void freeRing(Node*& head) {
    if (!head) return;
    head->prev->next = nullptr;
    while (head) {
        Node* nxt = head->next;
        delete head;
        head = nxt;
    }
}

int main() {
    Node* head = nullptr;
    for (int x : {10, 20, 30, 40, 50}) insertEnd(head, x);
    cout << "Forward:  "; printForward(head);
    cout << "Backward: "; printBackward(head);
    freeRing(head);
    return 0;
}