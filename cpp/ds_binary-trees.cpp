#include <iostream>
#include <queue>
#include <vector>

class BinaryTree {
private:
    struct Node {
        int data;
        Node* left;
        Node* right;
        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}
    };

    Node* root;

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

    void preorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        out.push_back(node->data);
        preorderHelper(node->left, out);
        preorderHelper(node->right, out);
    }

    void postorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        postorderHelper(node->left, out);
        postorderHelper(node->right, out);
        out.push_back(node->data);
    }

    int heightHelper(Node* node) const {
        if (!node) return -1;
        int lh = heightHelper(node->left);
        int rh = heightHelper(node->right);
        return 1 + (lh > rh ? lh : rh);
    }

    static void printVec(const char* label, const std::vector<int>& v) {
        std::cout << label << ": [";
        for (std::size_t i = 0; i < v.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << v[i];
        }
        std::cout << "]\n";
    }

public:
    BinaryTree() : root(nullptr) {}
    BinaryTree(const BinaryTree&) = delete;
    BinaryTree& operator=(const BinaryTree&) = delete;

    ~BinaryTree() {
        clear();
    }

    void clear() {
        clearSubtree(root);
        root = nullptr;
    }

    bool empty() const {
        return root == nullptr;
    }

    void create(const std::vector<int>& values) {
        clear();
        for (std::size_t i = 0; i < values.size(); ++i) {
            insert(values[i]);
        }
    }

    // Level-order insertion keeps the tree compact (fills left to right)
    void insert(int val) {
        Node* newNode = new Node(val);
        if (!root) {
            root = newNode;
            return;
        }
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (!cur->left) {
                cur->left = newNode;
                return;
            }
            q.push(cur->left);
            if (!cur->right) {
                cur->right = newNode;
                return;
            }
            q.push(cur->right);
        }
    }

    bool search(int target) const {
        if (!root) return false;
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (cur->data == target) return true;
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        return false;
    }

    // Updates first level-order occurrence of oldVal to newVal
    bool update(int oldVal, int newVal) {
        if (!root) return false;
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (cur->data == oldVal) {
                cur->data = newVal;
                return true;
            }
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        return false;
    }

    // Deletes first node matching key by replacing it with deepest rightmost node
    bool deleteElement(int key) {
        if (!root) return false;
        if (!root->left && !root->right) {
            if (root->data == key) {
                delete root;
                root = nullptr;
                return true;
            }
            return false;
        }

        std::queue<Node*> q;
        q.push(root);
        Node* target = nullptr;
        Node* deepest = nullptr;
        Node* parentOfDeepest = nullptr;

        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (!target && cur->data == key) {
                target = cur;
            }
            if (cur->left) {
                parentOfDeepest = cur;
                deepest = cur->left;
                q.push(cur->left);
            }
            if (cur->right) {
                parentOfDeepest = cur;
                deepest = cur->right;
                q.push(cur->right);
            }
        }

        if (!target) return false;

        int deepestVal = deepest->data;
        if (parentOfDeepest->right == deepest) {
            parentOfDeepest->right = nullptr;
        } else {
            parentOfDeepest->left = nullptr;
        }
        delete deepest;

        if (target != deepest) {
            target->data = deepestVal;
        }
        return true;
    }

    std::vector<int> levelOrder() const {
        std::vector<int> out;
        if (!root) return out;
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            out.push_back(cur->data);
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        return out;
    }

    int height() const {
        return heightHelper(root);
    }

    void displayAll() const {
        std::vector<int> in, pre, post;
        inorderHelper(root, in);
        preorderHelper(root, pre);
        postorderHelper(root, post);
        printVec("Level-order", levelOrder());
        printVec("Inorder    ", in);
        printVec("Preorder   ", pre);
        printVec("Postorder  ", post);
        std::cout << "Height (edges): " << height() << "\n";
    }
};

int main() {
    BinaryTree bt;
    std::cout << "Empty tree? " << (bt.empty() ? "Yes" : "No") << "\n";

    bt.create({10, 20, 30, 40, 50});
    std::cout << "\nAfter create {10, 20, 30, 40, 50}:\n";
    bt.displayAll();

    std::cout << "\nSearch 30: " << (bt.search(30) ? "Found" : "Not found") << "\n";
    std::cout << "Search 99: " << (bt.search(99) ? "Found" : "Not found") << "\n";

    std::cout << "\nUpdate 30 -> 35: " << (bt.update(30, 35) ? "OK" : "Missing") << "\n";
    std::cout << "Level-order: ";
    std::vector<int> lo = bt.levelOrder();
    for (std::size_t i = 0; i < lo.size(); ++i) {
        std::cout << lo[i] << (i + 1 < lo.size() ? " " : "\n");
    }

    std::cout << "\nDelete 20 (replaced by deepest rightmost 50):\n";
    bt.deleteElement(20);
    bt.displayAll();

    std::cout << "\nDelete missing 77: " << (bt.deleteElement(77) ? "Deleted" : "Not found") << "\n";
    return 0;
}
