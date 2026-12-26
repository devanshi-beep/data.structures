#include <iostream>
#include <string>
using namespace std;

struct Node {
    Node* child[26];
    bool isEnd;
};

Node* newNode() {
    Node* temp = new Node;
    temp->isEnd = false;
    for (int i = 0; i < 26; i++) temp->child[i] = nullptr;
    return temp;
}

bool hasChild(Node* root) {
    for (int i = 0; i < 26; i++) {
        if (root->child[i] != nullptr) return true;
    }
    return false;
}

void insertWord(Node* root, string word) {
    Node* cur = root;
    for (int i = 0; i < (int)word.length(); i++) {
        int idx = word[i] - 'a';
        if (cur->child[idx] == nullptr) cur->child[idx] = newNode();
        cur = cur->child[idx];
    }
    cur->isEnd = true;
}

bool searchWord(Node* root, string word) {
    Node* cur = root;
    for (int i = 0; i < (int)word.length(); i++) {
        int idx = word[i] - 'a';
        if (cur->child[idx] == nullptr) return false;
        cur = cur->child[idx];
    }
    return cur->isEnd;
}

bool startsWith(Node* root, string prefix) {
    Node* cur = root;
    for (int i = 0; i < (int)prefix.length(); i++) {
        int idx = prefix[i] - 'a';
        if (cur->child[idx] == nullptr) return false;
        cur = cur->child[idx];
    }
    return true;
}

bool deleteWord(Node* root, string word, int depth) {
    if (root == nullptr) return false;
    if (depth == (int)word.length()) {
        if (!root->isEnd) return false;
        root->isEnd = false;
        return !hasChild(root);
    }
    int idx = word[depth] - 'a';
    if (deleteWord(root->child[idx], word, depth + 1)) {
        delete root->child[idx];
        root->child[idx] = nullptr;
        return !root->isEnd && !hasChild(root);
    }
    return false;
}

void display(Node* root, string word) {
    if (root->isEnd) cout << word << " ";
    for (int i = 0; i < 26; i++) {
        if (root->child[i] != nullptr) {
            char ch = 'a' + i;
            display(root->child[i], word + ch);
        }
    }
}

int main() {
    Node* root = newNode();
    insertWord(root, "cat");
    insertWord(root, "car");
    insertWord(root, "cart");
    insertWord(root, "dog");

    cout << "Words: "; display(root, ""); cout << endl;
    cout << "Search car: " << (searchWord(root, "car") ? "Found" : "Not Found") << endl;
    cout << "Search cap: " << (searchWord(root, "cap") ? "Found" : "Not Found") << endl;
    cout << "StartsWith ca: " << (startsWith(root, "ca") ? "Yes" : "No") << endl;

    deleteWord(root, "cart", 0);
    cout << "After delete cart: "; display(root, ""); cout << endl;
    cout << "Search car still: " << (searchWord(root, "car") ? "Found" : "Not Found") << endl;
    return 0;
}
