#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val) : data(val), next(nullptr) {}
};

void pushBack(Node*& tail, int val) {
    Node* node = new Node(val);
    if (!tail) {
        node->next = node;
        tail = node;
    } else {
        node->next = tail->next;
        tail->next = node;
        tail = node;
    }
}

bool deleteByValue(Node*& tail, int target) {
    if (!tail) return false;
    Node* prev = tail;
    Node* cur = tail->next;
    Node* head = tail->next;
    do {
        if (cur->data == target) {
            if (cur == prev) tail = nullptr;
            else {
                prev->next = cur->next;
                if (cur == tail) tail = prev;
            }
            delete cur;
            return true;
        }
        prev = cur;
        cur = cur->next;
    } while (cur != head);
    return false;
}

void printRing(Node* tail) {
    if (!tail) { cout << "empty\n"; return; }
    Node* cur = tail->next;
    do {
        cout << cur->data << " ";
        cur = cur->next;
    } while (cur != tail->next);
    cout << "\n";
}

int main() {
    Node* tail = nullptr;
    for (int x : {10, 20, 30, 40}) pushBack(tail, x);
    cout << "Initial: "; printRing(tail);
    deleteByValue(tail, 10);
    cout << "Delete 10 (head): "; printRing(tail);
    deleteByValue(tail, 40);
    cout << "Delete 40 (tail): "; printRing(tail);
    deleteByValue(tail, 20);
    deleteByValue(tail, 30);
    cout << "After deleting rest: "; printRing(tail);
    return 0;
}