#include <iostream>
#include <vector>
using namespace std;

const int MAX_KEYS = 3;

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
            if ((int)node->keys.size() <= MAX_KEYS) return {false, 0, nullptr};

            int mid = (int)node->keys.size() / 2;
            BPlusNode* right = new BPlusNode(true);
            for (int i = mid; i < (int)node->keys.size(); i++) right->keys.push_back(node->keys[i]);
            node->keys.resize(mid);
            right->next = node->next;
            node->next = right;
            return {true, right->keys[0], right};
        }

        int i = 0;
        while (i < (int)node->keys.size() && key >= node->keys[i]) i++;
        SplitResult res = insertRec(node->child[i], key);
        if (!res.didSplit) return {false, 0, nullptr};

        node->keys.insert(node->keys.begin() + i, res.upKey);
        node->child.insert(node->child.begin() + i + 1, res.right);
        if ((int)node->keys.size() <= MAX_KEYS) return {false, 0, nullptr};

        int mid = (int)node->keys.size() / 2;
        int promote = node->keys[mid];
        BPlusNode* right = new BPlusNode(false);
        for (int j = mid + 1; j < (int)node->keys.size(); j++) right->keys.push_back(node->keys[j]);
        for (int j = mid + 1; j < (int)node->child.size(); j++) right->child.push_back(node->child[j]);
        node->keys.resize(mid);
        node->child.resize(mid + 1);
        return {true, promote, right};
    }

    BPlusNode* findLeaf(int key) const {
        BPlusNode* cur = root;
        while (!cur->leaf) {
            int i = 0;
            while (i < (int)cur->keys.size() && key >= cur->keys[i]) i++;
            cur = cur->child[i];
        }
        return cur;
    }

    void freeTree(BPlusNode* node) {
        if (!node) return;
        for (int i = 0; i < (int)node->child.size(); i++) freeTree(node->child[i]);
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

    bool search(int key) const {
        BPlusNode* leaf = findLeaf(key);
        for (int i = 0; i < (int)leaf->keys.size(); i++) {
            if (leaf->keys[i] == key) return true;
        }
        return false;
    }

    vector<int> rangeQuery(int lo, int hi) const {
        vector<int> out;
        BPlusNode* leaf = findLeaf(lo);
        while (leaf) {
            for (int i = 0; i < (int)leaf->keys.size(); i++) {
                int k = leaf->keys[i];
                if (k > hi) return out;
                if (k >= lo) out.push_back(k);
            }
            leaf = leaf->next;
        }
        return out;
    }
};

int main() {
    BPlusTree tree;
    vector<int> vals = {5, 10, 12, 15, 18, 20, 25, 30, 35, 40};
    for (int i = 0; i < (int)vals.size(); i++) tree.insert(vals[i]);

    cout << "Search 18: " << (tree.search(18) ? "Found" : "Not Found") << endl;
    cout << "Search 22: " << (tree.search(22) ? "Found" : "Not Found") << endl;

    vector<int> res = tree.rangeQuery(12, 30);
    cout << "Range [12, 30]: ";
    for (int i = 0; i < (int)res.size(); i++) cout << res[i] << " ";
    cout << endl;
    return 0;
}