#include <iostream>
using namespace std;

enum Color { RED, BLACK };

struct Node {
    int data;
    Color color;
    Node* left;
    Node* right;
    Node* parent;
    explicit Node(int v)
        : data(v), color(RED), left(nullptr), right(nullptr), parent(nullptr) {}
};

void leftRotate(Node*& root, Node* x) {
    Node* y = x->right;
    x->right = y->left;
    if (y->left) y->left->parent = x;
    y->parent = x->parent;
    if (!x->parent) root = y;
    else if (x == x->parent->left) x->parent->left = y;
    else x->parent->right = y;
    y->left = x;
    x->parent = y;
}

void rightRotate(Node*& root, Node* y) {
    Node* x = y->left;
    y->left = x->right;
    if (x->right) x->right->parent = y;
    x->parent = y->parent;
    if (!y->parent) root = x;
    else if (y == y->parent->left) y->parent->left = x;
    else y->parent->right = x;
    x->right = y;
    y->parent = x;
}

void fixInsert(Node*& root, Node* z) {
    while (z != root && z->parent->color == RED) {
        Node* g = z->parent->parent;
        if (z->parent == g->left) {
            Node* u = g->right;
            if (u && u->color == RED) {
                z->parent->color = BLACK;
                u->color = BLACK;
                g->color = RED;
                z = g;
            } else {
                if (z == z->parent->right) {
                    z = z->parent;
                    leftRotate(root, z);
                }
                z->parent->color = BLACK;
                g->color = RED;
                rightRotate(root, g);
            }
        } else {
            Node* u = g->left;
            if (u && u->color == RED) {
                z->parent->color = BLACK;
                u->color = BLACK;
                g->color = RED;
                z = g;
            } else {
                if (z == z->parent->left) {
                    z = z->parent;
                    rightRotate(root, z);
                }
                z->parent->color = BLACK;
                g->color = RED;
                leftRotate(root, g);
            }
        }
    }
    root->color = BLACK;
}

void insertRB(Node*& root, int key) {
    Node* z = new Node(key);
    Node* p = nullptr;
    Node* curr = root;
    while (curr) {
        p = curr;
        if (key < curr->data) curr = curr->left;
        else if (key > curr->data) curr = curr->right;
        else { delete z; return; }
    }
    z->parent = p;
    if (!p) root = z;
    else if (key < p->data) p->left = z;
    else p->right = z;
    fixInsert(root, z);
}

void printPreorder(const Node* n) {
    if (!n) return;
    cout << n->data << (n->color == RED ? "(R) " : "(B) ");
    printPreorder(n->left);
    printPreorder(n->right);
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = nullptr;
    int keys[] = {10, 20, 30, 15, 25, 5, 1};
    for (int k : keys) insertRB(root, k);

    cout << "Root: " << root->data << (root->color == BLACK ? "(B)" : "(R)") << "\n";
    cout << "Preorder: ";
    printPreorder(root);
    cout << "\n";

    freeTree(root);
    return 0;
}