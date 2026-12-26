#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
};

Node* head = NULL;

void insertFront(int val) {
    Node* n = new Node{val, NULL, NULL};
    if (head == NULL) {
        n->prev = n->next = n;
        head = n;
        return;
    }
    Node* tail = head->prev;
    n->next = head;
    n->prev = tail;
    tail->next = head->prev = n;
    head = n;
}

void insertBack(int val) {
    Node* n = new Node{val, NULL, NULL};
    if (head == NULL) {
        n->prev = n->next = n;
        head = n;
        return;
    }
    Node* tail = head->prev;
    n->next = head;
    n->prev = tail;
    tail->next = head->prev = n;
}

void deleteVal(int val) {
    if (head == NULL) {
        cout << "List is empty" << endl;
        return;
    }
    Node* cur = head;
    do {
        if (cur->data == val) {
            if (cur->next == cur) head = NULL;
            else {
                cur->prev->next = cur->next;
                cur->next->prev = cur->prev;
                if (cur == head) head = cur->next;
            }
            delete cur;
            cout << "Deleted: " << val << endl;
            return;
        }
        cur = cur->next;
    } while (cur != head);
    cout << "Not found: " << val << endl;
}

void displayForward() {
    if (head == NULL) {
        cout << "List is empty" << endl;
        return;
    }
    Node* temp = head;
    cout << "Forward:  ";
    do {
        cout << temp->data << " <-> ";
        temp = temp->next;
    } while (temp != head);
    cout << "(head)" << endl;
}

void displayBackward() {
    if (head == NULL) return;
    Node* temp = head->prev;
    cout << "Backward: ";
    do {
        cout << temp->data << " <-> ";
        temp = temp->prev;
    } while (temp != head->prev);
    cout << "(tail)" << endl;
}

int main() {
    insertBack(10); insertBack(20); insertBack(30);
    insertFront(5);
    displayForward();
    displayBackward();
    deleteVal(5); deleteVal(30); deleteVal(99);
    displayForward();
    displayBackward();
    deleteVal(20); deleteVal(10); deleteVal(10);
    displayForward();
    return 0;
}