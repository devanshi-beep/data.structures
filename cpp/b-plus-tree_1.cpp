#include <iostream>
#include <vector>
using namespace std;

const int MAX_KEYS = 3; // Order 4 B+ Tree

struct BPlusNode {
    bool leaf;
    vector<int> keys;
    vector<BPlusNode*> child;
    BPlusNode* next;

    BPlusNode(bool isLeaf) : leaf(isLeaf), next(nullptr) {}
};

class BPlusTree {
    BPlusNode* root;

    struct SplitResult {
        bool didSplit;
        int upKey;
        BPlusNode* right;
    };

    SplitResult insertRec(BPlusNode* node, int key) {
        if (node->leaf) {
            int pos = 0;
            while (pos < (int)node->keys.size() && node->keys[pos] < key) pos++;
            node->keys.insert(node->keys.begin() + pos, key);

            if ((int)node->keys.size() <= MAX_KEYS) {
                return {false, 0, nullptr};
            }

            int mid = (int)node->keys.size() / 2;
            BPlusNode* right = new BPlusNode(true);
            for (int i = mid; i < (int)node->keys.size(); i++) {
                right->keys.push_back(node->keys[i]);
            }
            node->keys.resize(mid);
            right->next = node->next;
            node->next = right;
            return {true, right->keys[0], right}; // copy key up
        }

        int i = 0;
        while (i < (int)node->keys.size() && key >= node->keys[i]) i++;
        SplitResult res = insertRec(node->child[i], key);
        if (!res.didSplit) return {false, 0, nullptr};

        node->keys.insert(node->keys.begin() + i, res.upKey);
        node->child.insert(node->child.begin() + i + 1, res.right);

        if ((int)node->keys.size() <= MAX_KEYS) {
            return {false, 0, nullptr};
        }

        int mid = (int)node->keys.size() / 2;
        int promote = node->keys[mid];
        BPlusNode* right = new BPlusNode(false);
        for (int j = mid + 1; j < (int)node->keys.size(); j++) {
            right->keys.push_back(node->keys[j]);
        }
        for (int j = mid + 1; j < (int)node->child.size(); j++) {
            right->child.push_back(node->child[j]);
        }
        node->keys.resize(mid);
        node->child.resize(mid + 1);
        return {true, promote, right}; // push key up
    }

    void freeTree(BPlusNode* node) {
        if (!node) return;
        for (int i = 0; i < (int)node->child.size(); i++) {
            freeTree(node->child[i]);
        }
        delete node;
    }

public:
    BPlusTree() : root(new BPlusNode(true)) {}
    ~BPlusTree() { freeTree(root); }

    void insert(int key) {
        SplitResult res = insertRec(root, key);
        if (res.didSplit) {
            BPlusNode* newRoot = new BPlusNode(false);
            newRoot->keys.push_back(res.upKey);
            newRoot->child.push_back(root);
            newRoot->child.push_back(res.right);
            root = newRoot;
        }
    }

    void printLeaves() const {
        BPlusNode* cur = root;
        while (!cur->leaf) cur = cur->child[0];
        cout << "Linked leaves: ";
        while (cur) {
            cout << "[";
            for (int i = 0; i < (int)cur->keys.size(); i++) {
                if (i > 0) cout << ",";
                cout << cur->keys[i];
            }
            cout << "]";
            if (cur->next) cout << " -> ";
            cur = cur->next;
        }
        cout << endl;
    }
};

int main() {
    BPlusTree tree;
    vector<int> vals = {10, 20, 5, 15, 25, 30, 35, 12, 18};
    for (int i = 0; i < (int)vals.size(); i++) {
        tree.insert(vals[i]);
    }
    tree.printLeaves();
    return 0;
}