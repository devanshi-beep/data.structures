#include <iostream>
using namespace std;

struct Node {
    int key, freq;
    Node* next;
};

Node* head = nullptr;

void insert(int key) {
    Node* temp = head;
    Node* prev = nullptr;
    while (temp != nullptr && temp->key < key) {
        prev = temp;
        temp = temp->next;
    }
    if (temp != nullptr && temp->key == key) {
        temp->freq++;
        return;
    }
    Node* newNode = new Node{key, 1, temp};
    if (prev == nullptr) head = newNode;
    else prev->next = newNode;
}

int countKey(int key) {
    for (Node* temp = head; temp != nullptr; temp = temp->next)
        if (temp->key == key) return temp->freq;
    return 0;
}

bool deleteOne(int key) {
    Node* temp = head;
    Node* prev = nullptr;
    while (temp != nullptr && temp->key < key) {
        prev = temp;
        temp = temp->next;
    }
    if (temp == nullptr || temp->key != key) {
        cout << key << " not found\n";
        return false;
    }
    if (temp->freq > 1) {
        temp->freq--;
    } else {
        if (prev == nullptr) head = temp->next;
        else prev->next = temp->next;
        delete temp;
    }
    return true;
}

void deleteAll(int key) {
    Node* temp = head;
    Node* prev = nullptr;
    while (temp != nullptr && temp->key < key) {
        prev = temp;
        temp = temp->next;
    }
    if (temp == nullptr || temp->key != key) {
        cout << key << " not found\n";
        return;
    }
    cout << "Deleted all " << temp->freq << " copies of " << key << "\n";
    if (prev == nullptr) head = temp->next;
    else prev->next = temp->next;
    delete temp;
}

void updateOne(int oldVal, int newVal) {
    if (deleteOne(oldVal)) insert(newVal);
}

void display() {
    if (head == nullptr) {
        cout << "(empty multiset)\n";
        return;
    }
    cout << "{ ";
    for (Node* temp = head; temp != nullptr; temp = temp->next)
        for (int i = 0; i < temp->freq; i++) cout << temp->key << " ";
    cout << "}\n";
}

int main() {
    insert(30);
    insert(10);
    insert(20);
    insert(20);
    insert(20);
    display();
    cout << "count(20) = " << countKey(20) << ", count(99) = " << countKey(99) << "\n";
    updateOne(30, 35);
    deleteOne(20);
    display();
    deleteAll(20);
    deleteOne(99);
    display();
    return 0;
}