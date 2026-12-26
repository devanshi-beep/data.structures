#include <iostream>

// Frequency-counted BST MultiSet (stores each distinct value once with freq)
class CustomMultiSet {
private:
    struct Node {
        int key;
        int freq;
        Node* left;
        Node* right;
        Node(int k, int f = 1) : key(k), freq(f), left(nullptr), right(nullptr) {}
    };

    Node* root;
    size_t totalCount;
    size_t distinctCount;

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

    static Node* insertRec(Node* node, int key, bool& isNew) {
        if (node == nullptr) {
            isNew = true;
            return new Node(key, 1);
        }
        if (key < node->key) {
            node->left = insertRec(node->left, key, isNew);
        } else if (key > node->key) {
            node->right = insertRec(node->right, key, isNew);
        } else {
            ++(node->freq);
            isNew = false;
        }
        return node;
    }

    static Node* minNode(Node* node) {
        while (node != nullptr && node->left != nullptr) node = node->left;
        return node;
    }

    static Node* eraseNodeRec(Node* node, int key, int& removedFreq) {
        if (node == nullptr) return nullptr;
        if (key < node->key) {
            node->left = eraseNodeRec(node->left, key, removedFreq);
        } else if (key > node->key) {
            node->right = eraseNodeRec(node->right, key, removedFreq);
        } else {
            if (removedFreq == 0) removedFreq = node->freq;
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
            node->freq = succ->freq;
            int sentinel = -1; // avoid double counting
            node->right = eraseNodeRec(node->right, succ->key, sentinel);
        }
        return node;
    }

    static void inOrderPrint(const Node* node) {
        if (node == nullptr) return;
        inOrderPrint(node->left);
        for (int i = 0; i < node->freq; ++i) {
            std::cout << node->key << " ";
        }
        inOrderPrint(node->right);
    }

public:
    CustomMultiSet() : root(nullptr), totalCount(0), distinctCount(0) {}
    ~CustomMultiSet() { destroy(root); }

    CustomMultiSet(const CustomMultiSet&) = delete;
    CustomMultiSet& operator=(const CustomMultiSet&) = delete;

    // CREATE: duplicates increment freq
    void insert(int key) {
        bool isNew = false;
        root = insertRec(root, key, isNew);
        ++totalCount;
        if (isNew) ++distinctCount;
    }

    // READ
    int count(int key) const {
        Node* n = findNode(root, key);
        return n ? n->freq : 0;
    }

    bool contains(int key) const { return count(key) > 0; }

    // DELETE ONE copy of key
    bool eraseOne(int key) {
        Node* n = findNode(root, key);
        if (n == nullptr) return false;
        --totalCount;
        if (n->freq > 1) {
            --(n->freq);
        } else {
            int sentinel = -1;
            root = eraseNodeRec(root, key, sentinel);
            --distinctCount;
        }
        return true;
    }

    // DELETE ALL copies of key
    int eraseAll(int key) {
        int removed = 0;
        root = eraseNodeRec(root, key, removed);
        if (removed > 0) {
            totalCount -= static_cast<size_t>(removed);
            --distinctCount;
        }
        return removed;
    }

    // UPDATE ONE occurrence oldVal -> newVal
    bool updateOne(int oldVal, int newVal) {
        if (!contains(oldVal)) return false;
        if (oldVal == newVal) return true;
        eraseOne(oldVal);
        insert(newVal);
        return true;
    }

    size_t size() const { return totalCount; }
    size_t distinctSize() const { return distinctCount; }

    void display() const {
        std::cout << "{ ";
        inOrderPrint(root);
        std::cout << "} (total=" << totalCount << ", distinct=" << distinctCount << ")\n";
    }
};

int main() {
    CustomMultiSet ms;

    std::cout << "=== CREATE (with duplicates of 20) ===\n";
    ms.insert(30);
    ms.insert(10);
    ms.insert(20);
    ms.insert(50);
    ms.insert(20);
    ms.insert(40);
    ms.display();

    std::cout << "=== READ ===\n";
    std::cout << "count(20) = " << ms.count(20)
              << ", contains(30) = " << (ms.contains(30) ? "true" : "false")
              << ", count(99) = " << ms.count(99) << "\n";

    std::cout << "=== UPDATE ONE (30 -> 35) ===\n";
    ms.updateOne(30, 35);
    ms.display();

    std::cout << "=== DELETE ONE (20) ===\n";
    ms.eraseOne(20);
    ms.display();

    std::cout << "=== DELETE ALL (add 20 twice, then eraseAll(20)) ===\n";
    ms.insert(20);
    ms.insert(20);
    ms.display();
    std::cout << "eraseAll(20) removed: " << ms.eraseAll(20) << "\n";
    ms.display();
    return 0;
}