#include <algorithm>
#include <iostream>
#include <vector>

class SkewedBinaryTree {
private:
    struct Node {
        int val;
        Node* left;
        Node* right;
        explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}
    };

    Node* root;
    bool rightSkewed;

    static void destroyRec(Node* node) {
        if (!node) return;
        destroyRec(node->left);
        destroyRec(node->right);
        delete node;
    }

    int heightRec(Node* node) const {
        if (!node) return 0;
        return 1 + std::max(heightRec(node->left), heightRec(node->right));
    }

    void inorderRec(Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderRec(node->left, out);
        out.push_back(node->val);
        inorderRec(node->right, out);
    }

    Node* buildBalancedRec(const std::vector<int>& sorted, int lo, int hi) const {
        if (lo > hi) return nullptr;
        int mid = lo + (hi - lo) / 2;
        Node* node = new Node(sorted[mid]);
        node->left = buildBalancedRec(sorted, lo, mid - 1);
        node->right = buildBalancedRec(sorted, mid + 1, hi);
        return node;
    }

    static int bstSearchComparisons(Node* node, int target) {
        int steps = 0;
        while (node) {
            ++steps;
            if (node->val == target) return steps;
            node = (target < node->val) ? node->left : node->right;
        }
        return -1;
    }

    bool isSkewedRec(Node* node) const {
        if (!node) return true;
        if (node->left && node->right) return false;
        return isSkewedRec(node->left ? node->left : node->right);
    }

    void printChain(Node* node) const {
        if (!node) {
            std::cout << "[empty]";
            return;
        }
        bool first = true;
        while (node) {
            if (!first) std::cout << (rightSkewed ? " ->(R) " : " ->(L) ");
            first = false;
            std::cout << node->val;
            if (node->left && node->right) {
                std::cout << " [branched]";
                break;
            }
            node = node->right ? node->right : node->left;
        }
    }

public:
    explicit SkewedBinaryTree(bool isRightSkew = true)
        : root(nullptr), rightSkewed(isRightSkew) {}

    SkewedBinaryTree(const SkewedBinaryTree&) = delete;
    SkewedBinaryTree& operator=(const SkewedBinaryTree&) = delete;

    ~SkewedBinaryTree() {
        destroyRec(root);
    }

    void create(const std::vector<int>& values) {
        destroyRec(root);
        root = nullptr;
        for (size_t i = 0; i < values.size(); ++i) {
            insert(values[i]);
        }
    }

    // Appends along the single skewed spine: O(n) worst-case
    void insert(int val) {
        Node* newNode = new Node(val);
        if (!root) {
            root = newNode;
            return;
        }
        Node* curr = root;
        while (rightSkewed ? (curr->right != nullptr) : (curr->left != nullptr)) {
            curr = rightSkewed ? curr->right : curr->left;
        }
        if (rightSkewed) {
            curr->right = newNode;
        } else {
            curr->left = newNode;
        }
    }

    // Linear search along chain; returns comparisons made, or -1 if absent
    int search(int target) const {
        Node* curr = root;
        int steps = 0;
        while (curr) {
            ++steps;
            if (curr->val == target) return steps;
            curr = rightSkewed ? curr->right : curr->left;
        }
        return -1;
    }

    bool update(int oldVal, int newVal) {
        Node* curr = root;
        while (curr) {
            if (curr->val == oldVal) {
                curr->val = newVal;
                return true;
            }
            curr = rightSkewed ? curr->right : curr->left;
        }
        return false;
    }

    bool remove(int target) {
        Node* prev = nullptr;
        Node* curr = root;
        while (curr) {
            if (curr->val == target) {
                Node* next = rightSkewed ? curr->right : curr->left;
                if (!prev) {
                    root = next;
                } else if (rightSkewed) {
                    prev->right = next;
                } else {
                    prev->left = next;
                }
                delete curr;
                return true;
            }
            prev = curr;
            curr = rightSkewed ? curr->right : curr->left;
        }
        return false;
    }

    int height() const {
        return heightRec(root);
    }

    bool isSkewed() const {
        return isSkewedRec(root);
    }

    void display() const {
        std::cout << (rightSkewed ? "Right-Skewed: " : "Left-Skewed: ");
        printChain(root);
        std::cout << " | height=" << height()
                  << " | skewed=" << (isSkewed() ? "true" : "false") << "\n";
    }

    // Convert this skewed tree into an optimal balanced BST and demonstrate speedup
    void demonstrateRebalance(int target) const {
        std::vector<int> vals;
        inorderRec(root, vals);
        std::sort(vals.begin(), vals.end());

        Node* balancedRoot = buildBalancedRec(vals, 0, static_cast<int>(vals.size()) - 1);
        int skewSteps = bstSearchComparisons(root, target);
        int balSteps = bstSearchComparisons(balancedRoot, target);

        std::cout << "Before rebalance -> height=" << height()
                  << ", search(" << target << ")=" << skewSteps << " checks\n";
        std::cout << "After rebalance  -> height=" << heightRec(balancedRoot)
                  << ", search(" << target << ")=" << balSteps << " checks\n";
        destroyRec(balancedRoot);
    }
};

int main() {
    std::cout << "=== Right-Skewed Binary Tree ===\n";
    SkewedBinaryTree rightTree(true);
    rightTree.display();

    rightTree.create({10, 20, 30, 40, 50});
    rightTree.display();

    std::cout << "Search 50 comparisons (worst-case O(n)): " << rightTree.search(50) << "\n";
    std::cout << "Search 99: " << rightTree.search(99) << "\n";

    std::cout << "Update 30 -> 35: " << (rightTree.update(30, 35) ? "OK" : "Failed") << "\n";
    rightTree.display();

    std::cout << "Delete 20: " << (rightTree.remove(20) ? "OK" : "Not Found") << "\n";
    rightTree.display();

    std::cout << "\n=== Left-Skewed Binary Tree ===\n";
    SkewedBinaryTree leftTree(false);
    leftTree.create({50, 40, 30, 20, 10});
    leftTree.display();
    std::cout << "Search 10 comparisons: " << leftTree.search(10) << "\n";

    std::cout << "\n=== Converting Skewed Tree to Balanced BST ===\n";
    SkewedBinaryTree bigSkew(true);
    std::vector<int> seq;
    for (int i = 1; i <= 15; ++i) seq.push_back(i * 10);
    bigSkew.create(seq);
    bigSkew.demonstrateRebalance(150);
    return 0;
}
