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

Node* search(Node* root, int key) {
    if (root == nullptr) return nullptr;
    if (root->data == key) return root;
    Node* found = search(root->left, key);
    return found != nullptr ? found : search(root->right, key);
}

bool insertPair(Node* root, int parentVal, int leftVal, int rightVal) {
    Node* p = search(root, parentVal);
    if (p == nullptr || p->left != nullptr || p->right != nullptr)
        return false; // parent must exist and be a leaf
    p->left = createNode(leftVal);
    p->right = createNode(rightVal);
    return true;
}

bool isLeaf(Node* n) {
    return n != nullptr && n->left == nullptr && n->right == nullptr;
}

bool deleteLeafPair(Node* root, int parentVal) {
    Node* p = search(root, parentVal);
    if (p == nullptr || !isLeaf(p->left) || !isLeaf(p->right))
        return false; // both children must exist and be leaves
    delete p->left;
    delete p->right;
    p->left = nullptr;
    p->right = nullptr;
    return true;
}

bool update(Node* root, int oldVal, int newVal) {
    Node* target = search(root, oldVal);
    if (target == nullptr) return false;
    target->data = newVal;
    return true;
}

bool isFull(Node* root) {
    if (root == nullptr) return true;
    if (isLeaf(root)) return true;
    if (root->left != nullptr && root->right != nullptr)
        return isFull(root->left) && isFull(root->right);
    return false;
}

void countNodes(Node* root, int& leaves, int& internal) {
    if (root == nullptr) return;
    if (isLeaf(root)) leaves++;
    else internal++;
    countNodes(root->left, leaves, internal);
    countNodes(root->right, leaves, internal);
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

void showStats(Node* root) {
    int leaves = 0, internal = 0;
    countNodes(root, leaves, internal);
    cout << "Level-order: "; levelOrder(root); cout << "\n";
    cout << "Inorder    : "; inorder(root); cout << "\n";
    cout << "Leaves=" << leaves << ", Internal=" << internal
         << ", L==I+1? " << (leaves == internal + 1 ? "Yes" : "No")
         << ", Full? " << (isFull(root) ? "Yes" : "No") << "\n";
}

int main() {
    Node* root = createNode(10);
    insertPair(root, 10, 20, 30);
    insertPair(root, 20, 40, 50);
    showStats(root);

    cout << "Try insertPair on internal node 10: "
         << (insertPair(root, 10, 60, 70) ? "OK" : "Rejected") << "\n";

    update(root, 30, 35);
    cout << "After update 30 -> 35: "; levelOrder(root); cout << "\n";

    deleteLeafPair(root, 20);
    cout << "After deleteLeafPair(20):\n";
    showStats(root);
    return 0;
}
