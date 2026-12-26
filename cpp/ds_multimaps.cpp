#include <iostream>
#include <vector>
#include <algorithm>

// Sorted BST-backed Multimap (each distinct key holds its values in insertion order)
class CustomMultiMap {
private:
    struct Node {
        int key;
        std::vector<int> values;
        Node* left;
        Node* right;
        Node(int k, int v) : key(k), values(1, v), left(nullptr), right(nullptr) {}
    };

    Node* root;
    size_t totalEntries;

    static void destroy(Node* node) {
        if (node == nullptr) return;
        destroy(node->left);
        destroy(node->right);
        delete node;
    }

    static Node* findNode(Node* node, int key) {
        while (node != nullptr) {
            if (key < node->key) node = node->left;
            else if (key > node->key) node = node->right;
            else return node;
        }
        return nullptr;
    }

    static Node* insertRec(Node* node, int key, int value) {
        if (node == nullptr) return new Node(key, value);
        if (key < node->key) node->left = insertRec(node->left, key, value);
        else if (key > node->key) node->right = insertRec(node->right, key, value);
        else node->values.push_back(value); // duplicate key allowed!
        return node;
    }

    static Node* minNode(Node* node) {
        while (node != nullptr && node->left != nullptr) node = node->left;
        return node;
    }

    static Node* eraseNodeRec(Node* node, int key, size_t& removedCount) {
        if (node == nullptr) return nullptr;
        if (key < node->key) {
            node->left = eraseNodeRec(node->left, key, removedCount);
        } else if (key > node->key) {
            node->right = eraseNodeRec(node->right, key, removedCount);
        } else {
            if (removedCount == 0) removedCount = node->values.size();
            if (node->left == nullptr) {
                Node* r = node->right;
                delete node;
                return r;
            }
            if (node->right == nullptr) {
                Node* l = node->left;
                delete node;
                return l;
            }
            Node* succ = minNode(node->right);
            node->key = succ->key;
            node->values = succ->values;
            size_t dummy = 1; // don't double-count successor's values
            node->right = eraseNodeRec(node->right, succ->key, dummy);
        }
        return node;
    }

    static void inOrderPrint(const Node* node) {
        if (node == nullptr) return;
        inOrderPrint(node->left);
        std::cout << node->key << ":[";
        for (size_t i = 0; i < node->values.size(); ++i) {
            std::cout << node->values[i];
            if (i + 1 < node->values.size()) std::cout << ",";
        }
        std::cout << "] ";
        inOrderPrint(node->right);
    }

public:
    CustomMultiMap() : root(nullptr), totalEntries(0) {}
    ~CustomMultiMap() { destroy(root); }

    CustomMultiMap(const CustomMultiMap&) = delete;
    CustomMultiMap& operator=(const CustomMultiMap&) = delete;

    // CREATE: always inserts (duplicate keys append)
    void insert(int key, int value) {
        root = insertRec(root, key, value);
        ++totalEntries;
    }

    // READ: return all values for a key
    std::vector<int> findAll(int key) const {
        Node* n = findNode(root, key);
        return n ? n->values : std::vector<int>();
    }

    size_t count(int key) const {
        Node* n = findNode(root, key);
        return n ? n->values.size() : 0;
    }

    // UPDATE: replace first matching (key, oldVal) -> (key, newVal)
    bool updateOne(int key, int oldVal, int newVal) {
        Node* n = findNode(root, key);
        if (n == nullptr) return false;
        for (size_t i = 0; i < n->values.size(); ++i) {
            if (n->values[i] == oldVal) {
                n->values[i] = newVal;
                return true;
            }
        }
        return false;
    }

    // DELETE: remove a single (key, value) pair
    bool eraseOne(int key, int value) {
        Node* n = findNode(root, key);
        if (n == nullptr) return false;
        auto it = std::find(n->values.begin(), n->values.end(), value);
        if (it == n->values.end()) return false;
        n->values.erase(it);
        --totalEntries;
        if (n->values.empty()) {
            size_t dummy = 1;
            root = eraseNodeRec(root, key, dummy);
        }
        return true;
    }

    // DELETE: remove ALL pairs with this key
    size_t eraseAll(int key) {
        size_t removed = 0;
        root = eraseNodeRec(root, key, removed);
        totalEntries -= removed;
        return removed;
    }

    size_t size() const { return totalEntries; }

    void display() const {
        std::cout << "{ ";
        inOrderPrint(root);
        std::cout << "} (total=" << totalEntries << ")\n";
    }
};

int main() {
    CustomMultiMap mm;

    std::cout << "=== CREATE (including duplicate key 20) ===\n";
    mm.insert(30, 300);
    mm.insert(10, 100);
    mm.insert(50, 500);
    mm.insert(20, 200);
    mm.insert(20, 205);
    mm.insert(40, 400);
    mm.display();

    std::cout << "=== READ (key 20) ===\n";
    std::vector<int> vals = mm.findAll(20);
    std::cout << "count(20) = " << mm.count(20) << ", values = [";
    for (size_t i = 0; i < vals.size(); ++i) {
        std::cout << vals[i] << (i + 1 < vals.size() ? ", " : "");
    }
    std::cout << "]\n";

    std::cout << "=== UPDATE (30: 300 -> 35) ===\n";
    mm.updateOne(30, 300, 35);
    mm.display();

    std::cout << "=== DELETE ONE (20, 200) ===\n";
    mm.eraseOne(20, 200);
    mm.display();

    std::cout << "=== DELETE ALL (20) ===\n";
    std::cout << "removed count: " << mm.eraseAll(20) << "\n";
    mm.display();
    return 0;
}