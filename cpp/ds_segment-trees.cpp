#include <iostream>
#include <stdexcept>
#include <vector>

class SegmentTree {
private:
    int n;
    std::vector<long long> tree;
    std::vector<long long> lazy;

    void buildRec(const std::vector<int>& arr, int node, int start, int end) {
        if (start == end) {
            tree[node] = arr[start];
            return;
        }
        int mid = start + (end - start) / 2;
        buildRec(arr, 2 * node, start, mid);
        buildRec(arr, 2 * node + 1, mid + 1, end);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    void push(int node, int start, int end) {
        if (lazy[node] != 0 && start != end) {
            int mid = start + (end - start) / 2;
            long long val = lazy[node];
            tree[2 * node] += val * (mid - start + 1);
            lazy[2 * node] += val;
            tree[2 * node + 1] += val * (end - mid);
            lazy[2 * node + 1] += val;
            lazy[node] = 0;
        }
    }

    long long queryRec(int node, int start, int end, int l, int r) {
        if (r < start || end < l) return 0; // Identity for sum
        if (l <= start && end <= r) return tree[node];
        push(node, start, end);
        int mid = start + (end - start) / 2;
        return queryRec(2 * node, start, mid, l, r)
             + queryRec(2 * node + 1, mid + 1, end, l, r);
    }

    void pointUpdateRec(int node, int start, int end, int idx, int newVal) {
        if (start == end) {
            tree[node] = newVal;
            lazy[node] = 0;
            return;
        }
        push(node, start, end);
        int mid = start + (end - start) / 2;
        if (idx <= mid) {
            pointUpdateRec(2 * node, start, mid, idx, newVal);
        } else {
            pointUpdateRec(2 * node + 1, mid + 1, end, idx, newVal);
        }
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    void rangeAddRec(int node, int start, int end, int l, int r, long long delta) {
        if (r < start || end < l) return;
        if (l <= start && end <= r) {
            tree[node] += delta * (end - start + 1);
            lazy[node] += delta;
            return;
        }
        push(node, start, end);
        int mid = start + (end - start) / 2;
        rangeAddRec(2 * node, start, mid, l, r, delta);
        rangeAddRec(2 * node + 1, mid + 1, end, l, r, delta);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }

    void collectLeaves(int node, int start, int end, std::vector<long long>& out) {
        if (start == end) {
            out[start] = tree[node];
            return;
        }
        push(node, start, end);
        int mid = start + (end - start) / 2;
        collectLeaves(2 * node, start, mid, out);
        collectLeaves(2 * node + 1, mid + 1, end, out);
    }

public:
    SegmentTree() : n(0) {}

    explicit SegmentTree(const std::vector<int>& arr) : n(0) {
        build(arr);
    }

    // O(n) creation / rebuild
    void build(const std::vector<int>& arr) {
        n = static_cast<int>(arr.size());
        if (n == 0) {
            tree.clear();
            lazy.clear();
            return;
        }
        tree.assign(4 * n, 0);
        lazy.assign(4 * n, 0);
        buildRec(arr, 1, 0, n - 1);
    }

    int size() const { return n; }
    bool empty() const { return n == 0; }

    // O(log n) inclusive range sum query [l, r]
    long long rangeSum(int l, int r) {
        if (n == 0 || l < 0 || r >= n || l > r) {
            throw std::out_of_range("Invalid range for rangeSum");
        }
        return queryRec(1, 0, n - 1, l, r);
    }

    // O(log n) point update: arr[idx] = newVal
    void pointUpdate(int idx, int newVal) {
        if (idx < 0 || idx >= n) {
            throw std::out_of_range("Index out of range for pointUpdate");
        }
        pointUpdateRec(1, 0, n - 1, idx, newVal);
    }

    // O(log n) range add with lazy propagation: arr[i] += delta for i in [l, r]
    void rangeAdd(int l, int r, long long delta) {
        if (n == 0 || l < 0 || r >= n || l > r) {
            throw std::out_of_range("Invalid range for rangeAdd");
        }
        rangeAddRec(1, 0, n - 1, l, r, delta);
    }

    // Append element via rebuild: O(n)
    void appendElement(int val) {
        std::vector<int> vals(n + 1);
        if (n > 0) {
            std::vector<long long> current(n);
            collectLeaves(1, 0, n - 1, current);
            for (int i = 0; i < n; ++i) vals[i] = static_cast<int>(current[i]);
        }
        vals[n] = val;
        build(vals);
    }

    // Logical delete: reset arr[idx] to sum identity (0) in O(log n)
    void logicalDelete(int idx) {
        pointUpdate(idx, 0);
    }

    // Physical delete: remove index and rebuild in O(n)
    void physicalDelete(int idx) {
        if (idx < 0 || idx >= n) {
            throw std::out_of_range("Index out of range for physicalDelete");
        }
        std::vector<long long> current(n);
        collectLeaves(1, 0, n - 1, current);
        std::vector<int> rebuilt;
        for (int i = 0; i < n; ++i) {
            if (i != idx) rebuilt.push_back(static_cast<int>(current[i]));
        }
        build(rebuilt);
    }

    void display(const char* label) {
        std::cout << label << ": ";
        if (n == 0) {
            std::cout << "[empty]\n";
            return;
        }
        std::vector<long long> leaves(n);
        collectLeaves(1, 0, n - 1, leaves);
        std::cout << "[";
        for (int i = 0; i < n; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << leaves[i];
        }
        std::cout << "] | totalSum=" << tree[1] << "\n";
    }
};

int main() {
    SegmentTree st;
    st.display("1. Empty");

    st.build({10, 20, 30, 40, 50});
    st.display("2. Built from {10,20,30,40,50}");

    std::cout << "3. rangeSum(1, 3) = " << st.rangeSum(1, 3)
              << " | rangeSum(0, 4) = " << st.rangeSum(0, 4) << "\n";

    st.pointUpdate(2, 35);
    st.display("4. After pointUpdate(idx=2, 30->35)");
    std::cout << "   rangeSum(1, 3) = " << st.rangeSum(1, 3) << "\n";

    st.rangeAdd(0, 2, 5);
    st.display("5. After lazy rangeAdd(0..2, +5)");
    std::cout << "   rangeSum(0, 2) = " << st.rangeSum(0, 2) << "\n";

    st.logicalDelete(1);
    st.display("6. After logicalDelete(idx=1 -> 0)");

    st.appendElement(60);
    st.display("7. After appendElement(60) [rebuild]");

    st.physicalDelete(1);
    st.display("8. After physicalDelete(idx=1) [rebuild]");
    return 0;
}
