#include <iostream>
#include <vector>
using namespace std;

int myGcd(int a, int b) {
    while (b != 0) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}

class SparseTableGCD {
    vector<int> lg;
    vector<vector<int>> st;

public:
    SparseTableGCD(const vector<int>& arr) {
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
                st[k][i] = myGcd(st[k - 1][i], st[k - 1][i + half]);
            }
        }
    }

    int query(int l, int r) const {
        int k = lg[r - l + 1];
        return myGcd(st[k][l], st[k][r - (1 << k) + 1]);
    }
};

int main() {
    vector<int> arr = {2, 3, 60, 90, 50};
    SparseTableGCD st(arr);

    cout << "gcd(0, 1) = " << st.query(0, 1) << endl;
    cout << "gcd(1, 3) = " << st.query(1, 3) << endl;
    cout << "gcd(2, 4) = " << st.query(2, 4) << endl;
    cout << "gcd(0, 4) = " << st.query(0, 4) << endl;
    return 0;
}