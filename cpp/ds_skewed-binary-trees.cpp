#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
};

Node* newNode(int val) {
    Node* temp = new Node;
    temp->data = val;
    temp->left = nullptr;
    temp->right = nullptr;
    return temp;
}

Node* insertRightSkew(Node* root, int val) {
    if (root == nullptr) return newNode(val);
    Node* cur = root;
    while (cur->right != nullptr) cur = cur->right;
    cur->right = newNode(val);
    return root;
}

int height(Node* root) {
    if (root == nullptr) return 0;
    int lh = height(root->left);
    int rh = height(root->right);
    return 1 + (lh > rh ? lh : rh);
}

bool search(Node* root, int val) {
    if (root == nullptr) return false;
    if (root->data == val) return true;
    if (val < root->data) return search(root->left, val);
    return search(root->right, val);
}

void storeInorder(Node* root, int arr[], int &idx) {
    if (root == nullptr) return;
    storeInorder(root->left, arr, idx);
    arr[idx++] = root->data;
    storeInorder(root->right, arr, idx);
}

void inorder(Node* root) {
    if (root == nullptr) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

Node* buildBalanced(int arr[], int start, int end) {
    if (start > end) return nullptr;
    int mid = (start + end) / 2;
    Node* root = newNode(arr[mid]);
    root->left = buildBalanced(arr, start, mid - 1);
    root->right = buildBalanced(arr, mid + 1, end);
    return root;
}

int main() {
    int vals[] = {10, 20, 30, 40, 50};
    int n = 5;

    // 1. Build a right-skewed BST (height = n)
    Node* skewed = nullptr;
    for (int i = 0; i < n; i++) {
        skewed = insertRightSkew(skewed, vals[i]);
    }
    cout << "Skewed root: " << skewed->data << " | height: " << height(skewed) << endl;
    cout << "Skewed inorder: ";
    inorder(skewed);
    cout << endl;
    cout << "Search 50 in skewed: " << (search(skewed, 50) ? "Found" : "Not Found") << endl;

    // 2. Convert skewed tree into a balanced BST
    int arr[100];
    int idx = 0;
    storeInorder(skewed, arr, idx);
    Node* balanced = buildBalanced(arr, 0, idx - 1);

    cout << "Balanced root: " << balanced->data << " | height: " << height(balanced) << endl;
    cout << "Balanced inorder: ";
    inorder(balanced);
    cout << endl;
    return 0;
}
