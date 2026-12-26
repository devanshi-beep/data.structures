#include <iostream>
#include <vector>

class FenwickTree {
private:
    int n;
    std::vector<int> arr; // 1-based original values
    std::vector<int> bit; // 1-based Binary Indexed Tree

    static int lowbit(int i) {
        return i & -i;
    }

    // O(n) construction using parent propagation
    void buildFromArr() {
        bit.assign(n + 1, 0);
        for (int i = 1; i <= n; ++i) {
            bit[i] += arr[i];
            int parent = i + lowbit(i);
            if (parent <= n) {
                bit[parent] += bit[i];
            }
        }
    }

public:
    FenwickTree() : n(0), arr(1, 0), bit(1, 0) {}

    explicit FenwickTree(const std::vector<int>& values) {
        build(values);
    }

    // CREATE / BUILD in O(n)
    void build(const std::vector<int>& values) {
        n = static_cast<int>(values.size());
        arr.assign(n + 1, 0);
        for (int i = 0; i < n; ++i) {
            arr[i + 1] = values[i];
        }
        buildFromArr();
    }

    int size() const { return n; }
    bool empty() const { return n == 0; }

    // INSERT at end in O(log n) without full rebuild
    void pushBack(int value) {
        ++n;
        arr.push_back(value);
        int sum = value;
        int span = lowbit(n);
        for (int idx = n - 1; idx > n - span; idx -= lowbit(idx)) {
            sum += bit[idx];
        }
        bit.push_back(sum);
    }

    // UPDATE: add delta at 1-based index in O(log n)
    bool pointAdd(int idx, int delta) {
        if (idx < 1 || idx > n) return false;
        arr[idx] += delta;
        for (int i = idx; i <= n; i += lowbit(i)) {
            bit[i] += delta;
        }
        return true;
    }

    // UPDATE: set arr[idx] = newValue in O(log n)
    bool pointSet(int idx, int newValue) {
        if (idx < 1 || idx > n) return false;
        int delta = newValue - arr[idx];
        return pointAdd(idx, delta);
    }

    // READ: prefix sum arr[1..idx] in O(log n)
    int prefixSum(int idx) const {
        if (idx < 1) return 0;
        if (idx > n) idx = n;
        int sum = 0;
        for (int i = idx; i > 0; i -= lowbit(i)) {
            sum += bit[i];
        }
        return sum;
    }

    // READ: range sum arr[l..r] in O(log n)
    int rangeSum(int l, int r) const {
        if (n == 0 || l > r) return 0;
        if (l < 1) l = 1;
        if (r > n) r = n;
        return prefixSum(r) - prefixSum(l - 1);
    }

    // READ: access element at 1-based index in O(1) (via arr)
    int get(int idx) const {
        if (idx < 1 || idx > n) return 0;
        return arr[idx];
    }

    // READ: linear search returning 1-based index or -1
    int search(int target) const {
        for (int i = 1; i <= n; ++i) {
            if (arr[i] == target) return i;
        }
        return -1;
    }

    // DELETE (logical zeroing) in O(log n): keeps indices stable
    bool logicalDelete(int idx) {
        if (idx < 1 || idx > n) return false;
        return pointSet(idx, 0);
    }

    // DELETE (physical removal + O(n) rebuild)
    bool deleteAndRebuild(int idx) {
        if (idx < 1 || idx > n) return false;
        arr.erase(arr.begin() + idx);
        --n;
        buildFromArr();
        return true;
    }

    void display() const {
        std::cout << "arr[1.." << n << "]: [";
        for (int i = 1; i <= n; ++i) {
            std::cout << arr[i] << (i < n ? ", " : "");
        }
        std::cout << "] | bit[1.." << n << "]: [";
        for (int i = 1; i <= n; ++i) {
            std::cout << bit[i] << (i < n ? ", " : "");
        }
        std::cout << "]\n";
    }
};

int main() {
    FenwickTree ft;
    std::cout << "Empty BIT? " << (ft.empty() ? "yes" : "no") << "\n";

    // Build O(n) with 10, 20, 30, 40, 50
    ft.build({10, 20, 30, 40, 50});
    std::cout << "After build: ";
    ft.display();

    // Read operations
    std::cout << "prefixSum(3) = " << ft.prefixSum(3) << "\n";
    std::cout << "rangeSum(2, 4) = " << ft.rangeSum(2, 4) << "\n";
    std::cout << "search(30) index = " << ft.search(30) << "\n";

    // Update: 30 -> 35 (index 3)
    ft.pointSet(3, 35);
    std::cout << "After pointSet(3, 35): ";
    ft.display();
    std::cout << "rangeSum(2, 4) = " << ft.rangeSum(2, 4) << "\n";

    // Insert at end in O(log n)
    ft.pushBack(60);
    std::cout << "After pushBack(60): ";
    ft.display();
    std::cout << "prefixSum(6) = " << ft.prefixSum(6) << "\n";

    // Logical delete index 2 (20 -> 0)
    ft.logicalDelete(2);
    std::cout << "After logicalDelete(2): ";
    ft.display();
    std::cout << "rangeSum(1, 3) = " << ft.rangeSum(1, 3) << "\n";

    // Physical delete index 2 + O(n) rebuild
    ft.deleteAndRebuild(2);
    std::cout << "After deleteAndRebuild(2): ";
    ft.display();
    std::cout << "rangeSum(1, 3) = " << ft.rangeSum(1, 3) << "\n";

    return 0;
}
