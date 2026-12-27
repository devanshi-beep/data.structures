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

bool deleteNode(Node*& head, int target) {
    if (!head) return false;
    Node* cur = head;
    do {
        if (cur->data == target) {
            if (cur->next == cur) head = nullptr;
            else {
                cur->prev->next = cur->next;
                cur->next->prev = cur->prev;
                if (cur == head) head = cur->next;
            }
            delete cur;
            return true;
        }
        cur = cur->next;
    } while (cur != head);
    return false;
}

void printRing(Node* head) {
    if (!head) { cout << "empty\n"; return; }
    Node* cur = head;
    do {
        cout << cur->data << " ";
        cur = cur->next;
    } while (cur != head);
    cout << "\n";
}

int main() {
    Node* head = nullptr;
    for (int x : {10, 20, 30, 40}) insertEnd(head, x);
    cout << "Initial: "; printRing(head);
    deleteNode(head, 10);
    cout << "Delete 10 (head): "; printRing(head);
    deleteNode(head, 30);
    cout << "Delete 30 (mid): "; printRing(head);
    deleteNode(head, 40);
    deleteNode(head, 20);
    cout << "After deleting rest: "; printRing(head);
    return 0;
}