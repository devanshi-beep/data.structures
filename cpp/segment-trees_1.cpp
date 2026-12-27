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

    cout << "Sum [0, 5]: " << querySum(tree, 1, 0, n - 1, 0, 5) << endl;
    cout << "Sum [1, 3]: " << querySum(tree, 1, 0, n - 1, 1, 3) << endl;
    cout << "Sum [2, 4]: " << querySum(tree, 1, 0, n - 1, 2, 4) << endl;
    return 0;
}