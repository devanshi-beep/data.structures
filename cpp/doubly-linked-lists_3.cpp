#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* prev;
    Node* next;
    Node(int val) : data(val), prev(nullptr), next(nullptr) {}
};

int searchDLL(Node* head, int target) {
    int index = 0;
    for (Node* curr = head; curr; curr = curr->next, index++) {
        if (curr->data == target) {
            return index;
        }
    }
    return -1;
}

void displayBothWays(Node* head, Node* tail) {
    cout << "Forward:  ";
    for (Node* curr = head; curr; curr = curr->next) {
        cout << curr->data << (curr->next ? " -> " : "");
    }
    cout << endl;
    cout << "Backward: ";
    for (Node* curr = tail; curr; curr = curr->prev) {
        cout << curr->data << (curr->prev ? " -> " : "");
    }
    cout << endl;
}

int main() {
    Node* n1 = new Node(15);
    Node* n2 = new Node(25);
    Node* n3 = new Node(35);
    n1->next = n2; n2->prev = n1;
    n2->next = n3; n3->prev = n2;

    displayBothWays(n1, n3);
    cout << "Index of 25: " << searchDLL(n1, 25) << endl;
    cout << "Index of 99: " << searchDLL(n1, 99) << endl;

    delete n1; delete n2; delete n3;
    return 0;
}