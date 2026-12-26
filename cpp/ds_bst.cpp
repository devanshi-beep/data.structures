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
    if (val < root->data) root->left = insert(root->left, val);
    else if (val > root->data) root->right = insert(root->right, val);
    return root;
}

bool search(Node* root, int key) {
    if (root == nullptr) return false;
    if (root->data == key) return true;
    if (key < root->data) return search(root->left, key);
    return search(root->right, key);
}

Node* findMin(Node* root) {
    while (root != nullptr && root->left != nullptr) {
        root = root->left;
    }
    return root;
}

Node* findMax(Node* root) {
    while (root != nullptr && root->right != nullptr) {
        root = root->right;
    }
    return root;
}

Node* deleteNode(Node* root, int key) {
    if (root == nullptr) return nullptr;

    if (key < root->data) {
        root->left = deleteNode(root->left, key);
    } else if (key > root->data) {
        root->right = deleteNode(root->right, key);
    } else {
        // Case 1: leaf or only right child
        if (root->left == nullptr) {
            Node* temp = root->right;
            delete root;
            return temp;
        }
        // Case 2: only left child
        if (root->right == nullptr) {
            Node* temp = root->left;
            delete root;
            return temp;
        }
        // Case 3: two children (copy inorder successor)
        Node* succ = findMin(root->right);
        root->data = succ->data;
        root->right = deleteNode(root->right, succ->data);
    }
    return root;
}

Node* update(Node* root, int oldVal, int newVal) {
    if (!search(root, oldVal) || search(root, newVal)) return root;
    root = deleteNode(root, oldVal);
    root = insert(root, newVal);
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

int main() {
    Node* root = nullptr;
    int values[] = {30, 20, 40, 10, 50};
    for (int i = 0; i < 5; i++) {
        root = insert(root, values[i]);
    }

    cout << "Inorder    : "; inorder(root); cout << "\n";
    cout << "Preorder   : "; preorder(root); cout << "\n";
    cout << "Level-order: "; levelOrder(root); cout << "\n";
    cout << "Min = " << findMin(root)->data << ", Max = " << findMax(root)->data << "\n";
    cout << "Search 40: " << (search(root, 40) ? "Found" : "Not found") << "\n";
    cout << "Search 25: " << (search(root, 25) ? "Found" : "Not found") << "\n";

    root = update(root, 30, 35);
    cout << "After update 30 -> 35 (inorder): "; inorder(root); cout << "\n";

    root = deleteNode(root, 20);
    cout << "After delete 20 (2-child): "; inorder(root); cout << "\n";

    root = deleteNode(root, 35);
    cout << "After delete 35 (1-child): "; inorder(root); cout << "\n";

    root = deleteNode(root, 10);
    cout << "After delete 10 (leaf): "; inorder(root); cout << "\n";
    return 0;
}
