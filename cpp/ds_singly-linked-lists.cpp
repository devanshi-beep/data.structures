#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
};

Node* createNode(int val) {
    Node* n = new Node;
    n->data = val;
    n->next = nullptr;
    return n;
}

void display(Node* head) {
    if (!head) { cout << "List is empty\n"; return; }
    for (Node* curr = head; curr; curr = curr->next) cout << curr->data << " -> ";
    cout << "NULL\n";
}

void insertBegin(Node* &head, int val) {
    Node* n = createNode(val);
    n->next = head;
    head = n;
}

void insertEnd(Node* &head, int val) {
    Node* n = createNode(val);
    if (!head) { head = n; return; }
    Node* curr = head;
    while (curr->next) curr = curr->next;
    curr->next = n;
}

void insertAtPos(Node* &head, int pos, int val) {
    if (pos <= 1) { insertBegin(head, val); return; }
    Node* curr = head;
    for (int i = 1; i < pos - 1 && curr; i++) curr = curr->next;
    if (!curr) { cout << "Invalid position\n"; return; }
    Node* n = createNode(val);
    n->next = curr->next;
    curr->next = n;
}

void deleteBegin(Node* &head) {
    if (!head) { cout << "List is empty\n"; return; }
    Node* temp = head;
    head = head->next;
    delete temp;
}

void deleteEnd(Node* &head) {
    if (!head) { cout << "List is empty\n"; return; }
    if (!head->next) { delete head; head = nullptr; return; }
    Node* curr = head;
    while (curr->next->next) curr = curr->next;
    delete curr->next;
    curr->next = nullptr;
}

void deleteAtPos(Node* &head, int pos) {
    if (!head || pos < 1) { cout << "Invalid position\n"; return; }
    if (pos == 1) { deleteBegin(head); return; }
    Node* curr = head;
    for (int i = 1; i < pos - 1 && curr->next; i++) curr = curr->next;
    if (!curr->next) { cout << "Invalid position\n"; return; }
    Node* temp = curr->next;
    curr->next = temp->next;
    delete temp;
}

int search(Node* head, int key) {
    int pos = 1;
    for (Node* curr = head; curr; curr = curr->next, pos++) {
        if (curr->data == key) return pos;
    }
    return -1;
}

void update(Node* head, int pos, int val) {
    Node* curr = head;
    for (int i = 1; i < pos && curr; i++) curr = curr->next;
    if (!curr || pos < 1) { cout << "Invalid position\n"; return; }
    curr->data = val;
}

void freeList(Node* &head) {
    while (head) deleteBegin(head);
}

int main() {
    Node* head = nullptr;
    for (int x = 10; x <= 50; x += 10) insertEnd(head, x);
    cout << "Initial: "; display(head);

    insertBegin(head, 5);
    insertAtPos(head, 3, 15);
    cout << "After inserts (5 at head, 15 at pos 3): "; display(head);

    cout << "Search 30 -> pos " << search(head, 30) << "\n";
    update(head, 4, 25);
    cout << "After update pos 4 to 25: "; display(head);

    deleteBegin(head);
    deleteEnd(head);
    deleteAtPos(head, 2);
    cout << "After deletes (begin, end, pos 2): "; display(head);

    freeList(head);
    return 0;
}