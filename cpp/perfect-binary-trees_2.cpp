#include <iostream>
#include <queue>
using namespace std;

struct Node {
    int data;
    Node* left;
    Node* right;
    explicit Node(int v) : data(v), left(nullptr), right(nullptr) {}
};

Node* buildPerfect(int h, int& nextVal) {
    if (h < 0) return nullptr;
    Node* node = new Node(nextVal++);
    if (h == 0) return node;
    node->left = buildPerfect(h - 1, nextVal);
    node->right = buildPerfect(h - 1, nextVal);
    return node;
}

void printLevels(Node* root) {
    if (!root) return;
    queue<Node*> q;
    q.push(root);
    int level = 0;
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());
        cout << "Level " << level++ << ": ";
        for (int i = 0; i < sz; ++i) {
            Node* curr = q.front();
            q.pop();
            cout << curr->data << " ";
            if (curr->left) q.push(curr->left);
            if (curr->right) q.push(curr->right);
        }
        cout << "\n";
    }
}

void freeTree(Node* root) {
    if (!root) return;
    freeTree(root->left);
    freeTree(root->right);
    delete root;
}

int main() {
    int H = 3;
    int nextVal = 1;
    Node* root = buildPerfect(H, nextVal);

    int total = (1 << (H + 1)) - 1;
    int leaves = 1 << H;
    int internal = leaves - 1;

    cout << "Height (edges): " << H << "\n";
    cout << "Total nodes:    " << total << " (formula 2^(H+1) - 1)\n";
    cout << "Internal nodes: " << internal << ", Leaves: " << leaves << "\n";
    printLevels(root);

    freeTree(root);
    return 0;
}