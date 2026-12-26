#include <iostream>
using namespace std;

const int SIZE = 10;

struct Node {
    int key, val;
    Node* next;
};

Node* table[SIZE];

int hashFunc(int key) {
    return ((key % SIZE) + SIZE) % SIZE;
}

void put(int key, int val) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    while (temp != nullptr) {
        if (temp->key == key) {
            temp->val = val;
            cout << "Updated " << key << " -> " << val << "\n";
            return;
        }
        temp = temp->next;
    }
    table[idx] = new Node{key, val, table[idx]};
}

void get(int key) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    while (temp != nullptr) {
        if (temp->key == key) {
            cout << "get(" << key << ") = " << temp->val << "\n";
            return;
        }
        temp = temp->next;
    }
    cout << "get(" << key << ") = not found\n";
}

void removeKey(int key) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    Node* prev = nullptr;
    while (temp != nullptr) {
        if (temp->key == key) {
            if (prev == nullptr) table[idx] = temp->next;
            else prev->next = temp->next;
            delete temp;
            cout << "Removed key " << key << "\n";
            return;
        }
        prev = temp;
        temp = temp->next;
    }
    cout << "Key " << key << " not found\n";
}

void display() {
    bool empty = true;
    for (int i = 0; i < SIZE; i++) {
        if (table[i] == nullptr) continue;
        empty = false;
        cout << "[" << i << "] -> ";
        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)
            cout << "(" << temp->key << ":" << temp->val << ") ";
        cout << "\n";
    }
    if (empty) cout << "(empty map)\n";
}

int main() {
    put(10, 1);
    put(20, 2);
    put(30, 3);
    put(25, 5);
    put(20, 22);
    display();
    get(20);
    get(99);
    removeKey(30);
    removeKey(99);
    display();
    return 0;
}