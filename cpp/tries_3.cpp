#include <iostream>
#include <string>
#include <vector>

using namespace std;

struct TrieNode {
    TrieNode* child[26];
    bool isEnd;
    TrieNode() : isEnd(false) {
        for (int i = 0; i < 26; ++i) child[i] = nullptr;
    }
};

void insertWord(TrieNode* root, const string& word) {
    TrieNode* curr = root;
    for (int i = 0; i < static_cast<int>(word.size()); ++i) {
        int idx = word[i] - 'a';
        if (!curr->child[idx]) curr->child[idx] = new TrieNode();
        curr = curr->child[idx];
    }
    curr->isEnd = true;
}

bool searchWord(TrieNode* root, const string& word) {
    TrieNode* curr = root;
    for (int i = 0; i < static_cast<int>(word.size()); ++i) {
        int idx = word[i] - 'a';
        if (!curr->child[idx]) return false;
        curr = curr->child[idx];
    }
    return curr->isEnd;
}

bool hasNoChildren(TrieNode* node) {
    for (int i = 0; i < 26; ++i) {
        if (node->child[i]) return false;
    }
    return true;
}

bool deleteHelper(TrieNode* node, const string& word, int depth, int& pruned) {
    if (!node) return false;

    if (depth == static_cast<int>(word.size())) {
        if (!node->isEnd) return false;
        node->isEnd = false;
        return hasNoChildren(node);
    }

    int idx = word[depth] - 'a';
    if (!node->child[idx]) return false;

    if (deleteHelper(node->child[idx], word, depth + 1, pruned)) {
        delete node->child[idx];
        node->child[idx] = nullptr;
        ++pruned;
        return !node->isEnd && hasNoChildren(node);
    }
    return false;
}

int deleteWord(TrieNode* root, const string& word) {
    int pruned = 0;
    deleteHelper(root, word, 0, pruned);
    return pruned;
}

void freeTrie(TrieNode* node) {
    if (!node) return;
    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);
    delete node;
}

int main() {
    TrieNode* root = new TrieNode();
    insertWord(root, "car");
    insertWord(root, "cart");
    insertWord(root, "cat");

    int p1 = deleteWord(root, "cart");
    cout << "Deleted \"cart\" (pruned nodes: " << p1 << ")" << endl;
    cout << "search(\"cart\"): " << (searchWord(root, "cart") ? "Found" : "Not Found") << endl;
    cout << "search(\"car\"):  " << (searchWord(root, "car") ? "Found" : "Not Found") << endl;

    int p2 = deleteWord(root, "car");
    cout << "Deleted \"car\" (pruned nodes: " << p2 << ")" << endl;
    cout << "search(\"car\"):  " << (searchWord(root, "car") ? "Found" : "Not Found") << endl;
    cout << "search(\"cat\"):  " << (searchWord(root, "cat") ? "Found" : "Not Found") << endl;

    freeTrie(root);
    return 0;
}