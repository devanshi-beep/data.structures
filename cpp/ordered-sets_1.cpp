#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int key, h, sz;
    Node *left, *right;
    explicit Node(int k) : key(k), h(1), sz(1), left(nullptr), right(nullptr) {}
};

int ht(Node* t) { return t ? t->h : 0; }
int sz(Node* t) { return t ? t->sz : 0; }
void pull(Node* t) {
    t->h = 1 + max(ht(t->left), ht(t->right));
    t->sz = 1 + sz(t->left) + sz(t->right);
}
Node* rotR(Node* y) {
    Node* x = y->left; y->left = x->right; x->right = y;
    pull(y); pull(x); return x;
}
Node* rotL(Node* x) {
    Node* y = x->right; x->right = y->left; y->left = x;
    pull(x); pull(y); return y;
}
Node* insertNode(Node* t, int k) {
    if (!t) return new Node(k);
    if (k < t->key) t->left = insertNode(t->left, k);
    else if (k > t->key) t->right = insertNode(t->right, k);
    else return t;
    pull(t);
    int bf = ht(t->left) - ht(t->right);
    if (bf > 1 && k < t->left->key) return rotR(t);
    if (bf < -1 && k > t->right->key) return rotL(t);
    if (bf > 1) { t->left = rotL(t->left); return rotR(t); }
    if (bf < -1) { t->right = rotR(t->right); return rotL(t); }
    return t;
}
int kthSmallest(Node* t, int k) {
    int leftSz = sz(t->left);
    if (k == leftSz + 1) return t->key;
    return (k <= leftSz) ? kthSmallest(t->left, k) : kthSmallest(t->right, k - leftSz - 1);
}

int main() {
    Node* root = nullptr;
    vector<int> vals = {40, 10, 30, 20, 50, 15};
    for (int v : vals) root = insertNode(root, v);
    cout << "1st smallest: " << kthSmallest(root, 1) << '\n';
    cout << "3rd smallest: " << kthSmallest(root, 3) << '\n';
    cout << "6th smallest: " << kthSmallest(root, 6) << '\n';
    return 0;
}
