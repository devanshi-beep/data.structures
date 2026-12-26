#include <iostream>
#include <unordered_map>
using namespace std;

struct Node {
    int key, val, freq;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), val(v), freq(1), prev(nullptr), next(nullptr) {}
};

struct FreqList {
    Node* head;
    Node* tail;
    int size = 0;
    FreqList() {
        head = new Node(-1, -1);
        tail = new Node(-1, -1);
        head->next = tail;
        tail->prev = head;
    }
    void pushFront(Node* x) {
        x->next = head->next;
        x->prev = head;
        head->next->prev = x;
        head->next = x;
        size++;
    }
    void unlink(Node* x) {
        x->prev->next = x->next;
        x->next->prev = x->prev;
        size--;
    }
};

int cap = 3;
int minFreq = 0;
unordered_map<int, Node*> nodes;
unordered_map<int, FreqList*> freqs;

FreqList* getList(int f) {
    if (!freqs.count(f)) freqs[f] = new FreqList();
    return freqs[f];
}

void promote(Node* x) {
    int f = x->freq;
    freqs[f]->unlink(x);
    if (f == minFreq && freqs[f]->size == 0) minFreq++;
    x->freq++;
    getList(x->freq)->pushFront(x);
}

int get(int key) {
    if (!nodes.count(key)) return -1;
    promote(nodes[key]);
    return nodes[key]->val;
}

void put(int key, int val) {
    if (cap == 0) return;
    if (nodes.count(key)) {
        nodes[key]->val = val;
        promote(nodes[key]);
        return;
    }
    if ((int)nodes.size() == cap) {
        FreqList* fl = freqs[minFreq];
        Node* victim = fl->tail->prev;  // LRU tie-break inside minFreq
        fl->unlink(victim);
        nodes.erase(victim->key);
        delete victim;
    }
    Node* x = new Node(key, val);
    nodes[key] = x;
    minFreq = 1;
    getList(1)->pushFront(x);
}

void eraseKey(int key) {
    if (!nodes.count(key)) return;
    Node* x = nodes[key];
    freqs[x->freq]->unlink(x);
    nodes.erase(key);
    delete x;
    if (nodes.empty()) minFreq = 0;
    else while (!freqs.count(minFreq) || freqs[minFreq]->size == 0) minFreq++;
}

void display() {
    cout << "LFU (minFreq=" << minFreq << "):\n";
    for (int f = 1; f <= 5; f++) {
        if (!freqs.count(f) || freqs[f]->size == 0) continue;
        cout << "  freq=" << f << ": ";
        Node* cur = freqs[f]->head->next;
        while (cur != freqs[f]->tail) {
            cout << "(" << cur->key << ":" << cur->val << ") ";
            cur = cur->next;
        }
        cout << "\n";
    }
}

int main() {
    put(10, 100); put(20, 200); put(30, 300);
    display();

    cout << "get(10) = " << get(10) << "\n";
    cout << "get(10) = " << get(10) << "\n";
    cout << "get(20) = " << get(20) << "\n";
    display();

    put(40, 400);  // evicts 30 (freq=1)
    cout << "After put(40, 400):\n";
    display();

    eraseKey(20);
    cout << "After erase(20):\n";
    display();
    return 0;
}