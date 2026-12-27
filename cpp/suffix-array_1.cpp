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

int searchPattern(const string& s, const vector<int>& sa, const string& pat) {
    int lo = 0, hi = (int)sa.size() - 1;
    int m = (int)pat.size();
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int cmp = s.compare(sa[mid], m, pat);
        if (cmp == 0) return sa[mid];
        if (cmp < 0) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int main() {
    string s = "banana";
    vector<int> sa = buildSuffixArray(s);

    cout << "Suffix Array of \"" << s << "\":" << endl;
    for (int i = 0; i < (int)sa.size(); i++) {
        cout << "  sa[" << i << "] = " << sa[i] << " (" << s.substr(sa[i]) << ")" << endl;
    }

    vector<string> pats = {"nan", "ana", "ban", "xyz"};
    for (int i = 0; i < (int)pats.size(); i++) {
        int pos = searchPattern(s, sa, pats[i]);
        cout << "Pattern \"" << pats[i] << "\": "
             << (pos != -1 ? "Found at " + to_string(pos) : "Not found") << endl;
    }
    return 0;
}