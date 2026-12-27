#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

Node* buildBalanced(const vector<int>& arr, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;
    Node* node = new Node(arr[mid]);
    node->left = buildBalanced(arr, lo, mid - 1);
    node->right = buildBalanced(arr, mid + 1, hi);
    return node;
}

int height(Node* node) {
    if (!node) return 0;
    return 1 + max(height(node->left), height(node->right));
}

void inorder(Node* node) {
    if (!node) return;
    inorder(node->left);
    cout << node->val << " ";
    inorder(node->right);
}

void preorder(Node* node) {
    if (!node) return;
    cout << node->val << " ";
    preorder(node->left);
    preorder(node->right);
}

void freeTree(Node* node) {
    if (!node) return;
    freeTree(node->left);
    freeTree(node->right);
    delete node;
}

int main() {
    vector<int> sorted = {10, 20, 30, 40, 50, 60, 70};
    int n = static_cast<int>(sorted.size());

    Node* root = buildBalanced(sorted, 0, n - 1);

    cout << "Preorder: ";
    preorder(root);
    cout << endl;

    cout << "Inorder: ";
    inorder(root);
    cout << endl;

    cout << "Root: " << root->val << ", Height: " << height(root) << endl;

    freeTree(root);
    return 0;
}