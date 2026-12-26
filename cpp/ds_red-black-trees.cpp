#include <iostream>
#include <queue>
#include <vector>

class RedBlackTree {
private:
    enum Color { RED, BLACK };

    struct Node {
        int data;
        Color color;
        Node* left;
        Node* right;
        Node* parent;
        Node(int val, Color c, Node* nil)
            : data(val), color(c), left(nil), right(nil), parent(nil) {}
    };

    Node* NIL;
    Node* root;

    void leftRotate(Node* x) {
        Node* y = x->right;
        x->right = y->left;
        if (y->left != NIL) {
            y->left->parent = x;
        }
        y->parent = x->parent;
        if (x->parent == NIL) {
            root = y;
        } else if (x == x->parent->left) {
            x->parent->left = y;
        } else {
            x->parent->right = y;
        }
        y->left = x;
        x->parent = y;
    }

    void rightRotate(Node* y) {
        Node* x = y->left;
        y->left = x->right;
        if (x->right != NIL) {
            x->right->parent = y;
        }
        x->parent = y->parent;
        if (y->parent == NIL) {
            root = x;
        } else if (y == y->parent->right) {
            y->parent->right = x;
        } else {
            y->parent->left = x;
        }
        x->right = y;
        y->parent = x;
    }

    void transplant(Node* u, Node* v) {
        if (u->parent == NIL) {
            root = v;
        } else if (u == u->parent->left) {
            u->parent->left = v;
        } else {
            u->parent->right = v;
        }
        v->parent = u->parent;
    }

    Node* minimum(Node* node) const {
        while (node->left != NIL) {
            node = node->left;
        }
        return node;
    }

    Node* findNode(int key) const {
        Node* cur = root;
        while (cur != NIL) {
            if (key == cur->data) return cur;
            cur = (key < cur->data) ? cur->left : cur->right;
        }
        return NIL;
    }

    // Complete Insert Fix-Up (all 3 symmetric cases)
    void insertFixup(Node* z) {
        while (z->parent->color == RED) {
            if (z->parent == z->parent->parent->left) {
                Node* uncle = z->parent->parent->right;
                if (uncle->color == RED) {
                    // Case 1: Red uncle -> recolor parent, uncle, grandparent
                    z->parent->color = BLACK;
                    uncle->color = BLACK;
                    z->parent->parent->color = RED;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->right) {
                        // Case 2: Triangle (LR) -> rotate left into line
                        z = z->parent;
                        leftRotate(z);
                    }
                    // Case 3: Line (LL) -> recolor and rotate right
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    rightRotate(z->parent->parent);
                }
            } else {
                Node* uncle = z->parent->parent->left;
                if (uncle->color == RED) {
                    // Mirror Case 1: Red uncle
                    z->parent->color = BLACK;
                    uncle->color = BLACK;
                    z->parent->parent->color = RED;
                    z = z->parent->parent;
                } else {
                    if (z == z->parent->left) {
                        // Mirror Case 2: Triangle (RL) -> rotate right into line
                        z = z->parent;
                        rightRotate(z);
                    }
                    // Mirror Case 3: Line (RR) -> recolor and rotate left
                    z->parent->color = BLACK;
                    z->parent->parent->color = RED;
                    leftRotate(z->parent->parent);
                }
            }
        }
        root->color = BLACK;
    }

    // Complete Delete Fix-Up (all 4 symmetric sibling cases)
    void deleteFixup(Node* x) {
        while (x != root && x->color == BLACK) {
            if (x == x->parent->left) {
                Node* w = x->parent->right; // sibling
                if (w->color == RED) {
                    // Case 1: Red sibling -> recolor & left-rotate parent
                    w->color = BLACK;
                    x->parent->color = RED;
                    leftRotate(x->parent);
                    w = x->parent->right;
                }
                if (w->left->color == BLACK && w->right->color == BLACK) {
                    // Case 2: Black sibling with 2 black children
                    w->color = RED;
                    x = x->parent;
                } else {
                    if (w->right->color == BLACK) {
                        // Case 3: Black sibling, near child red, far child black
                        w->left->color = BLACK;
                        w->color = RED;
                        rightRotate(w);
                        w = x->parent->right;
                    }
                    // Case 4: Black sibling, far child red
                    w->color = x->parent->color;
                    x->parent->color = BLACK;
                    w->right->color = BLACK;
                    leftRotate(x->parent);
                    x = root;
                }
            } else {
                Node* w = x->parent->left; // mirror sibling
                if (w->color == RED) {
                    // Mirror Case 1
                    w->color = BLACK;
                    x->parent->color = RED;
                    rightRotate(x->parent);
                    w = x->parent->left;
                }
                if (w->right->color == BLACK && w->left->color == BLACK) {
                    // Mirror Case 2
                    w->color = RED;
                    x = x->parent;
                } else {
                    if (w->left->color == BLACK) {
                        // Mirror Case 3
                        w->right->color = BLACK;
                        w->color = RED;
                        leftRotate(w);
                        w = x->parent->left;
                    }
                    // Mirror Case 4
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

    void clearSubtree(Node* node) {
        if (node == NIL) return;
        clearSubtree(node->left);
        clearSubtree(node->right);
        delete node;
    }

    void inorderHelper(Node* node, std::vector<int>& out) const {
        if (node == NIL) return;
        inorderHelper(node->left, out);
        out.push_back(node->data);
        inorderHelper(node->right, out);
    }

    // Returns black-height if valid, or -1 on any RB/BST violation
    int verifySubtree(Node* node, bool hasMin, int minVal, bool hasMax, int maxVal) const {
        if (node == NIL) return 1; // NIL counts as 1 black node
        if (node->color != RED && node->color != BLACK) return -1;
        if (hasMin && node->data <= minVal) return -1;
        if (hasMax && node->data >= maxVal) return -1;
        if (node->color == RED) {
            if (node->left->color == RED || node->right->color == RED) return -1;
        }
        int lbh = verifySubtree(node->left, hasMin, minVal, true, node->data);
        int rbh = verifySubtree(node->right, true, node->data, hasMax, maxVal);
        if (lbh == -1 || rbh == -1 || lbh != rbh) return -1;
        return lbh + (node->color == BLACK ? 1 : 0);
    }

public:
    RedBlackTree() {
        NIL = new Node(0, BLACK, nullptr);
        NIL->left = NIL;
        NIL->right = NIL;
        NIL->parent = NIL;
        root = NIL;
    }

    RedBlackTree(const RedBlackTree&) = delete;
    RedBlackTree& operator=(const RedBlackTree&) = delete;

    ~RedBlackTree() {
        clear();
        delete NIL;
    }

    void clear() {
        clearSubtree(root);
        root = NIL;
    }

    bool insert(int key) {
        Node* z = new Node(key, RED, NIL);
        Node* y = NIL;
        Node* x = root;
        while (x != NIL) {
            y = x;
            if (key == x->data) {
                delete z;
                return false; // ignore duplicates
            }
            x = (key < x->data) ? x->left : x->right;
        }
        z->parent = y;
        if (y == NIL) {
            root = z;
        } else if (key < y->data) {
            y->left = z;
        } else {
            y->right = z;
        }
        insertFixup(z);
        return true;
    }

    void create(const std::vector<int>& keys) {
        clear();
        for (std::size_t i = 0; i < keys.size(); ++i) {
            insert(keys[i]);
        }
    }

    bool search(int key) const {
        return findNode(key) != NIL;
    }

    bool deleteElement(int key) {
        Node* z = findNode(key);
        if (z == NIL) return false;

        Node* y = z;
        Color yOriginalColor = y->color;
        Node* x = NIL;

        if (z->left == NIL) {
            x = z->right;
            transplant(z, z->right);
        } else if (z->right == NIL) {
            x = z->left;
            transplant(z, z->left);
        } else {
            y = minimum(z->right);
            yOriginalColor = y->color;
            x = y->right;
            if (y->parent == z) {
                x->parent = y; // essential when x == NIL
            } else {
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
        if (yOriginalColor == BLACK) {
            deleteFixup(x);
        }
        return true;
    }

    bool update(int oldKey, int newKey) {
        if (!search(oldKey)) return false;
        if (oldKey == newKey) return true;
        if (search(newKey)) return false;
        deleteElement(oldKey);
        insert(newKey);
        return true;
    }

    bool verifyRBProperties() const {
        if (NIL->color != BLACK) return false;
        if (root->color != BLACK) return false;
        return verifySubtree(root, false, 0, false, 0) != -1;
    }

    void display(const char* label) const {
        std::vector<int> in;
        inorderHelper(root, in);
        std::cout << label << "\n  Inorder: [";
        for (std::size_t i = 0; i < in.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << in[i];
        }
        std::cout << "]\n  Level-order (val:C): [";
        if (root != NIL) {
            std::queue<Node*> q;
            q.push(root);
            bool first = true;
            while (!q.empty()) {
                Node* cur = q.front();
                q.pop();
                if (!first) std::cout << ", ";
                first = false;
                std::cout << cur->data << ":" << (cur->color == RED ? "R" : "B");
                if (cur->left != NIL) q.push(cur->left);
                if (cur->right != NIL) q.push(cur->right);
            }
        }
        int bh = verifySubtree(root, false, 0, false, 0);
        std::cout << "]\n  RB Valid? " << (verifyRBProperties() ? "Yes" : "No")
                  << " (black-height incl. NIL = " << bh << ")\n";
    }
};

int main() {
    RedBlackTree rbt;
    rbt.create({10, 20, 30, 40, 50});
    rbt.display("After create {10, 20, 30, 40, 50}:");

    std::cout << "\nSearch 30: " << (rbt.search(30) ? "Found" : "Not found") << "\n";
    rbt.update(30, 35);
    rbt.display("After update 30 -> 35:");

    rbt.deleteElement(20);
    rbt.display("After delete 20:");

    // Stress-test all insert & delete fix-up paths
    RedBlackTree stress;
    int inserts[] = {41, 38, 31, 12, 19, 8, 25, 60, 55, 70, 5, 15};
    bool allValid = true;
    for (int i = 0; i < 12; ++i) {
        stress.insert(inserts[i]);
        if (!stress.verifyRBProperties()) allValid = false;
    }
    int deletes[] = {8, 12, 19, 31, 38, 41, 55, 60, 25, 70, 5, 15};
    for (int i = 0; i < 12; ++i) {
        stress.deleteElement(deletes[i]);
        if (!stress.verifyRBProperties()) allValid = false;
    }
    std::cout << "\nStress test (12 inserts + 12 full deletes): "
              << (allValid ? "ALL RB INVARIANTS HELD" : "VIOLATION") << "\n";
    return 0;
}
