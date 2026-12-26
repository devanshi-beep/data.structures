#include <iostream>
#include <queue>
using namespace std;

enum Color { RED, BLACK };

struct Node {
    int data;
    Color color;
    Node* left;
    Node* right;
    Node* parent;
};

Node* NIL;
Node* root;

void initTree() {
    NIL = new Node();
    NIL->color = BLACK;
    NIL->left = nullptr;
    NIL->right = nullptr;
    NIL->parent = nullptr;
    root = NIL;
}

Node* createNode(int val) {
    Node* n = new Node();
    n->data = val;
    n->color = RED;
    n->left = NIL;
    n->right = NIL;
    n->parent = NIL;
    return n;
}

void leftRotate(Node* x) {
    Node* y = x->right;
    x->right = y->left;
    if (y->left != NIL) y->left->parent = x;
    y->parent = x->parent;
    if (x->parent == NIL) root = y;
    else if (x == x->parent->left) x->parent->left = y;
    else x->parent->right = y;
    y->left = x;
    x->parent = y;
}

void rightRotate(Node* y) {
    Node* x = y->left;
    y->left = x->right;
    if (x->right != NIL) x->right->parent = y;
    x->parent = y->parent;
    if (y->parent == NIL) root = x;
    else if (y == y->parent->left) y->parent->left = x;
    else y->parent->right = x;
    x->right = y;
    y->parent = x;
}

void insertFixup(Node* z) {
    while (z->parent->color == RED) {
        if (z->parent == z->parent->parent->left) {
            Node* u = z->parent->parent->right;
            if (u->color == RED) {                  // Case 1: red uncle
                z->parent->color = BLACK;
                u->color = BLACK;
                z->parent->parent->color = RED;
                z = z->parent->parent;
            } else {
                if (z == z->parent->right) {        // Case 2: triangle
                    z = z->parent;
                    leftRotate(z);
                }
                z->parent->color = BLACK;           // Case 3: line
                z->parent->parent->color = RED;
                rightRotate(z->parent->parent);
            }
        } else {
            Node* u = z->parent->parent->left;
            if (u->color == RED) {
                z->parent->color = BLACK;
                u->color = BLACK;
                z->parent->parent->color = RED;
                z = z->parent->parent;
            } else {
                if (z == z->parent->left) {
                    z = z->parent;
                    rightRotate(z);
                }
                z->parent->color = BLACK;
                z->parent->parent->color = RED;
                leftRotate(z->parent->parent);
            }
        }
    }
    root->color = BLACK;
}

void insert(int val) {
    Node* z = createNode(val);
    Node* y = NIL;
    Node* x = root;
    while (x != NIL) {
        y = x;
        if (z->data < x->data) x = x->left;
        else if (z->data > x->data) x = x->right;
        else { delete z; return; }
    }
    z->parent = y;
    if (y == NIL) root = z;
    else if (z->data < y->data) y->left = z;
    else y->right = z;
    insertFixup(z);
}

Node* search(int key) {
    Node* curr = root;
    while (curr != NIL) {
        if (key == curr->data) return curr;
        curr = key < curr->data ? curr->left : curr->right;
    }
    return NIL;
}

Node* findMin(Node* x) {
    while (x->left != NIL) x = x->left;
    return x;
}

void transplant(Node* u, Node* v) {
    if (u->parent == NIL) root = v;
    else if (u == u->parent->left) u->parent->left = v;
    else u->parent->right = v;
    v->parent = u->parent;
}

void deleteFixup(Node* x) {
    while (x != root && x->color == BLACK) {
        if (x == x->parent->left) {
            Node* w = x->parent->right;
            if (w->color == RED) {                  // Case 1: red sibling
                w->color = BLACK;
                x->parent->color = RED;
                leftRotate(x->parent);
                w = x->parent->right;
            }
            if (w->left->color == BLACK && w->right->color == BLACK) { // Case 2
                w->color = RED;
                x = x->parent;
            } else {
                if (w->right->color == BLACK) {     // Case 3: inner child red
                    w->left->color = BLACK;
                    w->color = RED;
                    rightRotate(w);
                    w = x->parent->right;
                }
                w->color = x->parent->color;        // Case 4: outer child red
                x->parent->color = BLACK;
                w->right->color = BLACK;
                leftRotate(x->parent);
                x = root;
            }
        } else {
            Node* w = x->parent->left;
            if (w->color == RED) {
                w->color = BLACK;
                x->parent->color = RED;
                rightRotate(x->parent);
                w = x->parent->left;
            }
            if (w->right->color == BLACK && w->left->color == BLACK) {
                w->color = RED;
                x = x->parent;
            } else {
                if (w->left->color == BLACK) {
                    w->right->color = BLACK;
                    w->color = RED;
                    leftRotate(w);
                    w = x->parent->left;
                }
                w->color = x->parent->color;
                x->parent->color = BLACK;
                w->left->color = BLACK;
                rightRotate(x->parent);
                x = root;
            }
        }
    }
    x->color = BLACK;
}

void deleteNode(int key) {
    Node* z = search(key);
    if (z == NIL) return;
    Node* y = z;
    Node* x;
    Color yOrigColor = y->color;

    if (z->left == NIL) {
        x = z->right;
        transplant(z, z->right);
    } else if (z->right == NIL) {
        x = z->left;
        transplant(z, z->left);
    } else {
        y = findMin(z->right);
        yOrigColor = y->color;
        x = y->right;
        if (y->parent == z) x->parent = y;
        else {
            transplant(y, y->right);
            y->right = z->right;
            y->right->parent = y;
        }
        transplant(z, y);
        y->left = z->left;
        y->left->parent = y;
        y->color = z->color;
    }
    delete z;
    if (yOrigColor == BLACK) deleteFixup(x);
}

void update(int oldVal, int newVal) {
    if (search(oldVal) == NIL || search(newVal) != NIL) return;
    deleteNode(oldVal);
    insert(newVal);
}

int blackHeight(Node* n) {
    if (n == NIL) return 1;
    if (n->color == RED && (n->left->color == RED || n->right->color == RED))
        return -1;
    int lh = blackHeight(n->left);
    int rh = blackHeight(n->right);
    if (lh == -1 || rh == -1 || lh != rh) return -1;
    return lh + (n->color == BLACK ? 1 : 0);
}

void inorder(Node* n) {
    if (n == NIL) return;
    inorder(n->left);
    cout << n->data << " ";
    inorder(n->right);
}

void levelOrder() {
    if (root == NIL) return;
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        cout << curr->data << ":" << (curr->color == RED ? "R" : "B") << " ";
        if (curr->left != NIL) q.push(curr->left);
        if (curr->right != NIL) q.push(curr->right);
    }
}

int main() {
    initTree();
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) insert(vals[i]);

    cout << "Inorder            : "; inorder(root); cout << "\n";
    cout << "Level-order (val:C): "; levelOrder(); cout << "\n";
    cout << "Valid RB? " << (root->color == BLACK && blackHeight(root) > 0 ? "Yes" : "No")
         << " (black-height = " << blackHeight(root) << ")\n";

    cout << "Search 30: " << (search(30) != NIL ? "Found" : "Not found") << "\n";

    update(30, 35);
    cout << "After update 30->35: "; levelOrder(); cout << "\n";

    deleteNode(20);
    cout << "After delete 20    : "; levelOrder(); cout << "\n";
    cout << "Valid RB? " << (root->color == BLACK && blackHeight(root) > 0 ? "Yes" : "No")
         << " (black-height = " << blackHeight(root) << ")\n";
    return 0;
}
