#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <vector>

// Pure ISO C++17 Order-Statistic Set backed by a self-balancing AVL Tree.
// Supports find_by_order (kthSmallest) and order_of_key (countLessThan) in O(log n).
class OrderStatisticSet {
private:
    struct Node {
        int key;
        int height;
        int sz; // subtree size
        Node* left;
        Node* right;
        explicit Node(int k) : key(k), height(1), sz(1), left(nullptr), right(nullptr) {}
    };

    Node* root;

    static int getHeight(Node* n) { return n ? n->height : 0; }
    static int getSize(Node* n) { return n ? n->sz : 0; }

    static void pull(Node* n) {
        if (!n) return;
        n->height = 1 + std::max(getHeight(n->left), getHeight(n->right));
        n->sz = 1 + getSize(n->left) + getSize(n->right);
    }

    static int balanceFactor(Node* n) {
        return n ? (getHeight(n->left) - getHeight(n->right)) : 0;
    }

    static Node* rotateRight(Node* y) {
        Node* x = y->left;
        Node* t2 = x->right;
        x->right = y;
        y->left = t2;
        pull(y);
        pull(x);
        return x;
    }

    static Node* rotateLeft(Node* x) {
        Node* y = x->right;
        Node* t2 = y->left;
        y->left = x;
        x->right = t2;
        pull(x);
        pull(y);
        return y;
    }

    static Node* rebalance(Node* n) {
        pull(n);
        int bf = balanceFactor(n);
        if (bf > 1) {
            if (balanceFactor(n->left) < 0) n->left = rotateLeft(n->left);
            return rotateRight(n);
        }
        if (bf < -1) {
            if (balanceFactor(n->right) > 0) n->right = rotateRight(n->right);
            return rotateLeft(n);
        }
        return n;
    }

    static Node* insertNode(Node* n, int key, bool& inserted) {
        if (!n) {
            inserted = true;
            return new Node(key);
        }
        if (key < n->key) n->left = insertNode(n->left, key, inserted);
        else if (key > n->key) n->right = insertNode(n->right, key, inserted);
        else return n; // unique keys only
        return rebalance(n);
    }

    static Node* minNode(Node* n) {
        while (n->left) n = n->left;
        return n;
    }

    static Node* eraseNode(Node* n, int key, bool& erased) {
        if (!n) return nullptr;
        if (key < n->key) {
            n->left = eraseNode(n->left, key, erased);
        } else if (key > n->key) {
            n->right = eraseNode(n->right, key, erased);
        } else {
            erased = true;
            if (!n->left || !n->right) {
                Node* child = n->left ? n->left : n->right;
                delete n;
                return child;
            }
            Node* succ = minNode(n->right);
            n->key = succ->key;
            bool dummy = false;
            n->right = eraseNode(n->right, succ->key, dummy);
        }
        return rebalance(n);
    }

    static void inorderCollect(Node* n, std::vector<int>& out) {
        if (!n) return;
        inorderCollect(n->left, out);
        out.push_back(n->key);
        inorderCollect(n->right, out);
    }

    static void destroy(Node* n) {
        if (!n) return;
        destroy(n->left);
        destroy(n->right);
        delete n;
    }

public:
    OrderStatisticSet() : root(nullptr) {}
    ~OrderStatisticSet() { destroy(root); }

    OrderStatisticSet(const OrderStatisticSet&) = delete;
    OrderStatisticSet& operator=(const OrderStatisticSet&) = delete;

    bool empty() const { return root == nullptr; }
    int size() const { return getSize(root); }

    // CREATE: insert unique key in O(log n)
    bool insert(int key) {
        bool inserted = false;
        root = insertNode(root, key, inserted);
        return inserted;
    }

    // READ: membership search in O(log n)
    bool find(int key) const {
        Node* cur = root;
        while (cur) {
            if (key < cur->key) cur = cur->left;
            else if (key > cur->key) cur = cur->right;
            else return true;
        }
        return false;
    }

    // READ (find_by_order): 0-indexed k-th smallest element in O(log n)
    int kthSmallest(int k) const {
        if (k < 0 || k >= size()) {
            throw std::out_of_range("k out of range in kthSmallest");
        }
        Node* cur = root;
        while (cur) {
            int leftSz = getSize(cur->left);
            if (k < leftSz) {
                cur = cur->left;
            } else if (k == leftSz) {
                return cur->key;
            } else {
                k -= (leftSz + 1);
                cur = cur->right;
            }
        }
        throw std::out_of_range("unreachable");
    }

    // READ (order_of_key): count of elements strictly less than x in O(log n)
    int countLessThan(int x) const {
        int count = 0;
        Node* cur = root;
        while (cur) {
            if (x <= cur->key) {
                cur = cur->left;
            } else {
                count += 1 + getSize(cur->left);
                cur = cur->right;
            }
        }
        return count;
    }

    // UPDATE: replace oldKey with newKey safely (erase + insert keeps BST & AVL invariants)
    bool update(int oldKey, int newKey) {
        if (!find(oldKey) || find(newKey)) return false;
        erase(oldKey);
        insert(newKey);
        return true;
    }

    // DELETE: remove key in O(log n)
    bool erase(int key) {
        bool erased = false;
        root = eraseNode(root, key, erased);
        return erased;
    }

    void display(const char* label) const {
        std::vector<int> vals;
        inorderCollect(root, vals);
        std::cout << "  " << label << " (sorted, n=" << vals.size() << "): {";
        for (std::size_t i = 0; i < vals.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << vals[i];
        }
        std::cout << "}\n";
    }
};

int main() {
    OrderStatisticSet os;
    std::cout << "=== Ordered Set (Order-Statistic AVL Tree) CRUD Demo ===\n";
    std::cout << "Step 1 (Empty): size=" << os.size() << "\n";

    // Step 2: Insert 30, 10, 50, 20, 40 (out-of-order to exercise AVL rotations)
    int vals[] = {30, 10, 50, 20, 40};
    for (int i = 0; i < 5; ++i) os.insert(vals[i]);
    std::cout << "\nStep 2 (After inserting 30,10,50,20,40):\n";
    os.display("Set");

    // Step 3: Read / find / kthSmallest / countLessThan
    std::cout << "\nStep 3 (Read & Order Statistics in O(log n)):\n";
    std::cout << "  find(30): " << (os.find(30) ? "true" : "false") << "\n";
    std::cout << "  kthSmallest(0): " << os.kthSmallest(0) << "\n";
    std::cout << "  kthSmallest(2): " << os.kthSmallest(2) << " (median)\n";
    std::cout << "  countLessThan(35): " << os.countLessThan(35) << "\n";

    // Step 4: Update 30 -> 35
    os.update(30, 35);
    std::cout << "\nStep 4 (After Update 30 -> 35):\n";
    os.display("Set");
    std::cout << "  countLessThan(35): " << os.countLessThan(35) << "\n";

    // Step 5: Delete 20
    os.erase(20);
    std::cout << "\nStep 5 (After Delete 20):\n";
    os.display("Set");

    // Step 6: Final order-statistic queries
    std::cout << "\nStep 6 (Final Queries):\n";
    std::cout << "  kthSmallest(1): " << os.kthSmallest(1) << "\n";
    std::cout << "  countLessThan(50): " << os.countLessThan(50) << "\n";
    return 0;
}
