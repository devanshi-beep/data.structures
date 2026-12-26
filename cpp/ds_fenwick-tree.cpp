#include <iostream>
#include <vector>
using namespace std;

const int MAXN = 100;
int n = 0;
int arr[MAXN];  // 1-based original values
int bit[MAXN];  // 1-based Binary Indexed Tree

void add(int i, int delta) {
    while (i <= n) {
        bit[i] += delta;
        i += i & -i;  // move to parent
    }
}

void build(vector<int> vals) {
    n = (int)vals.size();
    for (int i = 0; i <= n; i++) {
        arr[i] = 0;
        bit[i] = 0;
    }
    for (int i = 1; i <= n; i++) {
        arr[i] = vals[i - 1];
        add(i, arr[i]);
    }
}

int prefixSum(int i) {
    int sum = 0;
    while (i > 0) {
        sum += bit[i];
        i -= i & -i;  // move to previous range
    }
    return sum;
}

int rangeSum(int l, int r) {
    return prefixSum(r) - prefixSum(l - 1);
}

void update(int i, int newVal) {
    int delta = newVal - arr[i];
    arr[i] = newVal;
    add(i, delta);
}

int search(int target) {
    for (int i = 1; i <= n; i++)
        if (arr[i] == target) return i;
    return -1;
}

// Removing an element shifts indices, so rebuild the BIT
void removeAt(int idx) {
    vector<int> next;
    for (int i = 1; i <= n; i++)
        if (i != idx) next.push_back(arr[i]);
    build(next);
}

void printState() {
    cout << "arr[1.." << n << "]: ";
    for (int i = 1; i <= n; i++) cout << arr[i] << " ";
    cout << "\nbit[1.." << n << "]: ";
    for (int i = 1; i <= n; i++) cout << bit[i] << " ";
    cout << "\n";
}

int main() {
    build({10, 20, 30, 40, 50});
    printState();
    cout << "prefixSum(3) = " << prefixSum(3) << "\n";
    cout << "rangeSum(2, 4) = " << rangeSum(2, 4) << "\n";
    cout << "search(30) index = " << search(30) << "\n";

    update(3, 35);
    cout << "\nAfter update(3, 35):\n";
    printState();
    cout << "rangeSum(2, 4) = " << rangeSum(2, 4) << "\n";

    removeAt(2);
    cout << "\nAfter removeAt(2) (rebuilt):\n";
    printState();
    cout << "prefixSum(4) = " << prefixSum(4) << "\n";
    return 0;
}