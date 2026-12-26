#include <iostream>
#include <stdexcept>
#include <vector>

class CompleteBinaryTree {
private:
    int* data;
    std::size_t sz;
    std::size_t cap;

    void grow() {
        std::size_t newCap = (cap == 0) ? 4 : cap * 2;
        int* next = new int[newCap];
        for (std::size_t i = 0; i < sz; ++i) {
            next[i] = data[i];
        }
        delete[] data;
        data = next;
        cap = newCap;
    }

    static std::size_t parentIdx(std::size_t i) { return (i - 1) / 2; }
    static std::size_t leftIdx(std::size_t i) { return 2 * i + 1; }
    static std::size_t rightIdx(std::size_t i) { return 2 * i + 2; }

    void inorderHelper(std::size_t i, std::vector<int>& out) const {
        if (i >= sz) return;
        inorderHelper(leftIdx(i), out);
        out.push_back(data[i]);
        inorderHelper(rightIdx(i), out);
    }

public:
    CompleteBinaryTree() : data(nullptr), sz(0), cap(0) {}
    CompleteBinaryTree(const CompleteBinaryTree&) = delete;
    CompleteBinaryTree& operator=(const CompleteBinaryTree&) = delete;
    ~CompleteBinaryTree() { delete[] data; }

    std::size_t size() const { return sz; }
    bool empty() const { return sz == 0; }

    void clear() {
        sz = 0;
    }

    void create(const std::vector<int>& values) {
        clear();
        for (std::size_t i = 0; i < values.size(); ++i) {
            insert(values[i]);
        }
    }

    // Appending at index sz automatically fills the next left-to-right level slot!
    void insert(int val) {
        if (sz == cap) grow();
        data[sz++] = val;
    }

    int search(int target) const {
        for (std::size_t i = 0; i < sz; ++i) {
            if (data[i] == target) return static_cast<int>(i);
        }
        return -1;
    }

    int getAt(std::size_t idx) const {
        if (idx >= sz) throw std::out_of_range("Index out of range");
        return data[idx];
    }

    // Update by value (first match)
    bool update(int oldVal, int newVal) {
        int idx = search(oldVal);
        if (idx == -1) return false;
        data[idx] = newVal;
        return true;
    }

    // Deleting replaces target with the LAST element and shrinks size by 1
    // -> completeness is strictly preserved in O(1) after locating the node!
    bool deleteElement(int key) {
        int idx = search(key);
        if (idx == -1) return false;
        data[idx] = data[sz - 1];
        --sz;
        return true;
    }

    // Verifies every node index < sz has no gaps (guaranteed by array representation)
    bool isComplete() const {
        for (std::size_t i = 0; i < sz; ++i) {
            std::size_t r = rightIdx(i);
            std::size_t l = leftIdx(i);
            if (r < sz && l >= sz) return false;
        }
        return true;
    }

    void displayRelations(std::size_t idx) const {
        if (idx >= sz) return;
        std::cout << "  Node[" << idx << "]=" << data[idx];
        if (idx > 0) std::cout << ", parent=" << data[parentIdx(idx)];
        else std::cout << ", parent=NONE (root)";
        if (leftIdx(idx) < sz) std::cout << ", left=" << data[leftIdx(idx)];
        if (rightIdx(idx) < sz) std::cout << ", right=" << data[rightIdx(idx)];
        std::cout << "\n";
    }

    void display(const char* label) const {
        std::vector<int> in;
        inorderHelper(0, in);
        std::cout << label << "\n  Array (level-order): [";
        for (std::size_t i = 0; i < sz; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << data[i];
        }
        std::cout << "]\n  Inorder            : [";
        for (std::size_t i = 0; i < in.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << in[i];
        }
        std::cout << "]\n  Size=" << sz << ", Complete? " << (isComplete() ? "Yes" : "No") << "\n";
    }
};

int main() {
    CompleteBinaryTree cbt;
    cbt.create({10, 20, 30, 40, 50});
    cbt.display("After create {10, 20, 30, 40, 50}:");
    cbt.displayRelations(0);
    cbt.displayRelations(1);
    cbt.displayRelations(4);

    std::cout << "\nSearch 30 -> index " << cbt.search(30) << "\n";

    std::cout << "\nUpdate 30 -> 35:\n";
    cbt.update(30, 35);
    cbt.display("After update 30 -> 35:");

    std::cout << "\nDelete 20 (swapped with last element 50):\n";
    cbt.deleteElement(20);
    cbt.display("Final Complete Binary Tree:");
    return 0;
}
