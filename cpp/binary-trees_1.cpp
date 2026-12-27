#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

void inorder(const Node* root) {
    if (!root) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

void preorder(const Node* root) {
    if (!root) return;
    cout << root->data << " ";
    preorder(root->left);
    preorder(root->right);
}

void postorder(const Node* root) {
    if (!root) return;
    postorder(root->left);
    postorder(root->right);
    cout << root->data << " ";
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->right = new Node(6);

    cout << "Inorder:   "; inorder(root);   cout << "\n";
    cout << "Preorder:  "; preorder(root);  cout << "\n";
    cout << "Postorder: "; postorder(root); cout << "\n";

    freeTree(root);
    return 0;
}