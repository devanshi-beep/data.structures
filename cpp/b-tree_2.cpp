#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct BTreeNode {
    bool leaf;
    vector<int> keys;
    vector<BTreeNode*> child;

    BTreeNode(bool isLeaf) : leaf(isLeaf) {}
};

class BTree {
    BTreeNode* root;
    int t;

    void splitChild(BTreeNode* parent, int idx) {
        BTreeNode* full = parent->child[idx];
        BTreeNode* right = new BTreeNode(full->leaf);

        int midKey = full->keys[t - 1];
        cout << "  [Split] Promoting middle key " << midKey << endl;

        for (int j = 0; j < t - 1; j++) {
            right->keys.push_back(full->keys[j + t]);
        }
        full->keys.resize(t - 1);

        if (!full->leaf) {
            for (int j = 0; j < t; j++) {
                right->child.push_back(full->child[j + t]);
            }
            full->child.resize(t);
        }

        parent->keys.insert(parent->keys.begin() + idx, midKey);
        parent->child.insert(parent->child.begin() + idx + 1, right);
    }

    void insertNonFull(BTreeNode* node, int k) {
        int i = (int)node->keys.size() - 1;
        if (node->leaf) {
            node->keys.push_back(0);
            while (i >= 0 && k < node->keys[i]) {
                node->keys[i + 1] = node->keys[i];
                i--;
            }
            node->keys[i + 1] = k;
        } else {
            while (i >= 0 && k < node->keys[i]) i--;
            i++;
            if ((int)node->child[i]->keys.size() == 2 * t - 1) {
                splitChild(node, i);
                if (k > node->keys[i]) i++;
            }
            insertNonFull(node->child[i], k);
        }
    }

    void freeTree(BTreeNode* node) {
        if (!node) return;
        for (int i = 0; i < (int)node->child.size(); i++) {
            freeTree(node->child[i]);
        }
        delete node;
    }

public:
    BTree(int minDeg) : root(nullptr), t(minDeg) {}
    ~BTree() { freeTree(root); }

    void insert(int k) {
        cout << "Insert " << k << endl;
        if (!root) {
            root = new BTreeNode(true);
            root->keys.push_back(k);
            return;
        }
        if ((int)root->keys.size() == 2 * t - 1) {
            BTreeNode* newRoot = new BTreeNode(false);
            newRoot->child.push_back(root);
            splitChild(newRoot, 0);
            int i = (newRoot->keys[0] < k) ? 1 : 0;
            insertNonFull(newRoot->child[i], k);
            root = newRoot;
        } else {
            insertNonFull(root, k);
        }
    }

    void printLevels() const {
        if (!root) return;
        queue<BTreeNode*> q;
        q.push(root);
        int level = 0;
        while (!q.empty()) {
            int sz = (int)q.size();
            cout << "Level " << level++ << ": ";
            for (int c = 0; c < sz; c++) {
                BTreeNode* cur = q.front();
                q.pop();
                cout << "[";
                for (int i = 0; i < (int)cur->keys.size(); i++) {
                    if (i > 0) cout << ",";
                    cout << cur->keys[i];
                }
                cout << "] ";
                for (int i = 0; i < (int)cur->child.size(); i++) {
                    q.push(cur->child[i]);
                }
            }
            cout << endl;
        }
    }
};

int main() {
    BTree bt(2); // max 3 keys per node
    vector<int> vals = {10, 20, 30, 40, 50, 60, 70};
    for (int i = 0; i < (int)vals.size(); i++) {
        bt.insert(vals[i]);
    }
    cout << "Final B-Tree structure:" << endl;
    bt.printLevels();
    return 0;
}