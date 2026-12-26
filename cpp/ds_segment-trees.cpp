#include <iostream>
using namespace std;

int arr[100];
int seg[400];
int n;

void build(int idx, int l, int r) {
    if (l == r) {
        seg[idx] = arr[l];
        return;
    }
    int mid = (l + r) / 2;
    build(2 * idx, l, mid);
    build(2 * idx + 1, mid + 1, r);
    seg[idx] = seg[2 * idx] + seg[2 * idx + 1];
}

int query(int idx, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;        // No overlap
    if (ql <= l && r <= qr) return seg[idx]; // Complete overlap
    int mid = (l + r) / 2;
    return query(2 * idx, l, mid, ql, qr)
         + query(2 * idx + 1, mid + 1, r, ql, qr);
}

void update(int idx, int l, int r, int pos, int val) {
    if (l == r) {
        arr[pos] = val;
        seg[idx] = val;
        return;
    }
    int mid = (l + r) / 2;
    if (pos <= mid) update(2 * idx, l, mid, pos, val);
    else update(2 * idx + 1, mid + 1, r, pos, val);
    seg[idx] = seg[2 * idx] + seg[2 * idx + 1];
}

void removeVal(int pos) {
    // Logical delete: set element to 0 so sums skip it
    update(1, 0, n - 1, pos, 0);
}

void printArr() {
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;
}

int main() {
    int vals[] = {2, 4, 6, 8, 10, 12};
    n = 6;
    for (int i = 0; i < n; i++) arr[i] = vals[i];

    build(1, 0, n - 1);
    cout << "Array: "; printArr();
    cout << "Sum [1..4]: " << query(1, 0, n - 1, 1, 4) << endl;

    update(1, 0, n - 1, 2, 10);
    cout << "After update arr[2]=10, Sum [1..4]: " << query(1, 0, n - 1, 1, 4) << endl;

    removeVal(3);
    cout << "After logical delete idx 3: "; printArr();
    cout << "Sum [1..4]: " << query(1, 0, n - 1, 1, 4) << endl;
    return 0;
}
