#include <iostream>
using namespace std;

const int SIZE = 10;

struct Node {
    int key;
    Node* next;
};

Node* table[SIZE];
int totalCount = 0;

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
    totalCount++;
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
    cout << key << " not found\n";
}

void update(int oldKey, int newKey) {
    if (!contains(oldKey) || (oldKey != newKey && contains(newKey))) {
        cout << "Cannot update " << oldKey << " -> " << newKey << "\n";
        return;
    }
    eraseKey(oldKey);
    insert(newKey);
}

void displayStats() {
    double load = static_cast<double>(totalCount) / SIZE;
    cout << "size=" << totalCount << ", buckets=" << SIZE << ", load=" << load << "\n";
    for (int i = 0; i < SIZE; i++) {
        if (table[i] == nullptr) continue;
        cout << "[" << i << "] -> ";
        for (Node* temp = table[i]; temp != nullptr; temp = temp->next)
            cout << temp->key << " ";
        cout << "\n";
    }
}

int main() {
    insert(10);
    insert(20);
    insert(32);
    insert(45);
    insert(20);
    displayStats();
    cout << "contains(32): " << (contains(32) ? "Yes" : "No") << "\n";
    cout << "contains(99): " << (contains(99) ? "Yes" : "No") << "\n";
    update(32, 37);
    eraseKey(10);
    eraseKey(99);
    displayStats();
    return 0;
}