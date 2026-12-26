#include <iostream>
#include <string>
#include <vector>

class Trie {
private:
    struct TrieNode {
        TrieNode* children[26];
        bool isEnd;
        int prefixCount;

        TrieNode() : isEnd(false), prefixCount(0) {
            for (int i = 0; i < 26; ++i) {
                children[i] = nullptr;
            }
        }
    };

    TrieNode* root;
    int liveNodes;

    static bool isValidWord(const std::string& word) {
        if (word.empty()) return false;
        for (size_t i = 0; i < word.size(); ++i) {
            if (word[i] < 'a' || word[i] > 'z') return false;
        }
        return true;
    }

    TrieNode* createNode() {
        ++liveNodes;
        return new TrieNode();
    }

    void freeNode(TrieNode* node) {
        delete node;
        --liveNodes;
    }

    bool hasChildren(const TrieNode* node) const {
        for (int i = 0; i < 26; ++i) {
            if (node->children[i] != nullptr) return true;
        }
        return false;
    }

    void collectWords(const TrieNode* node, std::string& current, std::vector<std::string>& out) const {
        if (!node) return;
        if (node->isEnd) out.push_back(current);
        for (int i = 0; i < 26; ++i) {
            if (node->children[i]) {
                current.push_back(static_cast<char>('a' + i));
                collectWords(node->children[i], current, out);
                current.pop_back();
            }
        }
    }

    // Returns true if caller should delete/prune child pointer
    bool removeRec(TrieNode* node, const std::string& word, size_t depth) {
        if (!node) return false;
        if (depth == word.size()) {
            node->isEnd = false;
            node->prefixCount--;
            return (node != root) && !node->isEnd && !hasChildren(node);
        }
        int idx = word[depth] - 'a';
        TrieNode* child = node->children[idx];
        node->prefixCount--;
        bool shouldDeleteChild = removeRec(child, word, depth + 1);
        if (shouldDeleteChild) {
            freeNode(child);
            node->children[idx] = nullptr;
        }
        return (node != root) && !node->isEnd && !hasChildren(node);
    }

    void destroyRec(TrieNode* node) {
        if (!node) return;
        for (int i = 0; i < 26; ++i) {
            if (node->children[i]) {
                destroyRec(node->children[i]);
            }
        }
        freeNode(node);
    }

public:
    Trie() : root(nullptr), liveNodes(0) {
        root = createNode();
    }

    Trie(const Trie&) = delete;
    Trie& operator=(const Trie&) = delete;

    ~Trie() {
        destroyRec(root);
    }

    // Inserts lowercase alphabetic word; ignores duplicates
    bool insert(const std::string& word) {
        if (!isValidWord(word)) return false;
        if (search(word)) return false;
        TrieNode* curr = root;
        curr->prefixCount++;
        for (size_t i = 0; i < word.size(); ++i) {
            int idx = word[i] - 'a';
            if (!curr->children[idx]) {
                curr->children[idx] = createNode();
            }
            curr = curr->children[idx];
            curr->prefixCount++;
        }
        curr->isEnd = true;
        return true;
    }

    bool search(const std::string& word) const {
        if (!isValidWord(word)) return false;
        const TrieNode* curr = root;
        for (size_t i = 0; i < word.size(); ++i) {
            int idx = word[i] - 'a';
            if (!curr->children[idx]) return false;
            curr = curr->children[idx];
        }
        return curr->isEnd;
    }

    bool startsWith(const std::string& prefix) const {
        if (prefix.empty()) return root->prefixCount > 0;
        if (!isValidWord(prefix)) return false;
        const TrieNode* curr = root;
        for (size_t i = 0; i < prefix.size(); ++i) {
            int idx = prefix[i] - 'a';
            if (!curr->children[idx]) return false;
            curr = curr->children[idx];
        }
        return true;
    }

    int countWithPrefix(const std::string& prefix) const {
        if (prefix.empty()) return root->prefixCount;
        if (!isValidWord(prefix)) return 0;
        const TrieNode* curr = root;
        for (size_t i = 0; i < prefix.size(); ++i) {
            int idx = prefix[i] - 'a';
            if (!curr->children[idx]) return 0;
            curr = curr->children[idx];
        }
        return curr->prefixCount;
    }

    std::vector<std::string> autocomplete(const std::string& prefix) const {
        std::vector<std::string> results;
        if (!prefix.empty() && !isValidWord(prefix)) return results;
        const TrieNode* curr = root;
        for (size_t i = 0; i < prefix.size(); ++i) {
            int idx = prefix[i] - 'a';
            if (!curr->children[idx]) return results;
            curr = curr->children[idx];
        }
        std::string buffer = prefix;
        collectWords(curr, buffer, results);
        return results;
    }

    // Full recursive pruning delete: frees every node no longer used by any word
    bool remove(const std::string& word) {
        if (!search(word)) return false;
        removeRec(root, word, 0);
        return true;
    }

    bool update(const std::string& oldWord, const std::string& newWord) {
        if (!isValidWord(newWord) || !search(oldWord)) return false;
        if (oldWord == newWord) return true;
        if (search(newWord)) return false;
        remove(oldWord);
        insert(newWord);
        return true;
    }

    int getLiveNodes() const { return liveNodes; }

    void displayAll(const char* label) const {
        std::vector<std::string> words = autocomplete("");
        std::cout << label << " (words=" << words.size()
                  << ", liveNodes=" << liveNodes << "): ";
        if (words.empty()) {
            std::cout << "[empty]\n";
            return;
        }
        for (size_t i = 0; i < words.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << words[i];
        }
        std::cout << "\n";
    }
};

int main() {
    Trie trie;
    trie.displayAll("1. Empty");

    // Insert words corresponding to 10, 20, 30, 40, 50 plus shared prefixes
    trie.insert("ten");
    trie.insert("twenty");
    trie.insert("thirty");
    trie.insert("forty");
    trie.insert("fifty");
    trie.insert("there");
    trie.displayAll("2. After insert (ten,twenty,thirty,forty,fifty,there)");

    std::cout << "\n3. Read / Search / Prefix:\n";
    std::cout << "   search(\"thirty\") = " << (trie.search("thirty") ? "Found" : "Not Found") << "\n";
    std::cout << "   search(\"thirt\")  = " << (trie.search("thirt") ? "Found" : "Not Found") << "\n";
    std::cout << "   startsWith(\"th\") = " << (trie.startsWith("th") ? "true" : "false")
              << " (count=" << trie.countWithPrefix("th") << ")\n";
    std::vector<std::string> ac = trie.autocomplete("t");
    std::cout << "   autocomplete(\"t\"): ";
    for (size_t i = 0; i < ac.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << ac[i];
    }
    std::cout << "\n";

    std::cout << "\n4. Update \"thirty\" -> \"thirtyfive\":\n";
    std::cout << "   update OK? " << (trie.update("thirty", "thirtyfive") ? "true" : "false") << "\n";
    trie.displayAll("   After update");

    std::cout << "\n5. Pruning Delete \"twenty\":\n";
    int beforeDel = trie.getLiveNodes();
    trie.remove("twenty");
    int afterDel = trie.getLiveNodes();
    std::cout << "   Freed unused nodes: " << (beforeDel - afterDel) << "\n";
    trie.displayAll("   After delete");

    std::cout << "\n6. Edge Cases:\n";
    std::cout << "   Insert invalid \"123\": " << (trie.insert("123") ? "OK" : "Rejected") << "\n";
    std::cout << "   Delete missing \"zebra\": " << (trie.remove("zebra") ? "OK" : "Not Found") << "\n";
    std::cout << "   Delete \"there\" (keeps shared 't','h'): "
              << (trie.remove("there") ? "OK" : "Not Found") << "\n";
    std::cout << "   search(\"thirtyfive\") still intact? "
              << (trie.search("thirtyfive") ? "Found" : "Not Found") << "\n";
    trie.displayAll("   Final state");
    return 0;
}
