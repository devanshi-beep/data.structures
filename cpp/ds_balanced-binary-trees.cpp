#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

class BalancedBST {
private:
    struct Node {
        int val;
        int height;
        Node* left;
        Node* right;
        explicit Node(int v) : val(v), height(1), left(nullptr), right(nullptr) {}
    };

    Node* root;

    int nodeHeight(Node* node) const {
        return node ? node->height : 0;
    }

    int balanceFactor(Node* node) const {
        return node ? nodeHeight(node->left) - nodeHeight(node->right) : 0;
    }

    void updateHeight(Node* node) {
        if (node) {
            node->height = 1 + std::max(nodeHeight(node->left), nodeHeight(node->right));
        }
    }

    Node* rotateRight(Node* y) {
        Node* x = y->left;
        Node* t2 = x->right;
        x->right = y;
        y->left = t2;
        updateHeight(y);
        updateHeight(x);
        return x;
    }

    Node* rotateLeft(Node* x) {
        Node* y = x->right;
        Node* t2 = y->left;
        y->left = x;
        x->right = t2;
        updateHeight(x);
        updateHeight(y);
        return y;
    }

    Node* rebalance(Node* node) {
        updateHeight(node);
        int bf = balanceFactor(node);
        // Left-heavy
        if (bf > 1) {
            if (balanceFactor(node->left) < 0) {
                node->left = rotateLeft(node->left); // LR case
            }
            return rotateRight(node); // LL case
        }
        // Right-heavy
        if (bf < -1) {
            if (balanceFactor(node->right) > 0) {
                node->right = rotateRight(node->right); // RL case
            }
            return rotateLeft(node); // RR case
        }
        return node;
    }

    Node* buildSortedRec(const std::vector<int>& sorted, int lo, int hi) {
        if (lo > hi) return nullptr;
        int mid = lo + (hi - lo) / 2;
        Node* node = new Node(sorted[mid]);
        node->left = buildSortedRec(sorted, lo, mid - 1);
        node->right = buildSortedRec(sorted, mid + 1, hi);
        updateHeight(node);
        return node;
    }

    Node* insertRec(Node* node, int key, bool& inserted) {
        if (!node) {
            inserted = true;
            return new Node(key);
        }
        if (key < node->val) {
            node->left = insertRec(node->left, key, inserted);
        } else if (key > node->val) {
            node->right = insertRec(node->right, key, inserted);
        } else {
            return node; // Ignore duplicate
        }
        return rebalance(node);
    }

    Node* findMin(Node* node) const {
        while (node && node->left) {
            node = node->left;
        }
        return node;
    }

    Node* removeRec(Node* node, int key, bool& removed) {
        if (!node) return nullptr;
        if (key < node->val) {
            node->left = removeRec(node->left, key, removed);
        } else if (key > node->val) {
            node->right = removeRec(node->right, key, removed);
        } else {
            removed = true;
            if (!node->left || !node->right) {
                Node* child = node->left ? node->left : node->right;
                delete node;
                return child;
            }
            Node* succ = findMin(node->right);
            node->val = succ->val;
            bool dummy = false;
            node->right = removeRec(node->right, succ->val, dummy);
        }
        return rebalance(node);
    }

    // Returns height if balanced, or -1 if any subtree violates |lh - rh| <= 1
    int checkBalancedRec(Node* node) const {
        if (!node) return 0;
        int lh = checkBalancedRec(node->left);
        if (lh == -1) return -1;
        int rh = checkBalancedRec(node->right);
        if (rh == -1) return -1;
        if (std::abs(lh - rh) > 1) return -1;
        return 1 + std::max(lh, rh);
    }

    void inorderRec(Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderRec(node->left, out);
        out.push_back(node->val);
        inorderRec(node->right, out);
    }

    static void destroyRec(Node* node) {
        if (!node) return;
        destroyRec(node->left);
        destroyRec(node->right);
        delete node;
    }

public:
    BalancedBST() : root(nullptr) {}
    BalancedBST(const BalancedBST&) = delete;
    BalancedBST& operator=(const BalancedBST&) = delete;

    ~BalancedBST() {
        destroyRec(root);
    }

    // Create optimal height-balanced BST from a sorted array in O(n)
    void createFromSorted(const std::vector<int>& sorted) {
        destroyRec(root);
        std::vector<int> uniqueSorted;
        for (size_t i = 0; i < sorted.size(); ++i) {
            if (uniqueSorted.empty() || uniqueSorted.back() != sorted[i]) {
                uniqueSorted.push_back(sorted[i]);
            }
        }
        root = buildSortedRec(uniqueSorted, 0, static_cast<int>(uniqueSorted.size()) - 1);
    }

    bool insert(int key) {
        bool inserted = false;
        root = insertRec(root, key, inserted);
        return inserted;
    }

    bool search(int key) const {
        Node* curr = root;
        while (curr) {
            if (key == curr->val) return true;
            curr = (key < curr->val) ? curr->left : curr->right;
        }
        return false;
    }

    bool update(int oldKey, int newKey) {
        if (oldKey == newKey) return search(oldKey);
        if (!search(oldKey) || search(newKey)) return false;
        remove(oldKey);
        insert(newKey);
        return true;
    }

    bool remove(int key) {
        bool removed = false;
        root = removeRec(root, key, removed);
        return removed;
    }

    bool isBalanced() const {
        return checkBalancedRec(root) != -1;
    }

    int height() const {
        return nodeHeight(root);
    }

    void display() const {
        if (!root) {
            std::cout << "[empty] height=0 balanced=true\n";
            return;
        }
        std::vector<int> inorder;
        inorderRec(root, inorder);
        std::cout << "Inorder: ";
        for (size_t i = 0; i < inorder.size(); ++i) {
            if (i > 0) std::cout << " ";
            std::cout << inorder[i];
        }
        std::cout << " | height=" << height()
                  << " | balanced=" << (isBalanced() ? "true" : "false") << "\n";

        std::cout << "Level-order: ";
        std::queue<Node*> q;
        q.push(root);
        bool first = true;
        while (!q.empty()) {
            Node* curr = q.front();
            q.pop();
            if (!first) std::cout << " ";
            first = false;
            std::cout << curr->val << "(h" << curr->height << ",bf" << balanceFactor(curr) << ")";
            if (curr->left) q.push(curr->left);
            if (curr->right) q.push(curr->right);
        }
        std::cout << "\n";
    }
};

int main() {
    BalancedBST tree;
    std::cout << "=== 1. Empty ===\n";
    tree.display();

    std::cout << "\n=== 2. Build from Sorted [10,20,30,40,50] ===\n";
    tree.createFromSorted({10, 20, 30, 40, 50});
    tree.display();

    std::cout << "\n=== 3. Read / Search ===\n";
    std::cout << "Search 30: " << (tree.search(30) ? "Found" : "Not Found") << "\n";
    std::cout << "Search 99: " << (tree.search(99) ? "Found" : "Not Found") << "\n";

    std::cout << "\n=== 4. Update 30 -> 35 ===\n";
    std::cout << "Update 30->35: " << (tree.update(30, 35) ? "OK" : "Failed") << "\n";
    tree.display();

    std::cout << "\n=== 5. Delete 20 ===\n";
    std::cout << "Delete 20: " << (tree.remove(20) ? "OK" : "Not Found") << "\n";
    tree.display();

    std::cout << "\n=== 6. Sequential Inserts (60,70,80) Stay Balanced ===\n";
    tree.insert(60);
    tree.insert(70);
    tree.insert(80);
    tree.display();

    std::cout << "\n=== 7. Edge Case: Delete Missing & Duplicate Insert ===\n";
    std::cout << "Insert duplicate 40: " << (tree.insert(40) ? "Inserted" : "Ignored") << "\n";
    std::cout << "Delete missing 999: " << (tree.remove(999) ? "OK" : "Not Found") << "\n";
    return 0;
}
