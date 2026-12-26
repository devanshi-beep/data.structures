#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
};

Node* createNode(int val) {
    Node* n = new Node;
    n->data = val;
    n->prev = nullptr;
    n->next = nullptr;
    return n;
}

void displayForward(Node* head) {
    for (Node* c = head; c; c = c->next) cout << c->data << " <-> ";
    cout << "NULL\n";
}

void displayBackward(Node* head) {
    if (!head) { cout << "NULL\n"; return; }
    Node* tail = head;
    while (tail->next) tail = tail->next;
    for (Node* c = tail; c; c = c->prev) cout << c->data << " <-> ";
    cout << "NULL\n";
}

void insertBegin(Node* &head, int val) {
    Node* n = createNode(val);
    n->next = head;
    if (head) head->prev = n;
    head = n;
}

void insertEnd(Node* &head, int val) {
    if (!head) { insertBegin(head, val); return; }
    Node* curr = head;
    while (curr->next) curr = curr->next;
    Node* n = createNode(val);
    curr->next = n;
    n->prev = curr;
}

void insertAtPos(Node* &head, int pos, int val) {
    if (pos <= 1) { insertBegin(head, val); return; }
    Node* curr = head;
    for (int i = 1; i < pos - 1 && curr; i++) curr = curr->next;
    if (!curr) { cout << "Invalid position\n"; return; }
    Node* n = createNode(val);
    n->next = curr->next;
    n->prev = curr;
    if (curr->next) curr->next->prev = n;
    curr->next = n;
}

void deleteBegin(Node* &head) {
    if (!head) return;
    Node* temp = head;
    head = head->next;
    if (head) head->prev = nullptr;
    delete temp;
}

void deleteEnd(Node* &head) {
    if (!head) return;
    if (!head->next) { delete head; head = nullptr; return; }
    Node* curr = head;
    while (curr->next) curr = curr->next;
    curr->prev->next = nullptr;
    delete curr;
}

void deleteAtPos(Node* &head, int pos) {
    if (!head || pos < 1) { cout << "Invalid position\n"; return; }
    if (pos == 1) { deleteBegin(head); return; }
    Node* curr = head;
    for (int i = 1; i < pos && curr; i++) curr = curr->next;
    if (!curr) { cout << "Invalid position\n"; return; }
    curr->prev->next = curr->next;
    if (curr->next) curr->next->prev = curr->prev;
    delete curr;
}

int search(Node* head, int key) {
    int pos = 1;
    for (Node* c = head; c; c = c->next, pos++) if (c->data == key) return pos;
    return -1;
}

void update(Node* head, int pos, int val) {
    Node* c = head;
    for (int i = 1; i < pos && c; i++) c = c->next;
    if (!c || pos < 1) { cout << "Invalid position\n"; return; }
    c->data = val;
}

void freeList(Node* &head) {
    while (head) deleteBegin(head);
}

int main() {
    Node* head = nullptr;
    for (int x = 10; x <= 50; x += 10) insertEnd(head, x);
    cout << "Forward: "; displayForward(head);

    insertBegin(head, 5);
    insertAtPos(head, 3, 15);
    cout << "After inserts: "; displayForward(head);
    cout << "Search 40 -> pos " << search(head, 40) << "\n";
    update(head, 4, 25);
    deleteBegin(head);
    deleteEnd(head);
    deleteAtPos(head, 2);

    cout << "Final Forward: "; displayForward(head);
    cout << "Final Backward: "; displayBackward(head);
    freeList(head);
    return 0;
}