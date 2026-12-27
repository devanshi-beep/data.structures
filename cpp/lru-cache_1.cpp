#include <iostream>
#include <unordered_map>
using namespace std;

struct Node {
    int key, val;
    Node* prev;
    Node* next;
    Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {}
};

class LRUCache {
    int cap;
    Node* head;
    Node* tail;
    unordered_map<int, Node*> mp;

    void unlink(Node* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }

    void addFront(Node* node) {
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }

public:
    LRUCache(int capacity) : cap(capacity) {
        head = new Node(-1, -1);
        tail = new Node(-1, -1);
        head->next = tail;
        tail->prev = head;
    }

    ~LRUCache() {
        Node* cur = head;
        while (cur) {
            Node* nxt = cur->next;
            delete cur;
            cur = nxt;
        }
    }

    int get(int key) {
        unordered_map<int, Node*>::iterator it = mp.find(key);
        if (it == mp.end()) return -1;
        Node* node = it->second;
        unlink(node);
        addFront(node);
        return node->val;
    }

    void put(int key, int val) {
        unordered_map<int, Node*>::iterator it = mp.find(key);
        if (it != mp.end()) {
            Node* node = it->second;
            node->val = val;
            unlink(node);
            addFront(node);
            return;
        }
        if ((int)mp.size() == cap) {
            Node* lru = tail->prev;
            unlink(lru);
            mp.erase(lru->key);
            delete lru;
        }
        Node* node = new Node(key, val);
        addFront(node);
        mp[key] = node;
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 10);
    cache.put(2, 20);
    cout << "get(1) = " << cache.get(1) << endl;
    cache.put(3, 30); // evicts key 2
    cout << "get(2) = " << cache.get(2) << endl;
    cache.put(4, 40); // evicts key 1
    cout << "get(1) = " << cache.get(1) << endl;
    cout << "get(3) = " << cache.get(3) << endl;
    cout << "get(4) = " << cache.get(4) << endl;
    return 0;
}