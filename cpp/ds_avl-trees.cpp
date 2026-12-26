#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

class AVLTree {
private:
    struct Node {
        int data;
        int height;
        Node* left;
        Node* right;
        explicit Node(int val) : data(val), height(1), left(nullptr), right(nullptr) {}
    };

    Node* root;

    static int getHeight(Node* n) {
        return n ? n->height : 0;
    }

    static int getBalance(Node* n) {
        return n ? (getHeight(n->left) - getHeight(n->right)) : 0;
    }

    static void updateHeight(Node* n) {
        if (n) {
            n->height = 1 + std::max(getHeight(n->left), getHeight(n->right));
        }
    }

    // LL fix: rotate right around y
    Node* rotateRight(Node* y) {
        Node* x = y->left;
        Node* T2 = x->right;

        x->right = y;
        y->left = T2;

        updateHeight(y);
        updateHeight(x);
        return x;
    }

    // RR fix: rotate left around x
    Node* rotateLeft(Node* x) {
        Node* y = x->right;
        Node* T2 = y->left;

        y->left = x;
        x->right = T2;

        updateHeight(x);
        updateHeight(y);
        return y;
    }

    Node* rebalance(Node* node) {
        updateHeight(node);
        int bf = getBalance(node);

        // Left-heavy cases
        if (bf > 1) {
            if (getBalance(node->left) < 0) {
                // LR case: left-rotate left child, then right-rotate node
                node->left = rotateLeft(node->left);
            }
            // LL case
            return rotateRight(node);
        }
        // Right-heavy cases
        if (bf < -1) {
            if (getBalance(node->right) > 0) {
                // RL case: right-rotate right child, then left-rotate node
                node->right = rotateRight(node->right);
            }
            // RR case
            return rotateLeft(node);
        }
        return node;
    }

    Node* insertHelper(Node* node, int key, bool& inserted) {
        if (!node) {
            inserted = true;
            return new Node(key);
        }
        if (key < node->data) {
            node->left = insertHelper(node->left, key, inserted);
        } else if (key > node->data) {
            node->right = insertHelper(node->right, key, inserted);
        } else {
            return node; // ignore duplicates
        }
        return rebalance(node);
    }

    static Node* findMinNode(Node* node) {
        while (node && node->left) node = node->left;
        return node;
    }

    Node* deleteHelper(Node* node, int key, bool& deleted) {
        if (!node) return nullptr;
        if (key < node->data) {
            node->left = deleteHelper(node->left, key, deleted);
        } else if (key > node->data) {
            node->right = deleteHelper(node->right, key, deleted);
        } else {
            deleted = true;
            if (!node->left || !node->right) {
                Node* child = node->left ? node->left : node->right;
                delete node;
                return child;
            }
            Node* succ = findMinNode(node->right);
            node->data = succ->data;
            bool dummy = false;
            node->right = deleteHelper(node->right, succ->data, dummy);
        }
        return rebalance(node);
    }

    void clearSubtree(Node* node) {
        if (!node) return;
        clearSubtree(node->left);
        clearSubtree(node->right);
        delete node;
    }

    void inorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderHelper(node->left, out);
        out.push_back(node->data);
        inorderHelper(node->right, out);
    }

    bool verifyAVL(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {
        if (!node) return true;
        if (hasMin && node->data <= minVal) return false;
        if (hasMax && node->data >= maxVal) return false;
        int expectedH = 1 + std::max(getHeight(node->left), getHeight(node->right));
        if (node->height != expectedH) return false;
        int bf = getBalance(node);
        if (bf < -1 || bf > 1) return false;
        return verifyAVL(node->left, hasMin, minVal, true, node->data) &&
               verifyAVL(node->right, true, node->data, hasMax, maxVal);
    }

public:
    AVLTree() : root(nullptr) {}
    AVLTree(const AVLTree&) = delete;
    AVLTree& operator=(const AVLTree&) = delete;
    ~AVLTree() { clear(); }

    void clear() {
        clearSubtree(root);
        root = nullptr;
    }

    bool insert(int key) {
        bool inserted = false;
        root = insertHelper(root, key, inserted);
        return inserted;
    }

    void create(const std::vector<int>& keys) {
        clear();
        for (std::size_t i = 0; i < keys.size(); ++i) {
            insert(keys[i]);
        }
    }

    bool search(int key) const {
        Node* cur = root;
        while (cur) {
            if (key == cur->data) return true;
            cur = (key < cur->data) ? cur->left : cur->right;
        }
        return false;
    }

    bool deleteElement(int key) {
        bool deleted = false;
        root = deleteHelper(root, key, deleted);
        return deleted;
    }

    bool update(int oldKey, int newKey) {
        if (!search(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (search(newKey)) return false;
        deleteElement(oldKey);
        insert(newKey);
        return true;
    }

    int height() const { return getHeight(root); }
    bool isBalanced() const { return verifyAVL(root, false, 0, false, 0); }

    void display(const char* label) const {
        std::vector<int> in;
        inorderHelper(root, in);
        std::cout << label << "\n  Inorder: [";
        for (std::size_t i = 0; i < in.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << in[i];
        }
        std::cout << "]\n  Level-order (val:bf): [";
        if (root) {
            std::queue<Node*> q;
            q.push(root);
            bool first = true;
            while (!q.empty()) {
                Node* cur = q.front();
                q.pop();
                if (!first) std::cout << ", ";
                first = false;
                std::cout << cur->data << ":" << getBalance(cur);
                if (cur->left) q.push(cur->left);
                if (cur->right) q.push(cur->right);
            }
        }
        std::cout << "]\n  Height = " << height()
                  << ", Valid AVL? " << (isBalanced() ? "Yes" : "No") << "\n";
    }
};

int main() {
    AVLTree avl;
    // Sorted input would skew a raw BST to height 5, AVL keeps it at height 3!
    avl.create({10, 20, 30, 40, 50});
    avl.display("After sorted inserts {10, 20, 30, 40, 50} (RR rotations):");

    std::cout << "\nSearch 40: " << (avl.search(40) ? "Found" : "Not found") << "\n";
    avl.update(30, 35);
    avl.display("After update 30 -> 35:");

    avl.deleteElement(20);
    avl.display("After delete 20:");

    // Exercise LR and RL rotations explicitly
    AVLTree rotTest;
    rotTest.insert(30);
    rotTest.insert(10);
    rotTest.insert(20); // LR rotation
    rotTest.display("\nLR rotation test (30, 10, 20):");

    rotTest.insert(50);
    rotTest.insert(40); // RL rotation
    rotTest.display("RL rotation test (+50, +40):");

    rotTest.insert(5);  // LL rotation trigger check
    rotTest.insert(2);
    rotTest.deleteElement(50); // rebalance on delete
    rotTest.display("After +5, +2, delete 50:");
    return 0;
}
