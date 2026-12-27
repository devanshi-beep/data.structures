#include <iostream>
#include <utility>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
    Node(int val) : data(val), prev(nullptr), next(nullptr) {}
};

void reverseDLL(Node*& head, Node*& tail) {
    Node* curr = head;
    while (curr) {
        swap(curr->prev, curr->next);
        curr = curr->prev;
    }
    swap(head, tail);
}

void printForward(Node* head) {
    for (Node* curr = head; curr; curr = curr->next) {
        cout << curr->data << (curr->next ? " <-> " : "");
    }
    cout << endl;
}

int main() {
    Node* n1 = new Node(1);
    Node* n2 = new Node(2);
    Node* n3 = new Node(3);
    Node* n4 = new Node(4);
    n1->next = n2; n2->prev = n1;
    n2->next = n3; n3->prev = n2;
    n3->next = n4; n4->prev = n3;
    Node* head = n1;
    Node* tail = n4;

    cout << "Original: ";
    printForward(head);
    reverseDLL(head, tail);
    cout << "Reversed: ";
    printForward(head);

    while (head) {
        Node* temp = head;
        head = head->next;
        delete temp;
    }
    return 0;
}