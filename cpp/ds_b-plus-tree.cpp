#include <algorithm>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>

class BPlusTree {
private:
    static const int MAX_KEYS = 3; // order 4: up to 3 keys, 4 children per node
    static const int MIN_LEAF_KEYS = (MAX_KEYS + 1) / 2; // 2 (non-root)
    static const int MIN_INTERNAL_KEYS = 1;              // ceil(4/2)-1 = 1

    struct Node {
        bool leaf;
        std::vector<int> keys;
        std::vector<int> values;     // populated ONLY when leaf == true
        std::vector<Node*> children; // populated ONLY when leaf == false
        Node* next;                  // leaf chain pointer for fast range scans

        explicit Node(bool isLeaf) : leaf(isLeaf), next(nullptr) {}
    };

    Node* root;

    void destroy(Node* node) {
        if (!node) return;
        if (!node->leaf) {
            for (Node* ch : node->children) {
                destroy(ch);
            }
        }
        delete node;
    }

    int upperChildIndex(const Node* node, int key) const {
        // First index i such that key < node->keys[i]
        return static_cast<int>(
            std::upper_bound(node->keys.begin(), node->keys.end(), key) - node->keys.begin()
        );
    }

    Node* findLeaf(int key) const {
        if (!root) return nullptr;
        Node* cur = root;
        while (!cur->leaf) {
            cur = cur->children[upperChildIndex(cur, key)];
        }
        return cur;
    }

    int minKeyInSubtree(Node* node) const {
        while (!node->leaf) {
            node = node->children.front();
        }
        return node->keys.front();
    }

    // Returns true if child split, setting promotedKey and newRightChild
    bool insertRec(Node* cur, int key, int val, int& promotedKey, Node*& newRight) {
        if (cur->leaf) {
            auto it = std::lower_bound(cur->keys.begin(), cur->keys.end(), key);
            size_t pos = static_cast<size_t>(it - cur->keys.begin());
            if (it != cur->keys.end() && *it == key) {
                cur->values[pos] = val; // update existing key
                return false;
            }
            cur->keys.insert(cur->keys.begin() + pos, key);
            cur->values.insert(cur->values.begin() + pos, val);

            if (static_cast<int>(cur->keys.size()) <= MAX_KEYS) {
                return false;
            }

            // Split leaf: right leaf keeps a copy of promotedKey
            size_t mid = cur->keys.size() / 2;
            Node* right = new Node(true);
            right->keys.assign(cur->keys.begin() + mid, cur->keys.end());
            right->values.assign(cur->values.begin() + mid, cur->values.end());
            cur->keys.resize(mid);
            cur->values.resize(mid);

            right->next = cur->next;
            cur->next = right;

            promotedKey = right->keys.front();
            newRight = right;
            return true;
        }

        int childIdx = upperChildIndex(cur, key);
        int childPromoted = 0;
        Node* childRight = nullptr;
        bool split = insertRec(cur->children[childIdx], key, val, childPromoted, childRight);
        if (!split) return false;

        cur->keys.insert(cur->keys.begin() + childIdx, childPromoted);
        cur->children.insert(cur->children.begin() + childIdx + 1, childRight);

        if (static_cast<int>(cur->keys.size()) <= MAX_KEYS) {
            return false;
        }

        // Split internal node: middle key MOVES up (not copied)
        size_t mid = cur->keys.size() / 2;
        promotedKey = cur->keys[mid];
        Node* right = new Node(false);
        right->keys.assign(cur->keys.begin() + mid + 1, cur->keys.end());
        right->children.assign(cur->children.begin() + mid + 1, cur->children.end());
        cur->keys.resize(mid);
        cur->children.resize(mid + 1);

        newRight = right;
        return true;
    }

    void rebalanceChild(Node* parent, int idx) {
        Node* child = parent->children[idx];
        int minKeys = child->leaf ? MIN_LEAF_KEYS : MIN_INTERNAL_KEYS;
        if (static_cast<int>(child->keys.size()) >= minKeys) return;

        Node* leftSib = (idx > 0) ? parent->children[idx - 1] : nullptr;
        Node* rightSib = (idx + 1 < static_cast<int>(parent->children.size()))
                             ? parent->children[idx + 1]
                             : nullptr;

        if (child->leaf) {
            // Borrow from left leaf
            if (leftSib && static_cast<int>(leftSib->keys.size()) > MIN_LEAF_KEYS) {
                child->keys.insert(child->keys.begin(), leftSib->keys.back());
                child->values.insert(child->values.begin(), leftSib->values.back());
                leftSib->keys.pop_back();
                leftSib->values.pop_back();
                parent->keys[idx - 1] = child->keys.front();
                return;
            }
            // Borrow from right leaf
            if (rightSib && static_cast<int>(rightSib->keys.size()) > MIN_LEAF_KEYS) {
                child->keys.push_back(rightSib->keys.front());
                child->values.push_back(rightSib->values.front());
                rightSib->keys.erase(rightSib->keys.begin());
                rightSib->values.erase(rightSib->values.begin());
                parent->keys[idx] = rightSib->keys.front();
                return;
            }
            // Merge leaves
            if (leftSib) {
                leftSib->keys.insert(leftSib->keys.end(), child->keys.begin(), child->keys.end());
                leftSib->values.insert(leftSib->values.end(), child->values.begin(), child->values.end());
                leftSib->next = child->next;
                parent->keys.erase(parent->keys.begin() + idx - 1);
                parent->children.erase(parent->children.begin() + idx);
                delete child;
            } else if (rightSib) {
                child->keys.insert(child->keys.end(), rightSib->keys.begin(), rightSib->keys.end());
                child->values.insert(child->values.end(), rightSib->values.begin(), rightSib->values.end());
                child->next = rightSib->next;
                parent->keys.erase(parent->keys.begin() + idx);
                parent->children.erase(parent->children.begin() + idx + 1);
                delete rightSib;
            }
        } else {
            // Borrow from left internal sibling
            if (leftSib && static_cast<int>(leftSib->keys.size()) > MIN_INTERNAL_KEYS) {
                child->keys.insert(child->keys.begin(), parent->keys[idx - 1]);
                child->children.insert(child->children.begin(), leftSib->children.back());
                parent->keys[idx - 1] = leftSib->keys.back();
                leftSib->keys.pop_back();
                leftSib->children.pop_back();
                return;
            }
            // Borrow from right internal sibling
            if (rightSib && static_cast<int>(rightSib->keys.size()) > MIN_INTERNAL_KEYS) {
                child->keys.push_back(parent->keys[idx]);
                child->children.push_back(rightSib->children.front());
                parent->keys[idx] = rightSib->keys.front();
                rightSib->keys.erase(rightSib->keys.begin());
                rightSib->children.erase(rightSib->children.begin());
                return;
            }
            // Merge internal nodes
            if (leftSib) {
                leftSib->keys.push_back(parent->keys[idx - 1]);
                leftSib->keys.insert(leftSib->keys.end(), child->keys.begin(), child->keys.end());
                leftSib->children.insert(leftSib->children.end(), child->children.begin(), child->children.end());
                parent->keys.erase(parent->keys.begin() + idx - 1);
                parent->children.erase(parent->children.begin() + idx);
                child->children.clear();
                delete child;
            } else if (rightSib) {
                child->keys.push_back(parent->keys[idx]);
                child->keys.insert(child->keys.end(), rightSib->keys.begin(), rightSib->keys.end());
                child->children.insert(child->children.end(), rightSib->children.begin(), rightSib->children.end());
                parent->keys.erase(parent->keys.begin() + idx);
                parent->children.erase(parent->children.begin() + idx + 1);
                rightSib->children.clear();
                delete rightSib;
            }
        }
    }

    bool removeRec(Node* cur, int key) {
        if (cur->leaf) {
            auto it = std::lower_bound(cur->keys.begin(), cur->keys.end(), key);
            if (it == cur->keys.end() || *it != key) return false;
            size_t pos = static_cast<size_t>(it - cur->keys.begin());
            cur->keys.erase(cur->keys.begin() + pos);
            cur->values.erase(cur->values.begin() + pos);
            return true;
        }

        int idx = upperChildIndex(cur, key);
        bool removed = removeRec(cur->children[idx], key);
        if (!removed) return false;

        // Refresh separator key if minimum of child subtree changed
        if (idx > 0 && idx < static_cast<int>(cur->children.size()) &&
            !cur->children[idx]->keys.empty()) {
            cur->keys[idx - 1] = minKeyInSubtree(cur->children[idx]);
        }

        rebalanceChild(cur, idx);
        return true;
    }

public:
    BPlusTree() : root(nullptr) {}

    ~BPlusTree() {
        destroy(root);
    }

    BPlusTree(const BPlusTree&) = delete;
    BPlusTree& operator=(const BPlusTree&) = delete;

    bool empty() const { return root == nullptr; }

    // CREATE / UPSERT
    void insert(int key, int value) {
        if (!root) {
            root = new Node(true);
            root->keys.push_back(key);
            root->values.push_back(value);
            return;
        }
        int promoted = 0;
        Node* newRight = nullptr;
        if (insertRec(root, key, value, promoted, newRight)) {
            Node* newRoot = new Node(false);
            newRoot->keys.push_back(promoted);
            newRoot->children.push_back(root);
            newRoot->children.push_back(newRight);
            root = newRoot;
        }
    }

    // READ: exact lookup (always terminates in a leaf)
    bool search(int key, int& outValue) const {
        Node* leaf = findLeaf(key);
        if (!leaf) return false;
        auto it = std::lower_bound(leaf->keys.begin(), leaf->keys.end(), key);
        if (it == leaf->keys.end() || *it != key) return false;
        outValue = leaf->values[static_cast<size_t>(it - leaf->keys.begin())];
        return true;
    }

    // READ: fast range scan using linked leaf `next` pointers
    std::vector<std::pair<int, int>> rangeScan(int lo, int hi) const {
        std::vector<std::pair<int, int>> result;
        Node* leaf = findLeaf(lo);
        while (leaf) {
            for (size_t i = 0; i < leaf->keys.size(); ++i) {
                if (leaf->keys[i] > hi) return result;
                if (leaf->keys[i] >= lo) {
                    result.push_back(std::make_pair(leaf->keys[i], leaf->values[i]));
                }
            }
            leaf = leaf->next;
        }
        return result;
    }

    // UPDATE: modify payload directly in leaf node
    bool update(int key, int newValue) {
        Node* leaf = findLeaf(key);
        if (!leaf) return false;
        auto it = std::lower_bound(leaf->keys.begin(), leaf->keys.end(), key);
        if (it == leaf->keys.end() || *it != key) return false;
        leaf->values[static_cast<size_t>(it - leaf->keys.begin())] = newValue;
        return true;
    }

    // DELETE: leaf erase + rebalance/borrow/merge up to root
    bool remove(int key) {
        if (!root) return false;
        bool removed = removeRec(root, key);
        if (!removed) return false;

        if (root->leaf && root->keys.empty()) {
            delete root;
            root = nullptr;
        } else if (!root->leaf && root->keys.empty()) {
            Node* oldRoot = root;
            root = root->children[0];
            oldRoot->children.clear();
            delete oldRoot;
        }
        return true;
    }

    void displayLeaves() const {
        if (!root) {
            std::cout << "Leaves: (empty)\n";
            return;
        }
        Node* cur = root;
        while (!cur->leaf) cur = cur->children.front();
        std::cout << "Leaves: ";
        while (cur) {
            std::cout << "[";
            for (size_t i = 0; i < cur->keys.size(); ++i) {
                std::cout << cur->keys[i] << ":" << cur->values[i]
                          << (i + 1 < cur->keys.size() ? ", " : "");
            }
            std::cout << "]";
            if (cur->next) std::cout << " -> ";
            cur = cur->next;
        }
        std::cout << "\n";
    }

    void displayLevels() const {
        if (!root) {
            std::cout << "(empty tree)\n";
            return;
        }
        std::queue<Node*> q;
        q.push(root);
        int level = 0;
        while (!q.empty()) {
            size_t cnt = q.size();
            std::cout << "  L" << level << ": ";
            for (size_t i = 0; i < cnt; ++i) {
                Node* cur = q.front();
                q.pop();
                std::cout << (cur->leaf ? "(L)[" : "(I)[");
                for (size_t j = 0; j < cur->keys.size(); ++j) {
                    std::cout << cur->keys[j] << (j + 1 < cur->keys.size() ? " " : "");
                }
                std::cout << "] ";
                if (!cur->leaf) {
                    for (Node* ch : cur->children) q.push(ch);
                }
            }
            std::cout << "\n";
            ++level;
        }
    }
};

int main() {
    BPlusTree bpt;
    std::cout << "Empty B+ Tree? " << (bpt.empty() ? "yes" : "no") << "\n";

    // Insert key->value pairs (10..50)
    bpt.insert(10, 100);
    bpt.insert(20, 200);
    bpt.insert(30, 300);
    bpt.insert(40, 400);
    bpt.insert(50, 500);
    std::cout << "After inserting 10..50:\n";
    bpt.displayLevels();
    bpt.displayLeaves();

    // Read & range scan
    int val = 0;
    if (bpt.search(30, val)) std::cout << "search(30) = " << val << "\n";
    auto range = bpt.rangeScan(20, 40);
    std::cout << "rangeScan(20, 40): ";
    for (size_t i = 0; i < range.size(); ++i) {
        std::cout << range[i].first << ":" << range[i].second
                  << (i + 1 < range.size() ? ", " : "");
    }
    std::cout << "\n";

    // Update payload in leaf: 30 -> value 350
    bpt.update(30, 350);
    std::cout << "After update(30, 350):\n";
    bpt.displayLeaves();

    // Delete 20
    bpt.remove(20);
    std::cout << "After remove(20):\n";
    bpt.displayLevels();
    bpt.displayLeaves();

    // Grow tree and delete to exercise borrows & merges
    bpt.insert(5, 50);
    bpt.insert(15, 150);
    bpt.insert(60, 600);
    bpt.insert(70, 700);
    std::cout << "After inserting 5, 15, 60, 70:\n";
    bpt.displayLevels();
    bpt.displayLeaves();

    bpt.remove(15);
    bpt.remove(10);
    bpt.remove(50);
    std::cout << "After removing 15, 10, 50:\n";
    bpt.displayLevels();
    bpt.displayLeaves();

    return 0;
}
