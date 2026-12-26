#include <iostream>
#include <queue>
#include <vector>

class PerfectBinaryTree {
private:
    struct Node {
        int data;
        Node* left;
        Node* right;
        explicit Node(int val) : data(val), left(nullptr), right(nullptr) {}
    };

    Node* root;
    int heightVal; // edge-count height (-1 when empty)

    void clearSubtree(Node* node) {
        if (!node) return;
        clearSubtree(node->left);
        clearSubtree(node->right);
        delete node;
    }

    static std::size_t expectedNodesForHeight(int h) {
        if (h < 0) return 0;
        return (static_cast<std::size_t>(1) << (h + 1)) - 1;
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

    int leftSpineDepth(Node* node) const {
        int d = 0;
        while (node) {
            ++d;
            node = node->left;
        }
        return d;
    }

    bool isPerfectHelper(Node* node, int expectedDepth, int level) const {
        if (!node) return true;
        if (!node->left && !node->right) {
            return (expectedDepth == level + 1); // leaf must sit at exact bottom level
        }
        if (!node->left || !node->right) {
            return false; // internal node must have both children
        }
        return isPerfectHelper(node->left, expectedDepth, level + 1) &&
               isPerfectHelper(node->right, expectedDepth, level + 1);
    }

    void inorderHelper(Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderHelper(node->left, out);
        out.push_back(node->data);
        inorderHelper(node->right, out);
    }

    std::size_t countNodes(Node* node) const {
        if (!node) return 0;
        return 1 + countNodes(node->left) + countNodes(node->right);
    }

public:
    PerfectBinaryTree() : root(nullptr), heightVal(-1) {}
    PerfectBinaryTree(const PerfectBinaryTree&) = delete;
    PerfectBinaryTree& operator=(const PerfectBinaryTree&) = delete;
    ~PerfectBinaryTree() { clear(); }

    void clear() {
        clearSubtree(root);
        root = nullptr;
        heightVal = -1;
    }

    // Builds a strictly perfect binary tree of edge-height h (requires 2^(h+1) - 1 values)
    bool buildPerfect(int h, const std::vector<int>& values) {
        std::size_t need = expectedNodesForHeight(h);
        if (values.size() != need) {
            std::cout << "  [Reject] Height " << h << " requires exactly " << need
                      << " nodes, got " << values.size() << ".\n";
            return false;
        }
        clear();
        heightVal = h;
        if (need == 0) return true;

        std::vector<Node*> nodes(need, nullptr);
        for (std::size_t i = 0; i < need; ++i) {
            nodes[i] = new Node(values[i]);
        }
        for (std::size_t i = 0; i < need; ++i) {
            std::size_t l = 2 * i + 1;
            std::size_t r = 2 * i + 2;
            if (l < need) nodes[i]->left = nodes[l];
            if (r < need) nodes[i]->right = nodes[r];
        }
        root = nodes[0];
        return true;
    }

    // Explains why single-node insert violates perfection
    bool tryInsertSingle(int val) {
        std::cout << "  [Reject] Single-node insert(" << val
                  << ") breaks perfection: node count becomes N+1 != 2^(h+1)-1.\n";
        return false;
    }

    // Explains why single-node delete violates perfection
    bool tryDeleteSingle(int val) {
        std::cout << "  [Reject] Single-node delete(" << val
                  << ") breaks perfection: leaves would sit at mixed depths.\n";
        return false;
    }

    // Valid structural deletion: remove the entire bottom level at once
    bool trimLastLevel() {
        if (!root) return false;
        if (heightVal == 0) {
            clear();
            return true;
        }
        std::queue<Node*> q;
        q.push(root);
        while (!q.empty()) {
            Node* cur = q.front();
            q.pop();
            if (cur->left && !cur->left->left) {
                delete cur->left;
                delete cur->right;
                cur->left = nullptr;
                cur->right = nullptr;
            } else if (cur->left) {
                q.push(cur->left);
                q.push(cur->right);
            }
        }
        --heightVal;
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

    bool isPerfect() const {
        if (!root) return true;
        int d = leftSpineDepth(root);
        return isPerfectHelper(root, d, 0);
    }

    void display(const char* label) const {
        std::vector<int> in;
        inorderHelper(root, in);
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
        std::size_t n = countNodes(root);
        std::cout << "]\n  Height=" << heightVal << ", Nodes=" << n
                  << " (2^(h+1)-1=" << expectedNodesForHeight(heightVal)
                  << "), Perfect? " << (isPerfect() ? "Yes" : "No") << "\n";
    }
};

int main() {
    PerfectBinaryTree pbt;

    std::cout << "Attempt buildPerfect with 5 nodes (10..50):\n";
    pbt.buildPerfect(2, {10, 20, 30, 40, 50});

    std::cout << "\nBuild valid height-2 perfect tree (7 nodes: 10..70):\n";
    pbt.buildPerfect(2, {10, 20, 30, 40, 50, 60, 70});
    pbt.display("Height-2 Perfect Binary Tree:");

    std::cout << "\nSearch 60: " << (pbt.search(60) ? "Found" : "Not found") << "\n";

    pbt.update(30, 35);
    pbt.display("\nAfter update 30 -> 35:");

    std::cout << "\nSingle-node mutation guards:\n";
    pbt.tryInsertSingle(80);
    pbt.tryDeleteSingle(20);

    std::cout << "\nTrim entire bottom level (valid perfection-preserving delete):\n";
    pbt.trimLastLevel();
    pbt.display("Height-1 Perfect Binary Tree:");
    return 0;
}
