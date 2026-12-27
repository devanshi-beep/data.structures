#include <algorithm>
#include <climits>
#include <iostream>
#include <vector>

using namespace std;

void buildMin(const vector<int>& arr, vector<int>& tree, int node, int start, int end) {
    if (start == end) {
        tree[node] = arr[start];
        return;
    }
    int mid = (start + end) / 2;
    buildMin(arr, tree, 2 * node, start, mid);
    buildMin(arr, tree, 2 * node + 1, mid + 1, end);
    tree[node] = min(tree[2 * node], tree[2 * node + 1]);
}

void updateMin(vector<int>& tree, int node, int start, int end, int idx, int val) {
    if (start == end) {
        tree[node] = val;
        return;
    }
    int mid = (start + end) / 2;
    if (idx <= mid) {
        updateMin(tree, 2 * node, start, mid, idx, val);
    } else {
        updateMin(tree, 2 * node + 1, mid + 1, end, idx, val);
    }
    tree[node] = min(tree[2 * node], tree[2 * node + 1]);
}

int queryMin(const vector<int>& tree, int node, int start, int end, int l, int r) {
    if (r < start || end < l) return INT_MAX;
    if (l <= start && end <= r) return tree[node];
    int mid = (start + end) / 2;
    return min(
        queryMin(tree, 2 * node, start, mid, l, r),
        queryMin(tree, 2 * node + 1, mid + 1, end, l, r)
    );
}

int main() {
    vector<int> arr = {7, 2, 3, 9, 5, 1, 8};
    int n = static_cast<int>(arr.size());
    vector<int> tree(4 * n, INT_MAX);

    buildMin(arr, tree, 1, 0, n - 1);

    cout << "Min [0, 3]: " << queryMin(tree, 1, 0, n - 1, 0, 3) << endl;
    cout << "Min [2, 6]: " << queryMin(tree, 1, 0, n - 1, 2, 6) << endl;

    updateMin(tree, 1, 0, n - 1, 5, 10);
    cout << "After arr[5]=10 -> Min [2, 6]: " << queryMin(tree, 1, 0, n - 1, 2, 6) << endl;
    return 0;
}