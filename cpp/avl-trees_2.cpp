#include <algorithm>
#include <iostream>
using namespace std;

struct Node {
    int data;
    int height;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), height(1), left(nullptr), right(nullptr) {}
};

int h(const Node* n) { return n ? n->height : 0; }
int getBF(const Node* n) { return n ? h(n->left) - h(n->right) : 0; }
void updateH(Node* n) { n->height = 1 + max(h(n->left), h(n->right)); }

Node* rightRotate(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;
    x->right = y;
    y->left = T2;
    updateH(y);
    updateH(x);
    return x;
}

Node* leftRotate(Node* x) {
    Node* y = x->right;
    Node* T2 = y->left;
    y->left = x;
    x->right = T2;
    updateH(x);
    updateH(y);
    return y;
}

Node* insertAVL(Node* node, int key) {
    if (!node) return new Node(key);
    if (key < node->data) node->left = insertAVL(node->left, key);
    else if (key > node->data) node->right = insertAVL(node->right, key);
    else return node;

    updateH(node);
    int bf = getBF(node);
    if (bf > 1 && key < node->left->data) return rightRotate(node);
    if (bf < -1 && key > node->right->data) return leftRotate(node);
    if (bf > 1 && key > node->left->data) {
        node->left = leftRotate(node->left);
        return rightRotate(node);
    }
    if (bf < -1 && key < node->right->data) {
        node->right = rightRotate(node->right);
        return leftRotate(node);
    }
    return node;
}

void inorder(const Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->data << "(bf=" << getBF(root) << ") ";
    inorder(root->right);
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = nullptr;
    int keys[] = {10, 20, 30, 40, 50, 25};
    for (int k : keys) root = insertAVL(root, k);

    cout << "Root: " << root->data << ", Height: " << root->height << "\n";
    cout << "Inorder: ";
    inorder(root);
    cout << "\n";

    freeTree(root);
    return 0;
}