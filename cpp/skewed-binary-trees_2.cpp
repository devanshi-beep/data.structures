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

void collectInorder(Node* node, vector<int>& vals) {
    if (!node) return;
    collectInorder(node->left, vals);
    vals.push_back(node->val);
    collectInorder(node->right, vals);
}

Node* buildBalanced(const vector<int>& vals, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = lo + (hi - lo) / 2;
    Node* node = new Node(vals[mid]);
    node->left = buildBalanced(vals, lo, mid - 1);
    node->right = buildBalanced(vals, mid + 1, hi);
    return node;
}

int height(Node* node) {
    if (!node) return 0;
    return 1 + max(height(node->left), height(node->right));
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
    // Build a right-skewed BST: 10 -> 20 -> 30 -> 40 -> 50 -> 60 -> 70
    vector<int> keys = {10, 20, 30, 40, 50, 60, 70};
    Node* skewed = new Node(keys[0]);
    Node* tail = skewed;
    for (int i = 1; i < static_cast<int>(keys.size()); ++i) {
        tail->right = new Node(keys[i]);
        tail = tail->right;
    }

    cout << "Skewed height: " << height(skewed) << endl;

    vector<int> sortedVals;
    collectInorder(skewed, sortedVals);
    Node* balanced = buildBalanced(sortedVals, 0, static_cast<int>(sortedVals.size()) - 1);

    cout << "Balanced height: " << height(balanced) << endl;
    cout << "Balanced root: " << balanced->val << endl;
    cout << "Balanced preorder: ";
    preorder(balanced);
    cout << endl;

    freeTree(skewed);
    freeTree(balanced);
    return 0;
}