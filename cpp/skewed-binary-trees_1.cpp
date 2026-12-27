#include <iostream>
#include <string>

using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    explicit Node(int v) : val(v), left(nullptr), right(nullptr) {}
};

string classifySkewed(Node* root) {
    if (!root) return "Empty";
    bool hasLeft = false;
    bool hasRight = false;
    Node* curr = root;

    while (curr) {
        if (curr->left && curr->right) return "Not Skewed";
        if (curr->left) {
            hasLeft = true;
            curr = curr->left;
        } else if (curr->right) {
            hasRight = true;
            curr = curr->right;
        } else {
            break;
        }
    }

    if (hasLeft && hasRight) return "Degenerate (Mixed)";
    if (hasLeft) return "Left-Skewed";
    if (hasRight) return "Right-Skewed";
    return "Single Node";
}

void freeTree(Node* node) {
    if (!node) return;
    freeTree(node->left);
    freeTree(node->right);
    delete node;
}

int main() {
    Node* rightSkew = new Node(10);
    rightSkew->right = new Node(20);
    rightSkew->right->right = new Node(30);

    Node* leftSkew = new Node(30);
    leftSkew->left = new Node(20);
    leftSkew->left->left = new Node(10);

    Node* mixed = new Node(20);
    mixed->left = new Node(10);
    mixed->left->right = new Node(15);

    Node* normal = new Node(20);
    normal->left = new Node(10);
    normal->right = new Node(30);

    cout << "Tree 1: " << classifySkewed(rightSkew) << endl;
    cout << "Tree 2: " << classifySkewed(leftSkew) << endl;
    cout << "Tree 3: " << classifySkewed(mixed) << endl;
    cout << "Tree 4: " << classifySkewed(normal) << endl;

    freeTree(rightSkew);
    freeTree(leftSkew);
    freeTree(mixed);
    freeTree(normal);
    return 0;
}