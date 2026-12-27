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

void freeTrie(TrieNode* node) {
    if (!node) return;
    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);
    delete node;
}

int main() {
    TrieNode* root = new TrieNode();
    vector<string> words = {"apple", "app", "apt", "bat"};

    for (int i = 0; i < static_cast<int>(words.size()); ++i) {
        insertWord(root, words[i]);
    }

    vector<string> queries = {"app", "apple", "ap", "bat", "bath"};
    for (int i = 0; i < static_cast<int>(queries.size()); ++i) {
        cout << "search(\"" << queries[i] << "\") -> "
             << (searchWord(root, queries[i]) ? "Found" : "Not Found") << endl;
    }

    freeTrie(root);
    return 0;
}