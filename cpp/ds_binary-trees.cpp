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

Node* insert(Node* root, int val) {
    if (root == nullptr) return createNode(val);

    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        if (curr->left == nullptr) {
            curr->left = createNode(val);
            return root;
        }
        q.push(curr->left);
        if (curr->right == nullptr) {
            curr->right = createNode(val);
            return root;
        }
        q.push(curr->right);
    }
    return root;
}

Node* search(Node* root, int key) {
    if (root == nullptr) return nullptr;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        if (curr->data == key) return curr;
        if (curr->left != nullptr) q.push(curr->left);
        if (curr->right != nullptr) q.push(curr->right);
    }
    return nullptr;
}

bool update(Node* root, int oldVal, int newVal) {
    Node* target = search(root, oldVal);
    if (target == nullptr) return false;
    target->data = newVal;
    return true;
}

Node* deleteNode(Node* root, int key) {
    if (root == nullptr) return nullptr;
    if (root->left == nullptr && root->right == nullptr) {
        if (root->data == key) {
            delete root;
            return nullptr;
        }
        return root;
    }

    queue<Node*> q;
    q.push(root);
    Node* target = nullptr;
    Node* deepest = nullptr;
    Node* parent = nullptr;

    while (!q.empty()) {
        deepest = q.front();
        q.pop();
        if (deepest->data == key) target = deepest;
        if (deepest->left != nullptr) {
            parent = deepest;
            q.push(deepest->left);
        }
        if (deepest->right != nullptr) {
            parent = deepest;
            q.push(deepest->right);
        }
    }

    if (target != nullptr) {
        target->data = deepest->data;
        if (parent->right == deepest) parent->right = nullptr;
        else parent->left = nullptr;
        delete deepest;
    }
    return root;
}

void inorder(Node* root) {
    if (root == nullptr) return;
    inorder(root->left);
    cout << root->data << " ";
    inorder(root->right);
}

void preorder(Node* root) {
    if (root == nullptr) return;
    cout << root->data << " ";
    preorder(root->left);
    preorder(root->right);
}

void postorder(Node* root) {
    if (root == nullptr) return;
    postorder(root->left);
    postorder(root->right);
    cout << root->data << " ";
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

int height(Node* root) {
    if (root == nullptr) return -1;
    int lh = height(root->left);
    int rh = height(root->right);
    return (lh > rh ? lh : rh) + 1;
}

int main() {
    Node* root = nullptr;
    int values[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) {
        root = insert(root, values[i]);
    }

    cout << "Level-order: "; levelOrder(root); cout << "\n";
    cout << "Inorder    : "; inorder(root); cout << "\n";
    cout << "Preorder   : "; preorder(root); cout << "\n";
    cout << "Postorder  : "; postorder(root); cout << "\n";
    cout << "Height (edges): " << height(root) << "\n";

    cout << "Search 30: " << (search(root, 30) != nullptr ? "Found" : "Not found") << "\n";
    cout << "Search 99: " << (search(root, 99) != nullptr ? "Found" : "Not found") << "\n";

    update(root, 30, 35);
    cout << "After update 30 -> 35: "; levelOrder(root); cout << "\n";

    root = deleteNode(root, 20);
    cout << "After delete 20: "; levelOrder(root); cout << "\n";
    cout << "Inorder        : "; inorder(root); cout << "\n";
    return 0;
}
