#include <iostream>
using namespace std;

struct Node {
    int key, subtreeSize;
    Node *left, *right;
};

int getSize(Node* root) {
    return root == NULL ? 0 : root->subtreeSize;
}

void updateSize(Node* root) {
    if (root != NULL)
        root->subtreeSize = 1 + getSize(root->left) + getSize(root->right);
}

Node* insertNode(Node* root, int key) {
    if (root == NULL) {
        Node* node = new Node{key, 1, NULL, NULL};
        return node;
    }
    if (key < root->key) root->left = insertNode(root->left, key);
    else if (key > root->key) root->right = insertNode(root->right, key);
    updateSize(root);
    return root;
}

Node* findMin(Node* root) {
    while (root->left != NULL) root = root->left;
    return root;
}

Node* deleteNode(Node* root, int key) {
    if (root == NULL) return NULL;
    if (key < root->key) root->left = deleteNode(root->left, key);
    else if (key > root->key) root->right = deleteNode(root->right, key);
    else {
        if (root->left == NULL) {
            Node* temp = root->right;
            delete root;
            return temp;
        }
        if (root->right == NULL) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        Node* succ = findMin(root->right);
        root->key = succ->key;
        root->right = deleteNode(root->right, succ->key);
    }
    updateSize(root);
    return root;
}

int kthSmallest(Node* root, int k) {
    if (root == NULL) return -1;
    int leftSize = getSize(root->left);
    if (k < leftSize) return kthSmallest(root->left, k);
    if (k == leftSize) return root->key;
    return kthSmallest(root->right, k - leftSize - 1);
}

int countLess(Node* root, int x) {
    if (root == NULL) return 0;
    if (x <= root->key) return countLess(root->left, x);
    return 1 + getSize(root->left) + countLess(root->right, x);
}

void inorder(Node* root) {
    if (root == NULL) return;
    inorder(root->left);
    cout << root->key << " ";
    inorder(root->right);
}

int main() {
    Node* root = NULL;
    int vals[] = {30, 10, 50, 20, 40};
    for (int i = 0; i < 5; i++) root = insertNode(root, vals[i]);

    cout << "Inorder: ";
    inorder(root);
    cout << "\nkthSmallest(1): " << kthSmallest(root, 1) << endl;
    cout << "countLess(35): " << countLess(root, 35) << endl;

    root = deleteNode(root, 20);
    cout << "After deleting 20, Inorder: ";
    inorder(root);
    cout << "\nkthSmallest(1): " << kthSmallest(root, 1) << endl;
    cout << "countLess(40): " << countLess(root, 40) << endl;
    return 0;
}