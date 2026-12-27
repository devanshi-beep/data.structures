#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}
};

void insertFront(Node*& head, int val) {
    head = new Node(val, head);
}

void deleteValue(Node*& head, int target) {
    if (!head) return;
    if (head->data == target) {
        Node* temp = head;
        head = head->next;
        delete temp;
        return;
    }
    Node* curr = head;
    while (curr->next && curr->next->data != target) {
        curr = curr->next;
    }
    if (curr->next) {
        Node* temp = curr->next;
        curr->next = temp->next;
        delete temp;
    }
}

void printList(Node* head) {
    while (head) {
        cout << head->data << (head->next ? " -> " : "");
        head = head->next;
    }
    cout << " -> null" << endl;
}

void freeList(Node*& head) {
    while (head) {
        Node* temp = head;
        head = head->next;
        delete temp;
    }
}

int main() {
    Node* head = nullptr;
    insertFront(head, 30);
    insertFront(head, 20);
    insertFront(head, 10);
    cout << "After inserts: ";
    printList(head);

    deleteValue(head, 20);
    cout << "After deleting 20: ";
    printList(head);
    freeList(head);
    return 0;
}