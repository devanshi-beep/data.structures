#include <iostream>
#include <queue>
#include <vector>

class BST {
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

    Node* insertHelper(Node* node, int key, bool& inserted) {
        if (!node) {
            inserted = true;
            return new Node(key);
        }
        if (key < node->data) {
            node->left = insertHelper(node->left, key, inserted);
        } else if (key > node->data) {
            node->right = insertHelper(node->right, key, inserted);
        }
        return node; // duplicate ignored
    }

    Node* findMinNode(Node* node) const {
        while (node && node->left) node = node->left;
        return node;
    }

    Node* findMaxNode(Node* node) const {
        while (node && node->right) node = node->right;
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
            // Case 1: Leaf node
            if (!node->left && !node->right) {
                delete node;
                return nullptr;
            }
            // Case 2: One child
            if (!node->left) {
                Node* rightChild = node->right;
                delete node;
                return rightChild;
            }
            if (!node->right) {
                Node* leftChild = node->left;
                delete node;
                return leftChild;
            }
            // Case 3: Two children -> replace with inorder successor
            Node* succ = findMinNode(node->right);
            node->data = succ->data;
            bool dummy = false;
            node->right = deleteHelper(node->right, succ->data, dummy);
        }
        return node;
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

    bool validateHelper(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {
        if (!node) return true;
        if (hasMin && node->data <= minVal) return false;
        if (hasMax && node->data >= maxVal) return false;
        return validateHelper(node->left, hasMin, minVal, true, node->data) &&
               validateHelper(node->right, true, node->data, hasMax, maxVal);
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
    BST() : root(nullptr) {}
    BST(const BST&) = delete;
    BST& operator=(const BST&) = delete;
    ~BST() { clear(); }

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

    bool findMin(int& out) const {
        Node* m = findMinNode(root);
        if (!m) return false;
        out = m->data;
        return true;
    }

    bool findMax(int& out) const {
        Node* m = findMaxNode(root);
        if (!m) return false;
        out = m->data;
        return true;
    }

    bool deleteElement(int key) {
        bool deleted = false;
        root = deleteHelper(root, key, deleted);
        return deleted;
    }

    // Update MUST delete oldKey and insert newKey to preserve BST ordering
    bool update(int oldKey, int newKey) {
        if (!search(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (search(newKey)) return false; // avoid duplicate collision
        deleteElement(oldKey);
        insert(newKey);
        return true;
    }

    bool isValidBST() const {
        return validateHelper(root, false, 0, false, 0);
    }

    std::vector<int> inorder() const {
        std::vector<int> out;
        inorderHelper(root, out);
        return out;
    }

    std::vector<int> preorder() const {
        std::vector<int> out;
        preorderHelper(root, out);
        return out;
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

    void display(const char* title) const {
        std::cout << title << "\n";
        printVec("  Inorder    ", inorder());
        printVec("  Preorder   ", preorder());
        printVec("  Level-order", levelOrder());
        std::cout << "  Valid BST? " << (isValidBST() ? "Yes" : "No") << "\n";
    }
};

int main() {
    BST bst;
    // Balanced insertion order: 30 root, 20/40 children, 10/50 leaves
    bst.create({30, 20, 40, 10, 50});
    bst.display("Initial BST (inserted 30, 20, 40, 10, 50):");

    int mn = 0, mx = 0;
    if (bst.findMin(mn) && bst.findMax(mx)) {
        std::cout << "Min = " << mn << ", Max = " << mx << "\n";
    }
    std::cout << "Search 40: " << (bst.search(40) ? "Found" : "Not found") << "\n";
    std::cout << "Search 25: " << (bst.search(25) ? "Found" : "Not found") << "\n";

    std::cout << "\nUpdate 30 -> 35 (delete 30 + insert 35):\n";
    bst.update(30, 35);
    bst.display("After update 30 -> 35:");

    std::cout << "\nDelete 20 (1-child case: left child 10):\n";
    bst.deleteElement(20);
    bst.display("After delete 20:");

    std::cout << "\nInsert 32 and delete root 35 (2-child case):\n";
    bst.insert(32);
    bst.deleteElement(35);
    bst.display("After deleting 35:");

    std::cout << "\nDelete leaf 10:\n";
    bst.deleteElement(10);
    bst.display("Final BST:");
    return 0;
}
