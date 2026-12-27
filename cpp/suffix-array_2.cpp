#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> buildSuffixArray(const string& s) {
    int n = (int)s.size();
    vector<int> sa(n), rnk(n), tmp(n);
    for (int i = 0; i < n; i++) {
        sa[i] = i;
        rnk[i] = (unsigned char)s[i];
    }

    for (int k = 1; k < n; k <<= 1) {
        auto cmp = [&](int a, int b) {
            if (rnk[a] != rnk[b]) return rnk[a] < rnk[b];
            int ra = (a + k < n) ? rnk[a + k] : -1;
            int rb = (b + k < n) ? rnk[b + k] : -1;
            return ra < rb;
        };
        sort(sa.begin(), sa.end(), cmp);

        tmp[sa[0]] = 0;
        for (int i = 1; i < n; i++) {
            tmp[sa[i]] = tmp[sa[i - 1]] + (cmp(sa[i - 1], sa[i]) ? 1 : 0);
        }
        rnk = tmp;
        if (rnk[sa[n - 1]] == n - 1) break;
    }
    return sa;
}

vector<int> buildLCP(const string& s, const vector<int>& sa) {
    int n = (int)s.size();
    vector<int> inv(n, 0), lcp(n, 0);
    for (int i = 0; i < n; i++) inv[sa[i]] = i;

    int h = 0;
    for (int i = 0; i < n; i++) {
        if (inv[i] > 0) {
            int j = sa[inv[i] - 1];
            while (i + h < n && j + h < n && s[i + h] == s[j + h]) {
                h++;
            }
            lcp[inv[i]] = h;
            if (h > 0) h--;
        }
    }
    return lcp;
}

int main() {
    string s = "ababa";
    vector<int> sa = buildSuffixArray(s);
    vector<int> lcp = buildLCP(s, sa);

    long long n = (long long)s.size();
    long long lcpSum = 0;
    cout << "i | sa[i] | lcp[i] | suffix" << endl;
    for (int i = 0; i < (int)n; i++) {
        lcpSum += lcp[i];
        cout << i << " |   " << sa[i] << "   |   " << lcp[i] << "    | " << s.substr(sa[i]) << endl;
    }

    long long distinct = n * (n + 1) / 2 - lcpSum;
    cout << "Distinct non-empty substrings: " << distinct << endl;
    return 0;
}