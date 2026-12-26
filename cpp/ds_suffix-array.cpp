#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

string text;
vector<int> sa;   // suffix starting indices in sorted order
vector<int> lcp;  // longest common prefix of adjacent suffixes

bool cmpSuffix(int a, int b) {
    return text.compare(a, text.size() - a, text, b, text.size() - b) < 0;
}

void buildSuffixArray(string s) {
    text = s;
    int n = (int)text.size();
    sa.resize(n);
    for (int i = 0; i < n; i++) sa[i] = i;
    sort(sa.begin(), sa.end(), cmpSuffix);

    // Kasai's O(n) LCP construction
    vector<int> rankPos(n);
    for (int i = 0; i < n; i++) rankPos[sa[i]] = i;

    lcp.assign(n, 0);
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (rankPos[i] == n - 1) {
            k = 0;
            continue;
        }
        int j = sa[rankPos[i] + 1];
        while (i + k < n && j + k < n && text[i + k] == text[j + k]) k++;
        lcp[rankPos[i] + 1] = k;
        if (k > 0) k--;
    }
}

int searchPattern(string pat) {
    int lo = 0, hi = (int)sa.size() - 1;
    int m = (int)pat.size();
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        int cmp = text.compare(sa[mid], m, pat);
        if (cmp == 0) return sa[mid];
        if (cmp < 0) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int countDistinctSubstrings() {
    int n = (int)text.size();
    int total = n * (n + 1) / 2;
    for (int x : lcp) total -= x;
    return total;
}

void printTable() {
    cout << "Text: \"" << text << "\"\n";
    cout << "idx  SA  LCP  suffix\n";
    for (int i = 0; i < (int)sa.size(); i++) {
        cout << " " << i << "    " << sa[i] << "    " << lcp[i]
             << "    " << text.substr(sa[i]) << "\n";
    }
}

int main() {
    buildSuffixArray("banana");
    printTable();
    cout << "search(\"nan\") = index " << searchPattern("nan") << "\n";
    cout << "search(\"xyz\") = index " << searchPattern("xyz") << "\n";
    cout << "Distinct substrings = " << countDistinctSubstrings() << "\n";
    return 0;
}