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
        if (newLvl > level) level = newLvl;

        SkipNode* node = new SkipNode(key, newLvl);
        for (int i = 0; i <= newLvl; i++) {
            node->next[i] = update[i]->next[i];
            update[i]->next[i] = node;
        }
    }

    bool erase(int key) {
        vector<SkipNode*> update(MAX_LEVEL, nullptr);
        SkipNode* cur = head;
        for (int i = level; i >= 0; i--) {
            while (cur->next[i] && cur->next[i]->key < key) {
                cur = cur->next[i];
            }
            update[i] = cur;
        }

        SkipNode* target = cur->next[0];
        if (!target || target->key != key) return false;

        for (int i = 0; i <= level; i++) {
            if (update[i]->next[i] != target) break;
            update[i]->next[i] = target->next[i];
        }
        delete target;

        while (level > 0 && head->next[level] == nullptr) {
            level--;
        }
        return true;
    }

    void printBase() const {
        SkipNode* cur = head->next[0];
        while (cur) {
            cout << cur->key << " ";
            cur = cur->next[0];
        }
        cout << endl;
    }
};

int main() {
    SkipList sl;
    vector<int> vals = {3, 6, 7, 9, 12, 17, 19, 25};
    for (int i = 0; i < (int)vals.size(); i++) sl.insert(vals[i]);

    cout << "Before delete: ";
    sl.printBase();

    cout << "Erase 12: " << (sl.erase(12) ? "Deleted" : "Missing") << endl;
    cout << "Erase 99: " << (sl.erase(99) ? "Deleted" : "Missing") << endl;
    cout << "Erase 3:  " << (sl.erase(3) ? "Deleted" : "Missing") << endl;

    cout << "After delete:  ";
    sl.printBase();
    return 0;
}