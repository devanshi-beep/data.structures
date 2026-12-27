#include <climits>
#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

bool isValidBST(const Node* node, long long low, long long high) {
    if (!node) return true;
    if (node->data <= low || node->data >= high) return false;
    return isValidBST(node->left, low, node->data) &&
           isValidBST(node->right, node->data, high);
}

const Node* findLCA(const Node* root, int p, int q) {
    const Node* curr = root;
    while (curr) {
        if (p < curr->data && q < curr->data) curr = curr->left;
        else if (p > curr->data && q > curr->data) curr = curr->right;
        else return curr;
    }
    return nullptr;
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = new Node(20);
    root->left = new Node(10);
    root->right = new Node(30);
    root->left->left = new Node(5);
    root->left->right = new Node(15);
    root->right->right = new Node(40);

    cout << "Valid BST: " << (isValidBST(root, LLONG_MIN, LLONG_MAX) ? "Yes" : "No") << "\n";

    const Node* lca1 = findLCA(root, 5, 15);
    const Node* lca2 = findLCA(root, 5, 40);
    cout << "LCA(5, 15): " << (lca1 ? lca1->data : -1) << "\n";
    cout << "LCA(5, 40): " << (lca2 ? lca2->data : -1) << "\n";

    root->left->right->data = 25;
    cout << "After corrupting 15->25, Valid BST: "
         << (isValidBST(root, LLONG_MIN, LLONG_MAX) ? "Yes" : "No") << "\n";

    freeTree(root);
    return 0;
}