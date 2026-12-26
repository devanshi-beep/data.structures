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

void insert(int key, int val) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    while (temp != nullptr) {
        if (temp->key == key) {
            cout << "Duplicate key " << key << " rejected\n";
            return;
        }
        temp = temp->next;
    }
    Node* newNode = new Node{key, val, table[idx]};
    table[idx] = newNode;
}

void search(int key) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    while (temp != nullptr) {
        if (temp->key == key) {
            cout << "Found " << key << " -> " << temp->val << "\n";
            return;
        }
        temp = temp->next;
    }
    cout << "Key " << key << " not found\n";
}

void update(int key, int newVal) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    while (temp != nullptr) {
        if (temp->key == key) {
            temp->val = newVal;
            cout << "Updated " << key << " -> " << newVal << "\n";
            return;
        }
        temp = temp->next;
    }
    cout << "Key " << key << " not found\n";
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
            cout << "Deleted key " << key << "\n";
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
        Node* temp = table[i];
        while (temp != nullptr) {
            cout << "(" << temp->key << ":" << temp->val << ") ";
            temp = temp->next;
        }
        cout << "\n";
    }
    if (empty) cout << "(empty table)\n";
}

int main() {
    insert(12, 100);
    insert(22, 200);
    insert(32, 300);
    insert(15, 150);
    insert(22, 999);
    display();
    search(22);
    search(99);
    update(32, 350);
    removeKey(22);
    removeKey(99);
    display();
    return 0;
}