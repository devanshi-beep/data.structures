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
                if (z == z->parent->right) { z = z->parent; leftRotate(root, z); }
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
                if (z == z->parent->left) { z = z->parent; rightRotate(root, z); }
                z->parent->color = BLACK;
                g->color = RED;
                leftRotate(root, g);
            }
        }
    }
    root->color = BLACK;
}

const Node* searchRB(const Node* root, int key) {
    const Node* curr = root;
    while (curr) {
        if (key == curr->data) return curr;
        curr = (key < curr->data) ? curr->left : curr->right;
    }
    return nullptr;
}

void inorder(const Node* n) {
    if (!n) return;
    inorder(n->left);
    cout << n->data << (n->color == RED ? "(R) " : "(B) ");
    inorder(n->right);
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = nullptr;
    int keys[] = {40, 20, 60, 10, 30, 50, 70};
    for (int k : keys) insertRB(root, k);

    cout << "Inorder: ";
    inorder(root);
    cout << "\n";

    int queries[] = {30, 55};
    for (int q : queries) {
        const Node* hit = searchRB(root, q);
        if (hit)
            cout << "Search " << q << ": Found ("
                 << (hit->color == RED ? "RED" : "BLACK") << ")\n";
        else
            cout << "Search " << q << ": Not found\n";
    }

    freeTree(root);
    return 0;
}