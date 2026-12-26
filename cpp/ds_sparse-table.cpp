#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

const int MAXN = 100;
const int MAXL = 10;

int arr[MAXN];
int st[MAXL][MAXN];  // st[k][i] = min on arr[i .. i + 2^k - 1]
int lg[MAXN];        // precomputed floor(log2(len))
int n = 0;

void build(vector<int> vals) {
    n = (int)vals.size();
    lg[1] = 0;
    for (int i = 2; i <= n; i++)
        lg[i] = lg[i / 2] + 1;

    for (int i = 0; i < n; i++) {
        arr[i] = vals[i];
        st[0][i] = vals[i];
    }

    for (int k = 1; (1 << k) <= n; k++) {
        for (int i = 0; i + (1 << k) <= n; i++) {
            st[k][i] = min(st[k - 1][i], st[k - 1][i + (1 << (k - 1))]);
        }
    }
}

// O(1) Range Minimum Query (overlap is safe for min)
int queryMin(int l, int r) {
    int k = lg[r - l + 1];
    return min(st[k][l], st[k][r - (1 << k) + 1]);
}

int search(int target) {
    for (int i = 0; i < n; i++)
        if (arr[i] == target) return i;
    return -1;
}

// Sparse Table is static, so updates rebuild the table in O(n log n)
void updateAt(int idx, int newVal) {
    vector<int> vals(arr, arr + n);
    vals[idx] = newVal;
    build(vals);
}

void removeAt(int idx) {
    vector<int> vals;
    for (int i = 0; i < n; i++)
        if (i != idx) vals.push_back(arr[i]);
    build(vals);
}

void printArray() {
    cout << "arr: [";
    for (int i = 0; i < n; i++) {
        cout << arr[i];
        if (i + 1 < n) cout << ", ";
    }
    cout << "]\n";
}

int main() {
    build({30, 10, 50, 20, 40});
    printArray();
    cout << "queryMin(0, 4) = " << queryMin(0, 4) << "\n";
    cout << "queryMin(2, 4) = " << queryMin(2, 4) << "\n";
    cout << "queryMin(0, 0) = " << queryMin(0, 0) << "\n";
    cout << "search(20) index = " << search(20) << "\n";

    updateAt(1, 35);
    cout << "\nAfter updateAt(1, 35) (rebuilt):\n";
    printArray();
    cout << "queryMin(0, 4) = " << queryMin(0, 4) << "\n";

    removeAt(3);
    cout << "\nAfter removeAt(3) (rebuilt):\n";
    printArray();
    cout << "queryMin(0, 3) = " << queryMin(0, 3) << "\n";
    return 0;
}