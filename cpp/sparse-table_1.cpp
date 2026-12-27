#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

class SparseTableMin {
    vector<int> lg;
    vector<vector<int>> st;

public:
    SparseTableMin(const vector<int>& arr) {
        int n = (int)arr.size();
        lg.assign(n + 1, 0);
        for (int i = 2; i <= n; i++) {
            lg[i] = lg[i / 2] + 1;
        }

        int K = lg[n] + 1;
        st.assign(K, vector<int>(n));
        for (int i = 0; i < n; i++) {
            st[0][i] = arr[i];
        }

        for (int k = 1; k < K; k++) {
            int len = 1 << k;
            int half = len >> 1;
            for (int i = 0; i + len <= n; i++) {
                st[k][i] = min(st[k - 1][i], st[k - 1][i + half]);
            }
        }
    }

    int query(int l, int r) const {
        int k = lg[r - l + 1];
        return min(st[k][l], st[k][r - (1 << k) + 1]);
    }
};

int main() {
    vector<int> arr = {7, 2, 3, 0, 5, 10, 3, 12, 18};
    SparseTableMin st(arr);

    cout << "min(0, 4) = " << st.query(0, 4) << endl;
    cout << "min(4, 7) = " << st.query(4, 7) << endl;
    cout << "min(7, 8) = " << st.query(7, 8) << endl;
    cout << "min(1, 2) = " << st.query(1, 2) << endl;
    return 0;
}