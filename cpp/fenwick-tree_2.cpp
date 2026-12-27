#include <algorithm>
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
};

long long countInversions(const vector<int>& arr) {
    vector<int> vals = arr;
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());

    FenwickTree ft((int)vals.size());
    long long inversions = 0;

    for (int i = 0; i < (int)arr.size(); i++) {
        int rank = (int)(lower_bound(vals.begin(), vals.end(), arr[i]) - vals.begin()) + 1;
        inversions += (i - ft.prefixSum(rank));
        ft.add(rank, 1);
    }
    return inversions;
}

int main() {
    vector<int> arr = {8, 4, 2, 1};
    cout << "Array: 8 4 2 1" << endl;
    cout << "Inversions: " << countInversions(arr) << endl;

    vector<int> arr2 = {3, 1, 2, 5, 4};
    cout << "Array: 3 1 2 5 4" << endl;
    cout << "Inversions: " << countInversions(arr2) << endl;
    return 0;
}