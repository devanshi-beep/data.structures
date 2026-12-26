#include <algorithm>
#include <iostream>
#include <vector>

class SparseTable {
private:
    int n;
    std::vector<int> arr;
    std::vector<int> logs;
    std::vector<std::vector<int>> st; // st[k][i] = min on [i, i + 2^k - 1]

    void buildInternal() {
        n = static_cast<int>(arr.size());
        logs.assign(n + 1, 0);
        for (int i = 2; i <= n; ++i) {
            logs[i] = logs[i / 2] + 1;
        }
        st.clear();
        if (n == 0) return;

        int maxK = logs[n] + 1;
        st.assign(maxK, std::vector<int>(n, 0));
        for (int i = 0; i < n; ++i) {
            st[0][i] = arr[i];
        }
        for (int k = 1; k < maxK; ++k) {
            int half = 1 << (k - 1);
            int limit = n - (1 << k) + 1;
            for (int i = 0; i < limit; ++i) {
                st[k][i] = std::min(st[k - 1][i], st[k - 1][i + half]);
            }
        }
    }

public:
    SparseTable() : n(0) {}

    explicit SparseTable(const std::vector<int>& values) {
        build(values);
    }

    // CREATE / BUILD in O(n log n)
    void build(const std::vector<int>& values) {
        arr = values;
        buildInternal();
    }

    int size() const { return n; }
    bool empty() const { return n == 0; }

    // READ: Range Minimum Query on [l, r] (0-based, inclusive) in O(1)
    bool queryMin(int l, int r, int& result) const {
        if (n == 0 || l < 0 || r >= n || l > r) return false;
        int k = logs[r - l + 1];
        int rightStart = r - (1 << k) + 1;
        result = std::min(st[k][l], st[k][rightStart]);
        return true;
    }

    // READ: direct access O(1)
    bool get(int idx, int& value) const {
        if (idx < 0 || idx >= n) return false;
        value = arr[idx];
        return true;
    }

    // READ: linear search returning 0-based index or -1
    int search(int target) const {
        for (int i = 0; i < n; ++i) {
            if (arr[i] == target) return i;
        }
        return -1;
    }

    // INSERT: Sparse Table is immutable -> rebuild in O(n log n)
    void insertAt(int idx, int value) {
        if (idx < 0) idx = 0;
        if (idx > n) idx = n;
        arr.insert(arr.begin() + idx, value);
        buildInternal();
    }

    // UPDATE: Sparse Table is immutable -> rebuild in O(n log n)
    bool updateAt(int idx, int newValue) {
        if (idx < 0 || idx >= n) return false;
        arr[idx] = newValue;
        buildInternal();
        return true;
    }

    // DELETE: Sparse Table is immutable -> rebuild in O(n log n)
    bool deleteAt(int idx) {
        if (idx < 0 || idx >= n) return false;
        arr.erase(arr.begin() + idx);
        buildInternal();
        return true;
    }

    bool deleteByValue(int target) {
        int idx = search(target);
        if (idx == -1) return false;
        return deleteAt(idx);
    }

    void display() const {
        std::cout << "arr: [";
        for (int i = 0; i < n; ++i) {
            std::cout << arr[i] << (i + 1 < n ? ", " : "");
        }
        std::cout << "] (levels=" << st.size() << ")\n";
    }
};

int main() {
    SparseTable table;
    std::cout << "Empty table? " << (table.empty() ? "yes" : "no") << "\n";

    // Build with 30, 10, 50, 20, 40
    table.build({30, 10, 50, 20, 40});
    std::cout << "After build: ";
    table.display();

    int ans = 0;
    if (table.queryMin(0, 4, ans)) std::cout << "queryMin(0, 4) = " << ans << "\n";
    if (table.queryMin(2, 4, ans)) std::cout << "queryMin(2, 4) = " << ans << "\n";
    if (table.queryMin(0, 0, ans)) std::cout << "queryMin(0, 0) = " << ans << "\n";
    std::cout << "search(20) index = " << table.search(20) << "\n";

    // Update 30 -> 35 (triggers O(n log n) rebuild)
    table.updateAt(0, 35);
    std::cout << "After updateAt(0, 35): ";
    table.display();
    if (table.queryMin(0, 0, ans)) std::cout << "queryMin(0, 0) = " << ans << "\n";

    // Delete value 20 (triggers O(n log n) rebuild)
    table.deleteByValue(20);
    std::cout << "After deleteByValue(20): ";
    table.display();
    if (table.queryMin(2, 3, ans)) std::cout << "queryMin(2, 3) = " << ans << "\n";

    // Insert 5 at index 2 (triggers O(n log n) rebuild)
    table.insertAt(2, 5);
    std::cout << "After insertAt(2, 5): ";
    table.display();
    if (table.queryMin(0, 4, ans)) std::cout << "queryMin(0, 4) = " << ans << "\n";

    return 0;
}
