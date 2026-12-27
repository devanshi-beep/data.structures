#include <iostream>
#include <string>
using namespace std;

void naiveSearch(const string& text, const string& pattern) {
    int n = static_cast<int>(text.size());
    int m = static_cast<int>(pattern.size());
    bool found = false;

    for (int i = 0; i <= n - m; i++) {
        int j = 0;
        while (j < m && text[i + j] == pattern[j]) {
            j++;
        }
        if (j == m) {
            cout << "Match at index " << i << endl;
            found = true;
        }
    }
    if (!found) {
        cout << "No match found" << endl;
    }
}

int main() {
    string text = "ababcabcabababd";
    string pattern = "ab";
    cout << "Text: " << text << ", Pattern: " << pattern << endl;
    naiveSearch(text, pattern);
    return 0;
}