#include <iostream>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

struct CompleteBinaryTree {
    vector<int> arr;

    void insert(int val) { arr.push_back(val); }

    void printMapping() const {
        int n = static_cast<int>(arr.size());
        for (int i = 0; i < n; ++i) {
            int p = (i == 0) ? -1 : (i - 1) / 2;
            int l = 2 * i + 1;
            int r = 2 * i + 2;
            cout << "idx " << i << " (val=" << arr[i] << "): parent=";
            if (p >= 0) cout << arr[p]; else cout << "none";
            cout << ", left=";
            if (l < n) cout << arr[l]; else cout << "none";
            cout << ", right=";
            if (r < n) cout << arr[r]; else cout << "none";
            cout << "\n";
        }
    }
};

Node* buildFromArray(const vector<int>& arr, int idx) {
    if (idx >= static_cast<int>(arr.size())) return nullptr;
    Node* node = new Node(arr[idx]);
    node->left = buildFromArray(arr, 2 * idx + 1);
    node->right = buildFromArray(arr, 2 * idx + 2);
    return node;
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
    CompleteBinaryTree cbt;
    int vals[] = {10, 20, 30, 40, 50, 60};
    for (int v : vals) cbt.insert(v);

    cbt.printMapping();

    Node* root = buildFromArray(cbt.arr, 0);
    cout << "Pointer tree inorder: ";
    inorder(root);
    cout << "\n";

    freeTree(root);
    return 0;
}