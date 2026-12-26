#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
};

Node* head = NULL;

void insertFront(int val) {
    Node* n = new Node{val, NULL};
    if (head == NULL) {
        head = n;
        n->next = head;
        return;
    }
    Node* temp = head;
    while (temp->next != head) temp = temp->next;
    n->next = head;
    temp->next = n;
    head = n;
}

void insertBack(int val) {
    Node* n = new Node{val, NULL};
    if (head == NULL) {
        head = n;
        n->next = head;
        return;
    }
    Node* temp = head;
    while (temp->next != head) temp = temp->next;
    temp->next = n;
    n->next = head;
}

void deleteVal(int val) {
    if (head == NULL) {
        cout << "List is empty" << endl;
        return;
    }
    Node* prev = head;
    while (prev->next != head) prev = prev->next;
    Node* cur = head;
    do {
        if (cur->data == val) {
            if (cur->next == cur) head = NULL;
            else {
                prev->next = cur->next;
                if (cur == head) head = cur->next;
            }
            delete cur;
            cout << "Deleted: " << val << endl;
            return;
        }
        prev = cur;
        cur = cur->next;
    } while (cur != head);
    cout << "Not found: " << val << endl;
}

int search(int val) {
    if (head == NULL) return -1;
    Node* temp = head;
    int pos = 1;
    do {
        if (temp->data == val) return pos;
        temp = temp->next;
        pos++;
    } while (temp != head);
    return -1;
}

void display() {
    if (head == NULL) {
        cout << "List is empty" << endl;
        return;
    }
    Node* temp = head;
    do {
        cout << temp->data << " -> ";
        temp = temp->next;
    } while (temp != head);
    cout << "(head)" << endl;
}

int main() {
    insertBack(10); insertBack(20); insertBack(30);
    insertFront(5);
    display();
    cout << "Search 20: pos " << search(20) << endl;
    cout << "Search 99: pos " << search(99) << endl;
    deleteVal(5); deleteVal(30);
    display();
    deleteVal(99); deleteVal(20); deleteVal(10); deleteVal(10);
    display();
    return 0;
}