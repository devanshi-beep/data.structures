#include <iostream>
using namespace std;

const int SIZE = 10;

struct Node {
    int key;
    Node* next;
};

Node* table[SIZE];

int hashFunc(int key) {
    return ((key % SIZE) + SIZE) % SIZE;
}

bool contains(int key) {
    int idx = hashFunc(key);
    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next)
        if (temp->key == key) return true;
    return false;
}

void insert(int key) {
    if (contains(key)) {
        cout << "Duplicate " << key << " rejected\n";
        return;
    }
    int idx = hashFunc(key);
    table[idx] = new Node{key, table[idx]};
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
            cout << "Deleted " << key << "\n";
            return;
        }
        prev = temp;
        temp = temp->next;
    }
    cout << key << " not found\n";
}

void update(int oldKey, int newKey) {
    if (!contains(oldKey)) {
        cout << oldKey << " not found\n";
        return;
    }
    if (oldKey != newKey && contains(newKey)) {
        cout << newKey << " already exists\n";
        return;
    }
    removeKey(oldKey);
    insert(newKey);
}

void display() {
    bool empty = true;
    for (int i = 0; i < SIZE; i++) {
        if (table[i] == nullptr) continue;
        empty = false;
        cout << "[" << i << "] -> ";
        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)
            cout << temp->key << " ";
        cout << "\n";
    }
    if (empty) cout << "(empty set)\n";
}

int main() {
    insert(10);
    insert(20);
    insert(35);
    insert(20);
    display();
    cout << "contains(35): " << (contains(35) ? "Yes" : "No") << "\n";
    cout << "contains(99): " << (contains(99) ? "Yes" : "No") << "\n";
    update(35, 37);
    removeKey(10);
    removeKey(99);
    display();
    return 0;
}