#include <iostream>
#include <random>
#include <vector>
using namespace std;

const int MAX_LEVEL = 6;

struct SkipNode {
    int key;
    vector<SkipNode*> next;

    SkipNode(int k, int level) : key(k), next(level + 1, nullptr) {}
};

class SkipList {
    SkipNode* head;
    int level;
    mt19937 rng;

    int randomLevel() {
        int lvl = 0;
        while ((rng() & 1) && lvl < MAX_LEVEL - 1) {
            lvl++;
        }
        return lvl;
    }

public:
    SkipList() : head(new SkipNode(-1, MAX_LEVEL - 1)), level(0), rng(42) {}

    ~SkipList() {
        SkipNode* cur = head;
        while (cur) {
            SkipNode* nxt = cur->next[0];
            delete cur;
            cur = nxt;
        }
    }

    void insert(int key) {
        vector<SkipNode*> update(MAX_LEVEL, head);
        SkipNode* cur = head;
        for (int i = level; i >= 0; i--) {
            while (cur->next[i] && cur->next[i]->key < key) {
                cur = cur->next[i];
            }
            update[i] = cur;
        }

        int newLvl = randomLevel();
        if (newLvl > level) {
            level = newLvl;
        }

        SkipNode* node = new SkipNode(key, newLvl);
        for (int i = 0; i <= newLvl; i++) {
            node->next[i] = update[i]->next[i];
            update[i]->next[i] = node;
        }
    }

    bool search(int key) const {
        SkipNode* cur = head;
        for (int i = level; i >= 0; i--) {
            while (cur->next[i] && cur->next[i]->key < key) {
                cur = cur->next[i];
            }
        }
        cur = cur->next[0];
        return cur != nullptr && cur->key == key;
    }

    void display() const {
        for (int i = level; i >= 0; i--) {
            cout << "Level " << i << ": ";
            SkipNode* cur = head->next[i];
            while (cur) {
                cout << cur->key << " ";
                cur = cur->next[i];
            }
            cout << endl;
        }
    }
};

int main() {
    SkipList sl;
    vector<int> vals = {3, 6, 7, 9, 12, 19, 17, 26, 21, 25};
    for (int i = 0; i < (int)vals.size(); i++) {
        sl.insert(vals[i]);
    }

    sl.display();
    cout << "Search 19: " << (sl.search(19) ? "Found" : "Not Found") << endl;
    cout << "Search 15: " << (sl.search(15) ? "Found" : "Not Found") << endl;
    return 0;
}