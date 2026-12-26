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
    Node* newNode = new Node{key, val, nullptr};
    if (table[idx] == nullptr) {
        table[idx] = newNode;
        return;
    }
    Node* temp = table[idx];
    while (temp->next != nullptr) temp = temp->next;
    temp->next = newNode;
}

void search(int key) {
    int idx = hashFunc(key);
    bool found = false;
    cout << "search(" << key << "): ";
    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {
        if (temp->key == key) {
            cout << temp->val << " ";
            found = true;
        }
    }
    if (!found) cout << "not found";
    cout << "\n";
}

void updateOne(int key, int oldVal, int newVal) {
    int idx = hashFunc(key);
    for (Node* temp = table[idx]; temp != nullptr; temp = temp->next) {
        if (temp->key == key && temp->val == oldVal) {
            temp->val = newVal;
            cout << "Updated (" << key << ":" << oldVal << ") -> " << newVal << "\n";
            return;
        }
    }
    cout << "Pair (" << key << ":" << oldVal << ") not found\n";
}

void deleteOne(int key, int val) {
    int idx = hashFunc(key);
    Node* temp = table[idx];
    Node* prev = nullptr;
    while (temp != nullptr) {
        if (temp->key == key && temp->val == val) {
            if (prev == nullptr) table[idx] = temp->next;
            else prev->next = temp->next;
            delete temp;
            cout << "Deleted (" << key << ":" << val << ")\n";
            return;
        }
        prev = temp;
        temp = temp->next;
    }
    cout << "Pair (" << key << ":" << val << ") not found\n";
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
    if (empty) cout << "(empty multimap)\n";
}

int main() {
    insert(10, 100);
    insert(20, 200);
    insert(20, 205);
    insert(32, 300);
    display();
    search(20);
    search(99);
    updateOne(20, 205, 250);
    deleteOne(20, 200);
    deleteOne(99, 1);
    display();
    return 0;
}