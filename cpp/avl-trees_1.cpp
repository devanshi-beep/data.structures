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
    if (bf > 1 && getBF(n->left) >= 0) return rightRotate(n);        // LL
    if (bf > 1 && getBF(n->left) < 0) {                              // LR
        n->left = leftRotate(n->left);
        return rightRotate(n);
    }
    if (bf < -1 && getBF(n->right) <= 0) return leftRotate(n);       // RR
    if (bf < -1 && getBF(n->right) > 0) {                            // RL
        n->right = rightRotate(n->right);
        return leftRotate(n);
    }
    return n;
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

void testCase(const char* label, int a, int b, int c) {
    Node* root = new Node(a);
    if (b < a) {
        root->left = new Node(b);
        if (c < b) root->left->left = new Node(c);
        else root->left->right = new Node(c);
        updateH(root->left);
    } else {
        root->right = new Node(b);
        if (c > b) root->right->right = new Node(c);
        else root->right->left = new Node(c);
        updateH(root->right);
    }
    root = rebalance(root);
    cout << label << " -> root=" << root->data
         << " (L=" << root->left->data << ", R=" << root->right->data
         << ", h=" << root->height << ")\n";
    freeTree(root);
}

int main() {
    testCase("LL (30,20,10)", 30, 20, 10);
    testCase("RR (10,20,30)", 10, 20, 30);
    testCase("LR (30,10,20)", 30, 10, 20);
    testCase("RL (10,30,20)", 10, 30, 20);
    return 0;
}