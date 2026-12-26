#include <iostream>
#include <cstdlib>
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

int height(Node* root) {
    if (root == nullptr) return 0;
    int lh = height(root->left);
    int rh = height(root->right);
    return 1 + (lh > rh ? lh : rh);
}

bool isBalanced(Node* root) {
    if (root == nullptr) return true;
    int lh = height(root->left);
    int rh = height(root->right);
    if (abs(lh - rh) > 1) return false;
    return isBalanced(root->left) && isBalanced(root->right);
}

Node* buildBalanced(int arr[], int start, int end) {
    if (start > end) return nullptr;
    int mid = (start + end) / 2;
    Node* root = newNode(arr[mid]);
    root->left = buildBalanced(arr, start, mid - 1);
    root->right = buildBalanced(arr, mid + 1, end);
    return root;
}

void inorder(Node* root) {
    if (root == nullptr) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

void storeInorder(Node* root, int arr[], int &idx) {
    if (root == nullptr) return;
    storeInorder(root->left, arr, idx);
    arr[idx++] = root->data;
    storeInorder(root->right, arr, idx);
}

Node* rebalance(Node* root) {
    int arr[100];
    int n = 0;
    storeInorder(root, arr, n);
    return buildBalanced(arr, 0, n - 1);
}

bool search(Node* root, int val) {
    if (root == nullptr) return false;
    if (root->data == val) return true;
    if (val < root->data) return search(root->left, val);
    return search(root->right, val);
}

Node* insertNode(Node* root, int val) {
    if (root == nullptr) return newNode(val);
    if (val < root->data) root->left = insertNode(root->left, val);
    else if (val > root->data) root->right = insertNode(root->right, val);
    return root;
}

Node* minNode(Node* root) {
    while (root->left != nullptr) root = root->left;
    return root;
}

Node* deleteNode(Node* root, int val) {
    if (root == nullptr) return nullptr;
    if (val < root->data) {
        root->left = deleteNode(root->left, val);
    } else if (val > root->data) {
        root->right = deleteNode(root->right, val);
    } else {
        if (root->left == nullptr) {
            Node* temp = root->right;
            delete root;
            return temp;
        }
        if (root->right == nullptr) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        Node* temp = minNode(root->right);
        root->data = temp->data;
        root->right = deleteNode(root->right, temp->data);
    }
    return root;
}

void show(Node* root, string label) {
    cout << label << ": ";
    inorder(root);
    cout << "| height=" << height(root)
         << " | balanced=" << (isBalanced(root) ? "Yes" : "No") << endl;
}

int main() {
    int arr[] = {10, 20, 30, 40, 50};
    int n = 5;
    Node* root = buildBalanced(arr, 0, n - 1);
    show(root, "1. Build");

    cout << "2. Search 30: " << (search(root, 30) ? "Found" : "Not Found") << endl;

    root = insertNode(root, 60);
    root = insertNode(root, 70);
    show(root, "3. After insert 60,70");

    root = rebalance(root);
    show(root, "4. After rebalance");

    // Update 30 -> 35
    root = deleteNode(root, 30);
    root = insertNode(root, 35);
    root = rebalance(root);
    show(root, "5. Update 30->35");

    // Delete 20
    root = deleteNode(root, 20);
    root = rebalance(root);
    show(root, "6. Delete 20");
    return 0;
}
