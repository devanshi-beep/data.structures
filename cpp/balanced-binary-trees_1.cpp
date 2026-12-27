#include <algorithm>
#include <cstdlib>
#include <iostream>

using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

int checkHeight(Node* node) {
    if (!node) return 0;

    int lh = checkHeight(node->left);
    if (lh == -1) return -1;

    int rh = checkHeight(node->right);
    if (rh == -1) return -1;

    if (abs(lh - rh) > 1) return -1;
    return 1 + max(lh, rh);
}

bool isBalanced(Node* root) {
    return checkHeight(root) != -1;
}

void freeTree(Node* node) {
    if (!node) return;
    freeTree(node->left);
    freeTree(node->right);
    delete node;
}

int main() {
    // Balanced tree: root 3, left 2 (left 1), right 4
    Node* balanced = new Node(3);
    balanced->left = new Node(2);
    balanced->right = new Node(4);
    balanced->left->left = new Node(1);

    // Unbalanced tree: 10 -> 20 -> 30 (right-heavy)
    Node* unbalanced = new Node(10);
    unbalanced->right = new Node(20);
    unbalanced->right->right = new Node(30);

    cout << "Tree 1 balanced: " << (isBalanced(balanced) ? "Yes" : "No")
         << " (height = " << checkHeight(balanced) << ")" << endl;
    cout << "Tree 2 balanced: " << (isBalanced(unbalanced) ? "Yes" : "No")
         << " (sentinel = " << checkHeight(unbalanced) << ")" << endl;

    freeTree(balanced);
    freeTree(unbalanced);
    return 0;
}