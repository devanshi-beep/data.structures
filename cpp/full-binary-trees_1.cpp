#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

bool isFull(const Node* root) {
    if (!root) return true;
    if (!root->left && !root->right) return true;
    if (root->left && root->right) {
        return isFull(root->left) && isFull(root->right);
    }
    return false;
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* full = new Node(1);
    full->left = new Node(2);
    full->right = new Node(3);
    full->left->left = new Node(4);
    full->left->right = new Node(5);

    cout << "Tree 1 is full: " << (isFull(full) ? "Yes" : "No") << "\n";

    // Add a single child to node 3 -> violates full property
    full->right->left = new Node(6);
    cout << "Tree 2 (after adding 6) is full: " << (isFull(full) ? "Yes" : "No") << "\n";

    freeTree(full);
    return 0;
}