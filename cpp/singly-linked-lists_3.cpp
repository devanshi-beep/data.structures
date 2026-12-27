#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
    Node(int val, Node* nxt = nullptr) : data(val), next(nxt) {}
};

bool hasCycle(Node* head) {
    Node* slow = head;
    Node* fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            return true;
        }
    }
    return false;
}

int main() {
    Node* n1 = new Node(10);
    Node* n2 = new Node(20);
    Node* n3 = new Node(30);
    Node* n4 = new Node(40);
    n1->next = n2;
    n2->next = n3;
    n3->next = n4;

    cout << "Cycle before link: " << (hasCycle(n1) ? "Yes" : "No") << endl;
    n4->next = n2;
    cout << "Cycle after link:  " << (hasCycle(n1) ? "Yes" : "No") << endl;

    n4->next = nullptr;
    delete n1;
    delete n2;
    delete n3;
    delete n4;
    return 0;
}