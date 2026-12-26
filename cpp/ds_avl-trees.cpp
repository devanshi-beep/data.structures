#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int data;
    int height;
    Node* left;
    Node* right;
};

int getHeight(Node* n) {
    return n == nullptr ? 0 : n->height;
}

int getBalance(Node* n) {
    return n == nullptr ? 0 : getHeight(n->left) - getHeight(n->right);
}

void updateHeight(Node* n) {
    int lh = getHeight(n->left);
    int rh = getHeight(n->right);
    n->height = (lh > rh ? lh : rh) + 1;
}

Node* createNode(int val) {
    Node* n = new Node();
    n->data = val;
    n->height = 1;
    n->left = nullptr;
    n->right = nullptr;
    return n;
}

Node* rightRotate(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;

    x->right = y;
    y->left = T2;

    updateHeight(y);
    updateHeight(x);
    return x;
}

Node* leftRotate(Node* x) {
    Node* y = x->right;
    Node* T2 = y->left;

    y->left = x;
    x->right = T2;

    updateHeight(x);
    updateHeight(y);
    return y;
}

Node* rebalance(Node* node) {
    updateHeight(node);
    int bf = getBalance(node);

    // Left-heavy
    if (bf > 1) {
        if (getBalance(node->left) < 0)
            node->left = leftRotate(node->left); // LR case
        return rightRotate(node);                // LL case
    }
    // Right-heavy
    if (bf < -1) {
        if (getBalance(node->right) > 0)
            node->right = rightRotate(node->right); // RL case
        return leftRotate(node);                    // RR case
    }
    return node;
}

Node* insert(Node* root, int val) {
    if (root == nullptr) return createNode(val);
    if (val < root->data) root->left = insert(root->left, val);
    else if (val > root->data) root->right = insert(root->right, val);
    else return root;
    return rebalance(root);
}

Node* findMin(Node* root) {
    while (root->left != nullptr) root = root->left;
    return root;
}

Node* deleteNode(Node* root, int key) {
    if (root == nullptr) return nullptr;

    if (key < root->data) {
        root->left = deleteNode(root->left, key);
    } else if (key > root->data) {
        root->right = deleteNode(root->right, key);
    } else {
        if (root->left == nullptr || root->right == nullptr) {
            Node* temp = root->left != nullptr ? root->left : root->right;
            delete root;
            return temp;
        }
        Node* succ = findMin(root->right);
        root->data = succ->data;
        root->right = deleteNode(root->right, succ->data);
    }
    return rebalance(root);
}

bool search(Node* root, int key) {
    if (root == nullptr) return false;
    if (root->data == key) return true;
    return key < root->data ? search(root->left, key) : search(root->right, key);
}

Node* update(Node* root, int oldVal, int newVal) {
    if (!search(root, oldVal) || search(root, newVal)) return root;
    root = deleteNode(root, oldVal);
    return insert(root, newVal);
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
        cout << curr->data << ":" << getBalance(curr) << " ";
        if (curr->left != nullptr) q.push(curr->left);
        if (curr->right != nullptr) q.push(curr->right);
    }
}

int main() {
    Node* root = nullptr;
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) root = insert(root, vals[i]);

    cout << "After sorted inserts (RR): "; inorder(root); cout << "\n";
    cout << "Level-order (val:bf)     : "; levelOrder(root); cout << "\n";
    cout << "Height = " << getHeight(root) << "\n";

    cout << "Search 40: " << (search(root, 40) ? "Found" : "Not found") << "\n";

    root = update(root, 30, 35);
    cout << "After update 30 -> 35    : "; inorder(root); cout << "\n";

    root = deleteNode(root, 20);
    cout << "After delete 20 (val:bf) : "; levelOrder(root); cout << "\n";

    // LR test: 30, 10, 20
    Node* t = nullptr;
    t = insert(t, 30); t = insert(t, 10); t = insert(t, 20);
    cout << "LR test (30,10,20)       : "; levelOrder(t); cout << "\n";

    // RL test: +50, +40
    t = insert(t, 50); t = insert(t, 40);
    cout << "RL test (+50,+40)        : "; levelOrder(t); cout << "\n";
    return 0;
}
