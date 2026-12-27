#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

Node* buildFullTree(int n, int& nextVal) {
    if (n <= 0) return nullptr;
    Node* root = new Node(nextVal++);
    if (n == 1) return root;

    int leftSize = (n - 1) / 2;
    if (leftSize % 2 == 0) leftSize -= 1;
    int rightSize = n - 1 - leftSize;

    root->left = buildFullTree(leftSize, nextVal);
    root->right = buildFullTree(rightSize, nextVal);
    return root;
}

void countStats(const Node* root, int& leaves, int& internal) {
    if (!root) return;
    if (!root->left && !root->right) {
        ++leaves;
        return;
    }
    ++internal;
    countStats(root->left, leaves, internal);
    countStats(root->right, leaves, internal);
}

void preorder(const Node* root) {
    if (!root) return;
    cout << root->data << " ";
    preorder(root->left);
    preorder(root->right);
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    int nextVal = 1;
    int totalNodes = 9;
    Node* root = buildFullTree(totalNodes, nextVal);

    int leaves = 0, internal = 0;
    countStats(root, leaves, internal);

    cout << "Preorder: "; preorder(root); cout << "\n";
    cout << "Total (N):    " << totalNodes << "\n";
    cout << "Internal (I): " << internal << "\n";
    cout << "Leaves (L):   " << leaves << "\n";
    cout << "Theorem L == I + 1: " << (leaves == internal + 1 ? "Holds" : "Violated") << "\n";

    freeTree(root);
    return 0;
}