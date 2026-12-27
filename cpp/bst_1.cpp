#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

Node* insertNode(Node* root, int key) {
    if (!root) return new Node(key);
    if (key < root->data) root->left = insertNode(root->left, key);
    else if (key > root->data) root->right = insertNode(root->right, key);
    return root;
}

Node* searchNode(Node* root, int key) {
    Node* curr = root;
    while (curr) {
        if (key == curr->data) return curr;
        curr = (key < curr->data) ? curr->left : curr->right;
    }
    return nullptr;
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
    int keys[] = {50, 30, 70, 20, 40, 60, 80};
    for (int k : keys) root = insertNode(root, k);

    cout << "Inorder: ";
    inorder(root);
    cout << "\n";

    cout << "Search 40: " << (searchNode(root, 40) ? "Found" : "Not found") << "\n";
    cout << "Search 25: " << (searchNode(root, 25) ? "Found" : "Not found") << "\n";

    freeTree(root);
    return 0;
}