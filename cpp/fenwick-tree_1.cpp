#include <iostream>
#include <vector>
using namespace std;

class FenwickTree {
    int n;
    vector<int> bit;

public:
    FenwickTree(int size) : n(size), bit(size + 1, 0) {}

    void add(int i, int delta) {
        for (; i <= n; i += i & -i) {
            bit[i] += delta;
        }
    }

    int prefixSum(int i) const {
        int sum = 0;
        for (; i > 0; i -= i & -i) {
            sum += bit[i];
        }
        return sum;
    }

    int rangeSum(int l, int r) const {
        return prefixSum(r) - prefixSum(l - 1);
    }
};

int main() {
    vector<int> arr = {0, 3, 2, -1, 6, 5, 4, -3, 3}; // 1-based
    int n = (int)arr.size() - 1;
    FenwickTree ft(n);

    for (int i = 1; i <= n; i++) {
        ft.add(i, arr[i]);
    }

    cout << "prefixSum(4) = " << ft.prefixSum(4) << endl;
    cout << "rangeSum(2, 6) = " << ft.rangeSum(2, 6) << endl;

    ft.add(3, 5); // arr[3] changes from -1 to 4
    cout << "After add(3, +5):" << endl;
    cout << "prefixSum(4) = " << ft.prefixSum(4) << endl;
    cout << "rangeSum(2, 6) = " << ft.rangeSum(2, 6) << endl;
    return 0;
}