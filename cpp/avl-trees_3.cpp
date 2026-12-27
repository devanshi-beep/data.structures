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

Node* rebalance(Node* n) {
    updateH(n);
    int bf = getBF(n);
    if (bf > 1 && getBF(n->left) >= 0) return rightRotate(n);
    if (bf > 1 && getBF(n->left) < 0) {
        n->left = leftRotate(n->left);
        return rightRotate(n);
    }
    if (bf < -1 && getBF(n->right) <= 0) return leftRotate(n);
    if (bf < -1 && getBF(n->right) > 0) {
        n->right = rightRotate(n->right);
        return leftRotate(n);
    }
    return n;
}

Node* insertAVL(Node* node, int key) {
    if (!node) return new Node(key);
    if (key < node->data) node->left = insertAVL(node->left, key);
    else if (key > node->data) node->right = insertAVL(node->right, key);
    else return node;
    return rebalance(node);
}

Node* findMin(Node* n) {
    while (n->left) n = n->left;
    return n;
}

Node* deleteAVL(Node* node, int key) {
    if (!node) return nullptr;
    if (key < node->data) {
        node->left = deleteAVL(node->left, key);
    } else if (key > node->data) {
        node->right = deleteAVL(node->right, key);
    } else {
        if (!node->left || !node->right) {
            Node* temp = node->left ? node->left : node->right;
            delete node;
            return temp;
        }
        Node* succ = findMin(node->right);
        node->data = succ->data;
        node->right = deleteAVL(node->right, succ->data);
    }
    return rebalance(node);
}

void inorder(const Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->data << " ";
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
    int keys[] = {9, 5, 10, 0, 6, 11, -1, 1, 2};
    for (int k : keys) root = insertAVL(root, k);

    cout << "Before delete (root=" << root->data << ", h=" << root->height << "): ";
    inorder(root); cout << "\n";

    root = deleteAVL(root, 10);
    cout << "After del 10  (root=" << root->data << ", h=" << root->height << "): ";
    inorder(root); cout << "\n";

    root = deleteAVL(root, 9);
    cout << "After del 9   (root=" << root->data << ", h=" << root->height << "): ";
    inorder(root); cout << "\n";

    freeTree(root);
    return 0;
}