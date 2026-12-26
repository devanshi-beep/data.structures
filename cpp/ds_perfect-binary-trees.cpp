#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
};

Node* createNode(int val) {
    Node* n = new Node();
    n->data = val;
    n->left = nullptr;
    n->right = nullptr;
    return n;
}

Node* buildFromArray(int vals[], int n, int i) {
    if (i >= n) return nullptr;
    Node* node = createNode(vals[i]);
    node->left = buildFromArray(vals, n, 2 * i + 1);
    node->right = buildFromArray(vals, n, 2 * i + 2);
    return node;
}

Node* buildPerfect(int vals[], int n, int h) {
    int required = (1 << (h + 1)) - 1;
    if (n != required) {
        cout << "Reject: height " << h << " needs " << required
             << " nodes, got " << n << "\n";
        return nullptr;
    }
    return buildFromArray(vals, n, 0);
}

int leftDepth(Node* root) {
    int d = 0;
    while (root != nullptr) {
        d++;
        root = root->left;
    }
    return d;
}

bool isPerfect(Node* root, int depth, int level) {
    if (root == nullptr) return true;
    if (root->left == nullptr && root->right == nullptr)
        return depth == level + 1;
    if (root->left == nullptr || root->right == nullptr)
        return false;
    return isPerfect(root->left, depth, level + 1) &&
           isPerfect(root->right, depth, level + 1);
}

bool search(Node* root, int key) {
    if (root == nullptr) return false;
    if (root->data == key) return true;
    return search(root->left, key) || search(root->right, key);
}

bool update(Node* root, int oldVal, int newVal) {
    if (root == nullptr) return false;
    if (root->data == oldVal) { root->data = newVal; return true; }
    return update(root->left, oldVal, newVal) || update(root->right, oldVal, newVal);
}

void trimLastLevel(Node* root) {
    if (root == nullptr || root->left == nullptr) return;
    if (root->left->left == nullptr && root->right->right == nullptr) {
        delete root->left;
        delete root->right;
        root->left = nullptr;
        root->right = nullptr;
        return;
    }
    trimLastLevel(root->left);
    trimLastLevel(root->right);
}

void inorder(Node* root) {
    if (root == nullptr) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

void levelOrder(Node* root) {
    if (root == nullptr) return;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        cout << curr->data << " ";
        if (curr->left != nullptr) q.push(curr->left);
        if (curr->right != nullptr) q.push(curr->right);
    }
}

void showInfo(Node* root, int h) {
    int d = leftDepth(root);
    cout << "Level-order: "; levelOrder(root); cout << "\n";
    cout << "Inorder    : "; inorder(root); cout << "\n";
    cout << "Height=" << h << ", Expected nodes=" << ((1 << (h + 1)) - 1)
         << ", Perfect? " << (isPerfect(root, d, 0) ? "Yes" : "No") << "\n";
}

int main() {
    int badVals[] = {10, 20, 30, 40, 50};
    buildPerfect(badVals, 5, 2);

    int vals[] = {10, 20, 30, 40, 50, 60, 70};
    int h = 2;
    Node* root = buildPerfect(vals, 7, h);
    showInfo(root, h);

    cout << "Search 60: " << (search(root, 60) ? "Found" : "Not found") << "\n";
    update(root, 30, 35);
    cout << "After update 30 -> 35: "; levelOrder(root); cout << "\n";

    // Remove entire bottom level to keep the tree perfect
    trimLastLevel(root);
    h--;
    cout << "After trimLastLevel:\n";
    showInfo(root, h);
    return 0;
}
