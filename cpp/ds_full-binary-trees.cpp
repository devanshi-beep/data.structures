#include <iostream>
#include <queue>
#include <vector>

class FullBinaryTree {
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

    Node* findNode(int target) const {
        if (!root) return nullptr;
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (cur->data == target) return cur;
            if (cur->left) q.push(cur->left);
            if (cur->right) q.push(cur->right);
        }
        return nullptr;
    }

    bool isFullHelper(Node* node) const {
        if (!node) return true;
        bool hasLeft = (node->left != nullptr);
        bool hasRight = (node->right != nullptr);
        if (hasLeft != hasRight) return false; // exactly 1 child violates fullness!
        return isFullHelper(node->left) && isFullHelper(node->right);
    }

    void countHelper(Node* node, int& leaves, int& internal) const {
        if (!node) return;
        if (!node->left && !node->right) {
            ++leaves;
        } else {
            ++internal;
            countHelper(node->left, leaves, internal);
            countHelper(node->right, leaves, internal);
        }
    }

    void inorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderHelper(node->left, out);
        out.push_back(node->data);
        inorderHelper(node->right, out);
    }

public:
    FullBinaryTree() : root(nullptr) {}
    FullBinaryTree(const FullBinaryTree&) = delete;
    FullBinaryTree& operator=(const FullBinaryTree&) = delete;
    ~FullBinaryTree() { clear(); }

    void clear() {
        clearSubtree(root);
        root = nullptr;
    }

    bool createRoot(int val) {
        clear();
        root = new Node(val);
        return true;
    }

    // Preserves Full Binary Tree property: attaches BOTH left and right to a LEAF node
    bool insertPair(int parentVal, int leftVal, int rightVal) {
        Node* p = findNode(parentVal);
        if (!p) {
            std::cout << "  [Reject] Parent " << parentVal << " not found.\n";
            return false;
        }
        if (p->left || p->right) {
            std::cout << "  [Reject] Node " << parentVal << " already has children.\n";
            return false;
        }
        p->left = new Node(leftVal);
        p->right = new Node(rightVal);
        return true;
    }

    bool search(int target) const {
        return findNode(target) != nullptr;
    }

    bool update(int oldVal, int newVal) {
        Node* n = findNode(oldVal);
        if (!n) return false;
        n->data = newVal;
        return true;
    }

    // Preserves Full Binary Tree property: deletes BOTH children only if both are leaves
    bool deleteLeafPair(int parentVal) {
        Node* p = findNode(parentVal);
        if (!p || !p->left || !p->right) {
            std::cout << "  [Reject] Node " << parentVal << " does not have a pair of children.\n";
            return false;
        }
        bool leftIsLeaf = (!p->left->left && !p->left->right);
        bool rightIsLeaf = (!p->right->left && !p->right->right);
        if (!leftIsLeaf || !rightIsLeaf) {
            std::cout << "  [Reject] Children of " << parentVal << " are not both leaves.\n";
            return false;
        }
        delete p->left;
        delete p->right;
        p->left = nullptr;
        p->right = nullptr;
        return true;
    }

    bool isFullBinaryTree() const {
        return isFullHelper(root);
    }

    void display(const char* label) const {
        std::vector<int> in;
        inorderHelper(root, in);
        int leaves = 0, internal = 0;
        countHelper(root, leaves, internal);

        std::cout << label << "\n  Level-order: [";
        if (root) {
            std::queue<Node*> q;
            q.push(root);
            bool first = true;
            while (!q.empty()) {
                Node* cur = q.front();
                q.pop();
                if (!first) std::cout << ", ";
                first = false;
                std::cout << cur->data;
                if (cur->left) q.push(cur->left);
                if (cur->right) q.push(cur->right);
            }
        }
        std::cout << "]\n  Inorder    : [";
        for (std::size_t i = 0; i < in.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << in[i];
        }
        std::cout << "]\n  Leaves(L)=" << leaves << ", Internal(I)=" << internal
                  << ", Total(N)=" << (leaves + internal)
                  << " | L==I+1? " << (leaves == internal + 1 ? "Yes" : "No")
                  << " | Full? " << (isFullBinaryTree() ? "Yes" : "No") << "\n";
    }
};

int main() {
    FullBinaryTree fbt;
    fbt.createRoot(10);
    fbt.insertPair(10, 20, 30);
    fbt.insertPair(20, 40, 50);
    fbt.display("After creating root 10 and inserting pairs (20,30) & (40,50):");

    std::cout << "\nSearch 50: " << (fbt.search(50) ? "Found" : "Not found") << "\n";

    std::cout << "\nUpdate 30 -> 35:\n";
    fbt.update(30, 35);
    fbt.display("After update 30 -> 35:");

    std::cout << "\nAttempt invalid deleteLeafPair(10) (child 20 is internal):\n";
    fbt.deleteLeafPair(10);

    std::cout << "\nValid deleteLeafPair(20) (removes 40 and 50 together):\n";
    fbt.deleteLeafPair(20);
    fbt.display("Final Full Binary Tree:");
    return 0;
}
