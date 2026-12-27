#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

int leftmostDepth(const Node* node) {
    int d = 0;
    while (node) {
        ++d;
        node = node->left;
    }
    return d;
}

bool isPerfectRec(const Node* node, int depth, int level) {
    if (!node) return true;
    if (!node->left && !node->right) return depth == level + 1;
    if (!node->left || !node->right) return false;
    return isPerfectRec(node->left, depth, level + 1) &&
           isPerfectRec(node->right, depth, level + 1);
}

bool isPerfect(const Node* root) {
    int d = leftmostDepth(root);
    return isPerfectRec(root, d, 0);
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->left = new Node(6);
    root->right->right = new Node(7);

    cout << "Tree 1 (7 nodes, h=2) is perfect: " << (isPerfect(root) ? "Yes" : "No") << "\n";

    // Remove one leaf -> now 6 nodes (complete, but not perfect)
    delete root->right->right;
    root->right->right = nullptr;
    cout << "Tree 2 (6 nodes) is perfect: " << (isPerfect(root) ? "Yes" : "No") << "\n";

    freeTree(root);
    return 0;
}