#include <iostream>
#include <unordered_map>
using namespace std;

struct Node {
    int key, val;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}
};

int cap = 3;
unordered_map<int, Node*> mp;
Node* head = new Node(-1, -1);  // dummy MRU sentinel
Node* tail = new Node(-1, -1);  // dummy LRU sentinel

void unlink(Node* node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

void pushFront(Node* node) {
    node->next = head->next;
    node->prev = head;
    head->next->prev = node;
    head->next = node;
}

int get(int key) {
    if (!mp.count(key)) return -1;
    Node* node = mp[key];
    unlink(node);
    pushFront(node);  // mark as most recently used
    return node->val;
}

void put(int key, int val) {
    if (mp.count(key)) {
        Node* node = mp[key];
        node->val = val;
        unlink(node);
        pushFront(node);
        return;
    }
    if ((int)mp.size() == cap) {
        Node* lru = tail->prev;
        unlink(lru);
        mp.erase(lru->key);
        delete lru;
    }
    Node* node = new Node(key, val);
    mp[key] = node;
    pushFront(node);
}

void eraseKey(int key) {
    if (!mp.count(key)) return;
    Node* node = mp[key];
    unlink(node);
    mp.erase(key);
    delete node;
}

void display() {
    cout << "LRU [MRU -> LRU]: ";
    Node* cur = head->next;
    while (cur != tail) {
        cout << "(" << cur->key << ":" << cur->val << ")";
        if (cur->next != tail) cout << " <-> ";
        cur = cur->next;
    }
    cout << "\n";
}

int main() {
    head->next = tail;
    tail->prev = head;

    put(10, 100); put(20, 200); put(30, 300);
    display();

    cout << "get(10) = " << get(10) << "\n";
    display();

    put(40, 400);  // evicts 20 (LRU)
    cout << "After put(40, 400):\n";
    display();

    eraseKey(10);
    cout << "After erase(10):\n";
    display();
    return 0;
}