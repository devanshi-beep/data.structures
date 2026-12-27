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

TrieNode* findNode(TrieNode* root, const string& prefix) {
    TrieNode* curr = root;
    for (int i = 0; i < static_cast<int>(prefix.size()); ++i) {
        int idx = prefix[i] - 'a';
        if (!curr->child[idx]) return nullptr;
        curr = curr->child[idx];
    }
    return curr;
}

bool startsWith(TrieNode* root, const string& prefix) {
    return findNode(root, prefix) != nullptr;
}

void collectDFS(TrieNode* node, string& path, vector<string>& results) {
    if (node->isEnd) results.push_back(path);
    for (int i = 0; i < 26; ++i) {
        if (node->child[i]) {
            path.push_back(static_cast<char>('a' + i));
            collectDFS(node->child[i], path, results);
            path.pop_back();
        }
    }
}

vector<string> autocomplete(TrieNode* root, const string& prefix) {
    vector<string> results;
    TrieNode* node = findNode(root, prefix);
    if (!node) return results;
    string path = prefix;
    collectDFS(node, path, results);
    return results;
}

void freeTrie(TrieNode* node) {
    if (!node) return;
    for (int i = 0; i < 26; ++i) freeTrie(node->child[i]);
    delete node;
}

int main() {
    TrieNode* root = new TrieNode();
    vector<string> words = {"car", "card", "care", "cart", "cat", "dog"};

    for (int i = 0; i < static_cast<int>(words.size()); ++i) {
        insertWord(root, words[i]);
    }

    cout << "startsWith(\"car\"): " << (startsWith(root, "car") ? "true" : "false") << endl;
    cout << "startsWith(\"cow\"): " << (startsWith(root, "cow") ? "true" : "false") << endl;

    vector<string> matches = autocomplete(root, "car");
    cout << "Autocomplete \"car\": ";
    for (int i = 0; i < static_cast<int>(matches.size()); ++i) {
        if (i > 0) cout << ", ";
        cout << matches[i];
    }
    cout << endl;

    freeTrie(root);
    return 0;
}