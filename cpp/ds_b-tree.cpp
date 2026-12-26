#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

class BTree {
private:
    struct Node {
        bool leaf;
        std::vector<int> keys;
        std::vector<Node*> children;

        explicit Node(bool isLeaf) : leaf(isLeaf) {}
    };

    Node* root;
    int t; // Minimum degree: keys in [t-1, 2t-1] (except root)

    void destroy(Node* node) {
        if (!node) return;
        for (Node* child : node->children) {
            destroy(child);
        }
        delete node;
    }

    Node* searchNode(Node* node, int key, int& outIdx) const {
        if (!node) return nullptr;
        int i = 0;
        int sz = static_cast<int>(node->keys.size());
        while (i < sz && key > node->keys[i]) {
            ++i;
        }
        if (i < sz && node->keys[i] == key) {
            outIdx = i;
            return node;
        }
        if (node->leaf) return nullptr;
        return searchNode(node->children[i], key, outIdx);
    }

    // Split full child x->children[i] (which has 2*t - 1 keys)
    void splitChild(Node* x, int i) {
        Node* y = x->children[i];
        Node* z = new Node(y->leaf);

        // z receives the upper t - 1 keys of y
        for (int j = 0; j < t - 1; ++j) {
            z->keys.push_back(y->keys[j + t]);
        }
        // If not leaf, z receives the upper t children of y
        if (!y->leaf) {
            for (int j = 0; j < t; ++j) {
                z->children.push_back(y->children[j + t]);
            }
            y->children.resize(t);
        }

        int middleKey = y->keys[t - 1];
        y->keys.resize(t - 1);

        x->children.insert(x->children.begin() + i + 1, z);
        x->keys.insert(x->keys.begin() + i, middleKey);
    }

    void insertNonFull(Node* x, int key) {
        int i = static_cast<int>(x->keys.size()) - 1;
        if (x->leaf) {
            x->keys.push_back(0);
            while (i >= 0 && key < x->keys[i]) {
                x->keys[i + 1] = x->keys[i];
                --i;
            }
            x->keys[i + 1] = key;
        } else {
            while (i >= 0 && key < x->keys[i]) {
                --i;
            }
            ++i;
            if (static_cast<int>(x->children[i]->keys.size()) == 2 * t - 1) {
                splitChild(x, i);
                if (key > x->keys[i]) {
                    ++i;
                }
            }
            insertNonFull(x->children[i], key);
        }
    }

    int findKeyIndex(Node* x, int key) const {
        int idx = 0;
        int sz = static_cast<int>(x->keys.size());
        while (idx < sz && x->keys[idx] < key) {
            ++idx;
        }
        return idx;
    }

    int getPredecessor(Node* x, int idx) const {
        Node* cur = x->children[idx];
        while (!cur->leaf) {
            cur = cur->children.back();
        }
        return cur->keys.back();
    }

    int getSuccessor(Node* x, int idx) const {
        Node* cur = x->children[idx + 1];
        while (!cur->leaf) {
            cur = cur->children.front();
        }
        return cur->keys.front();
    }

    void borrowFromPrev(Node* x, int idx) {
        Node* child = x->children[idx];
        Node* sibling = x->children[idx - 1];

        child->keys.insert(child->keys.begin(), x->keys[idx - 1]);
        if (!child->leaf) {
            child->children.insert(child->children.begin(), sibling->children.back());
            sibling->children.pop_back();
        }
        x->keys[idx - 1] = sibling->keys.back();
        sibling->keys.pop_back();
    }

    void borrowFromNext(Node* x, int idx) {
        Node* child = x->children[idx];
        Node* sibling = x->children[idx + 1];

        child->keys.push_back(x->keys[idx]);
        if (!child->leaf) {
            child->children.push_back(sibling->children.front());
            sibling->children.erase(sibling->children.begin());
        }
        x->keys[idx] = sibling->keys.front();
        sibling->keys.erase(sibling->keys.begin());
    }

    void merge(Node* x, int idx) {
        Node* child = x->children[idx];
        Node* sibling = x->children[idx + 1];

        child->keys.push_back(x->keys[idx]);
        for (int k : sibling->keys) {
            child->keys.push_back(k);
        }
        if (!child->leaf) {
            for (Node* c : sibling->children) {
                child->children.push_back(c);
            }
        }
        x->keys.erase(x->keys.begin() + idx);
        x->children.erase(x->children.begin() + idx + 1);
        sibling->children.clear();
        delete sibling;
    }

    void fill(Node* x, int idx) {
        if (idx != 0 && static_cast<int>(x->children[idx - 1]->keys.size()) >= t) {
            borrowFromPrev(x, idx);
        } else if (idx != static_cast<int>(x->keys.size()) &&
                   static_cast<int>(x->children[idx + 1]->keys.size()) >= t) {
            borrowFromNext(x, idx);
        } else {
            if (idx != static_cast<int>(x->keys.size())) {
                merge(x, idx);
            } else {
                merge(x, idx - 1);
            }
        }
    }

    bool removeFromNonLeaf(Node* x, int idx) {
        int key = x->keys[idx];
        if (static_cast<int>(x->children[idx]->keys.size()) >= t) {
            int pred = getPredecessor(x, idx);
            x->keys[idx] = pred;
            return removeFromNode(x->children[idx], pred);
        } else if (static_cast<int>(x->children[idx + 1]->keys.size()) >= t) {
            int succ = getSuccessor(x, idx);
            x->keys[idx] = succ;
            return removeFromNode(x->children[idx + 1], succ);
        } else {
            merge(x, idx);
            return removeFromNode(x->children[idx], key);
        }
    }

    bool removeFromNode(Node* x, int key) {
        int idx = findKeyIndex(x, key);
        int sz = static_cast<int>(x->keys.size());

        if (idx < sz && x->keys[idx] == key) {
            if (x->leaf) {
                x->keys.erase(x->keys.begin() + idx);
                return true;
            }
            return removeFromNonLeaf(x, idx);
        }

        if (x->leaf) return false;

        bool atLastChild = (idx == sz);
        if (static_cast<int>(x->children[idx]->keys.size()) < t) {
            fill(x, idx);
        }

        if (atLastChild && idx > static_cast<int>(x->keys.size())) {
            return removeFromNode(x->children[idx - 1], key);
        }
        return removeFromNode(x->children[idx], key);
    }

    void inorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        int sz = static_cast<int>(node->keys.size());
        for (int i = 0; i < sz; ++i) {
            if (!node->leaf) inorderHelper(node->children[i], out);
            out.push_back(node->keys[i]);
        }
        if (!node->leaf) inorderHelper(node->children[sz], out);
    }

public:
    explicit BTree(int minDegree = 2) : root(nullptr), t(minDegree < 2 ? 2 : minDegree) {}

    ~BTree() {
        destroy(root);
    }

    BTree(const BTree&) = delete;
    BTree& operator=(const BTree&) = delete;

    bool empty() const { return root == nullptr; }

    // READ: search
    bool search(int key) const {
        int idx = -1;
        return searchNode(root, key, idx) != nullptr;
    }

    // CREATE: insert (ignores duplicates)
    bool insert(int key) {
        if (search(key)) return false;
        if (!root) {
            root = new Node(true);
            root->keys.push_back(key);
            return true;
        }
        if (static_cast<int>(root->keys.size()) == 2 * t - 1) {
            Node* s = new Node(false);
            s->children.push_back(root);
            splitChild(s, 0);
            int i = (s->keys[0] < key) ? 1 : 0;
            insertNonFull(s->children[i], key);
            root = s;
        } else {
            insertNonFull(root, key);
        }
        return true;
    }

    // DELETE: full CLRS deletion handling leaf, pred/succ, borrow, merge
    bool remove(int key) {
        if (!root) return false;
        bool removed = removeFromNode(root, key);
        if (root->keys.empty()) {
            Node* oldRoot = root;
            if (root->leaf) {
                root = nullptr;
            } else {
                root = root->children[0];
                oldRoot->children.clear();
            }
            delete oldRoot;
        }
        return removed;
    }

    // UPDATE: delete old key and insert new key
    bool update(int oldKey, int newKey) {
        if (!search(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (search(newKey)) return false;
        remove(oldKey);
        insert(newKey);
        return true;
    }

    void displayInorder() const {
        std::vector<int> out;
        inorderHelper(root, out);
        std::cout << "Inorder: [";
        for (size_t i = 0; i < out.size(); ++i) {
            std::cout << out[i] << (i + 1 < out.size() ? ", " : "");
        }
        std::cout << "]\n";
    }

    void displayLevels() const {
        if (!root) {
            std::cout << "(empty tree)\n";
            return;
        }
        std::queue<Node*> q;
        q.push(root);
        int level = 0;
        while (!q.empty()) {
            size_t cnt = q.size();
            std::cout << "  L" << level << ": ";
            for (size_t i = 0; i < cnt; ++i) {
                Node* cur = q.front();
                q.pop();
                std::cout << "[";
                for (size_t j = 0; j < cur->keys.size(); ++j) {
                    std::cout << cur->keys[j] << (j + 1 < cur->keys.size() ? " " : "");
                }
                std::cout << "] ";
                for (Node* ch : cur->children) {
                    q.push(ch);
                }
            }
            std::cout << "\n";
            ++level;
        }
    }
};

int main() {
    BTree bt(2); // 2-3-4 tree (t=2: 1..3 keys per node)
    std::cout << "Empty B-Tree? " << (bt.empty() ? "yes" : "no") << "\n";

    // Insert 10, 20, 30, 40, 50 (triggers root split)
    for (int k : {10, 20, 30, 40, 50}) {
        bt.insert(k);
    }
    std::cout << "After inserting 10..50:\n";
    bt.displayLevels();
    bt.displayInorder();

    // Read/Search
    std::cout << "search(30): " << (bt.search(30) ? "found" : "not found") << "\n";
    std::cout << "search(99): " << (bt.search(99) ? "found" : "not found") << "\n";

    // Update 30 -> 35
    bt.update(30, 35);
    std::cout << "After update(30, 35):\n";
    bt.displayLevels();

    // Delete 20 (internal key -> predecessor/successor/merge)
    bt.remove(20);
    std::cout << "After remove(20):\n";
    bt.displayLevels();
    bt.displayInorder();

    // Insert more to grow height, then delete to trigger borrow & merge
    for (int k : {5, 15, 25, 45, 60}) {
        bt.insert(k);
    }
    std::cout << "After inserting 5, 15, 25, 45, 60:\n";
    bt.displayLevels();

    bt.remove(15);
    bt.remove(35);
    bt.remove(50);
    std::cout << "After removing 15, 35, 50:\n";
    bt.displayLevels();
    bt.displayInorder();

    return 0;
}
