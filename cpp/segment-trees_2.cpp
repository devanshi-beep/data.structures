#include <iostream>
#include <vector>

using namespace std;

void build(const vector<int>& arr, vector<int>& tree, int node, int start, int end) {
    if (start == end) {
        tree[node] = arr[start];
        return;
    }
    int mid = (start + end) / 2;
    build(arr, tree, 2 * node, start, mid);
    build(arr, tree, 2 * node + 1, mid + 1, end);
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}

void update(vector<int>& tree, int node, int start, int end, int idx, int val) {
    if (start == end) {
        tree[node] = val;
        return;
    }
    int mid = (start + end) / 2;
    if (idx <= mid) {
        update(tree, 2 * node, start, mid, idx, val);
    } else {
        update(tree, 2 * node + 1, mid + 1, end, idx, val);
    }
    tree[node] = tree[2 * node] + tree[2 * node + 1];
}

int querySum(const vector<int>& tree, int node, int start, int end, int l, int r) {
    if (r < start || end < l) return 0;
    if (l <= start && end <= r) return tree[node];
    int mid = (start + end) / 2;
    return querySum(tree, 2 * node, start, mid, l, r)
         + querySum(tree, 2 * node + 1, mid + 1, end, l, r);
}

int main() {
    vector<int> arr = {2, 4, 5, 7, 8, 9};
    int n = static_cast<int>(arr.size());
    vector<int> tree(4 * n, 0);

    build(arr, tree, 1, 0, n - 1);
    cout << "Before update -> Sum [1, 4]: " << querySum(tree, 1, 0, n - 1, 1, 4) << endl;

    // Update arr[2] from 5 to 10
    update(tree, 1, 0, n - 1, 2, 10);
    cout << "After arr[2]=10 -> Sum [1, 4]: " << querySum(tree, 1, 0, n - 1, 1, 4) << endl;

    // Update arr[4] from 8 to 1
    update(tree, 1, 0, n - 1, 4, 1);
    cout << "After arr[4]=1  -> Sum [1, 4]: " << querySum(tree, 1, 0, n - 1, 1, 4) << endl;
    return 0;
}