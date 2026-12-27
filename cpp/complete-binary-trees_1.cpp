#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

bool isComplete(Node* root) {
    if (!root) return true;
    queue<Node*> q;
    q.push(root);
    bool seenNull = false;

    while (!q.empty()) {
        Node* curr = q.front();
        q.pop();
        if (!curr) {
            seenNull = true;
        } else {
            if (seenNull) return false;
            q.push(curr->left);
            q.push(curr->right);
        }
    }
    return true;
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    Node* root = new Node(1);
    root->left = new Node(2);
    root->right = new Node(3);
    root->left->left = new Node(4);
    root->left->right = new Node(5);
    root->right->left = new Node(6);

    cout << "Tree 1 (no gap) is complete: " << (isComplete(root) ? "Yes" : "No") << "\n";

    // Remove node 6 and add right child 7 under 3 -> gap at left child of 3
    delete root->right->left;
    root->right->left = nullptr;
    root->right->right = new Node(7);
    cout << "Tree 2 (gap at 3->left) is complete: " << (isComplete(root) ? "Yes" : "No") << "\n";

    freeTree(root);
    return 0;
}