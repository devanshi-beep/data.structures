#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int firstUniqueChar(const string& s) {
    unordered_map<char, int> freq;
    for (char ch : s) {
        ++freq[ch];
    }
    for (int i = 0; i < static_cast<int>(s.size()); ++i) {
        if (freq[s[i]] == 1) return i;
    }
    return -1;
}

int main() {
    string s1 = "loveleetcode";
    string s2 = "aabbcc";
    int idx1 = firstUniqueChar(s1);
    int idx2 = firstUniqueChar(s2);
    cout << s1 << " -> index " << idx1;
    if (idx1 != -1) cout << " ('" << s1[idx1] << "')";
    cout << "\n";
    cout << s2 << " -> index " << idx2 << "\n";
    return 0;
}