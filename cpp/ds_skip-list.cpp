#include <iostream>
#include <random>
using namespace std;

const int MAX_LVL = 4;
mt19937 rng(42);  // fixed seed for reproducible levels

struct Node {
    int key, val;
    Node* next[MAX_LVL];
    Node(int k, int v) {
        key = k;
        val = v;
        for (int i = 0; i < MAX_LVL; i++) next[i] = nullptr;
    }
};

Node* head = new Node(-1, -1);
int curLvl = 0;

int randomLevel() {
    int lvl = 0;
    while ((rng() % 2) && lvl + 1 < MAX_LVL) lvl++;
    return lvl;
}

Node* search(int key) {
    Node* cur = head;
    for (int i = curLvl; i >= 0; i--) {
        while (cur->next[i] && cur->next[i]->key < key)
            cur = cur->next[i];
    }
    cur = cur->next[0];
    if (cur && cur->key == key) return cur;
    return nullptr;
}

void insert(int key, int val) {
    Node* update[MAX_LVL];
    Node* cur = head;
    for (int i = curLvl; i >= 0; i--) {
        while (cur->next[i] && cur->next[i]->key < key)
            cur = cur->next[i];
        update[i] = cur;
    }
    cur = cur->next[0];
    if (cur && cur->key == key) {
        cur->val = val;  // update existing key
        return;
    }
    int lvl = randomLevel();
    if (lvl > curLvl) {
        for (int i = curLvl + 1; i <= lvl; i++) update[i] = head;
        curLvl = lvl;
    }
    Node* node = new Node(key, val);
    for (int i = 0; i <= lvl; i++) {
        node->next[i] = update[i]->next[i];
        update[i]->next[i] = node;
    }
}

void removeKey(int key) {
    Node* update[MAX_LVL];
    Node* cur = head;
    for (int i = curLvl; i >= 0; i--) {
        while (cur->next[i] && cur->next[i]->key < key)
            cur = cur->next[i];
        update[i] = cur;
    }
    cur = cur->next[0];
    if (!cur || cur->key != key) return;

    for (int i = 0; i <= curLvl; i++) {
        if (update[i]->next[i] != cur) break;
        update[i]->next[i] = cur->next[i];
    }
    delete cur;
    while (curLvl > 0 && !head->next[curLvl]) curLvl--;
}

void display() {
    for (int i = curLvl; i >= 0; i--) {
        cout << "L" << i << ": ";
        Node* cur = head->next[i];
        while (cur) {
            cout << cur->key << ":" << cur->val;
            if (cur->next[i]) cout << " -> ";
            cur = cur->next[i];
        }
        cout << "\n";
    }
}

int main() {
    insert(10, 100); insert(20, 200); insert(30, 300);
    insert(40, 400); insert(50, 500);
    display();

    Node* f = search(30);
    cout << "search(30): " << (f ? to_string(f->val) : "not found") << "\n";
    cout << "search(99): " << (search(99) ? "found" : "not found") << "\n";

    insert(30, 350);  // update
    removeKey(20);
    cout << "\nAfter update(30->350) and remove(20):\n";
    display();
    return 0;
}