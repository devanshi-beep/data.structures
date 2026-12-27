#include <iostream>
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

    void traverseHelper(BTreeNode* node) const {
        if (!node) return;
        int n = (int)node->keys.size();
        for (int i = 0; i < n; i++) {
            if (!node->leaf) traverseHelper(node->child[i]);
            cout << node->keys[i] << " ";
        }
        if (!node->leaf) traverseHelper(node->child[n]);
    }

    bool searchHelper(BTreeNode* node, int k) const {
        if (!node) return false;
        int i = 0;
        int n = (int)node->keys.size();
        while (i < n && k > node->keys[i]) i++;
        if (i < n && node->keys[i] == k) return true;
        if (node->leaf) return false;
        return searchHelper(node->child[i], k);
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

    void traverse() const {
        traverseHelper(root);
        cout << endl;
    }

    bool search(int k) const {
        return searchHelper(root, k);
    }
};

int main() {
    BTree bt(2); // min degree t = 2 (2-3-4 tree)
    vector<int> vals = {10, 20, 5, 6, 12, 30, 7, 17};
    for (int i = 0; i < (int)vals.size(); i++) {
        bt.insert(vals[i]);
    }

    cout << "In-order traversal: ";
    bt.traverse();
    cout << "Search 12: " << (bt.search(12) ? "Found" : "Not Found") << endl;
    cout << "Search 15: " << (bt.search(15) ? "Found" : "Not Found") << endl;
    return 0;
}