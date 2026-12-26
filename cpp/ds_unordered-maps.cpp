#include <iostream>
using namespace std;

const int SIZE = 10;

struct Node {
    int key, val;
    Node* next;
};

Node* table[SIZE];
int totalCount = 0;

int hashFunc(int key) {
    return ((key % SIZE) + SIZE) % SIZE;
}

void insert(int key, int val) {
    int idx = hashFunc(key);
    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {
        if (temp->key == key) {
            temp->val = val;
            return;
        }
    }
    table[idx] = new Node{key, val, table[idx]};
    totalCount++;
}

void findKey(int key) {
    int idx = hashFunc(key);
    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {
        if (temp->key == key) {
            cout << "find(" << key << ") = " << temp->val << "\n";
            return;
        }
    }
    cout << "find(" << key << ") = not found\n";
}

void eraseKey(int key) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    Node* prev = nullptr;
    while (temp != nullptr) {
        if (temp->key == key) {
            if (prev == nullptr) table[idx] = temp->next;
            else prev->next = temp->next;
            delete temp;
            totalCount--;
            cout << "Erased " << key << "\n";
            return;
        }
        prev = temp;
        temp = temp->next;
    }
    cout << "Key " << key << " not found\n";
}

void displayStats() {
    double load = static_cast<double>(totalCount) / SIZE;
    cout << "size=" << totalCount << ", buckets=" << SIZE << ", load=" << load << "\n";
    for (int i = 0; i < SIZE; i++) {
        if (table[i] == nullptr) continue;
        cout << "[" << i << "] -> ";
        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)
            cout << "(" << temp->key << ":" << temp->val << ") ";
        cout << "\n";
    }
}

int main() {
    insert(10, 100);
    insert(20, 200);
    insert(33, 330);
    insert(47, 470);
    insert(20, 250);
    displayStats();
    findKey(33);
    findKey(99);
    eraseKey(20);
    eraseKey(99);
    displayStats();
    return 0;
}