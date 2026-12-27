#include <iostream>
using namespace std;

struct Node {
    int id;
    Node* next;
    Node(int x) : id(x), next(nullptr) {}
};

int josephus(int n, int k) {
    Node* tail = nullptr;
    for (int i = 1; i <= n; ++i) {
        Node* node = new Node(i);
        if (!tail) {
            node->next = node;
            tail = node;
        } else {
            node->next = tail->next;
            tail->next = node;
            tail = node;
        }
    }

    Node* prev = tail;
    Node* cur = tail->next;
    cout << "Eliminated: ";
    while (cur != cur->next) {
        for (int step = 1; step < k; ++step) {
            prev = cur;
            cur = cur->next;
        }
        cout << cur->id << " ";
        prev->next = cur->next;
        delete cur;
        cur = prev->next;
    }
    cout << "\n";
    int winner = cur->id;
    delete cur;
    return winner;
}

int main() {
    int n = 7, k = 3;
    int winner = josephus(n, k);
    cout << "Winner (n=" << n << ", k=" << k << "): " << winner << "\n";
    return 0;
}