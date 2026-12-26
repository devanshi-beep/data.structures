#include <iostream>
using namespace std;

int getLength(char s[]) {
    int len = 0;
    while (s[len] != '\0') len++;
    return len;
}

int searchSub(char s[], char sub[]) {
    int n = getLength(s), m = getLength(sub);
    if (m == 0) return 0;
    for (int i = 0; i <= n - m; i++) {
        int j = 0;
        while (j < m && s[i + j] == sub[j]) j++;
        if (j == m) return i;
    }
    return -1;
}

void updateChar(char s[], int pos, char ch) {
    int n = getLength(s);
    if (pos < 0 || pos >= n) {
        cout << "Invalid index\n";
        return;
    }
    s[pos] = ch;
}

void appendStr(char s[], int cap, char extra[]) {
    int n = getLength(s), m = getLength(extra);
    if (n + m >= cap) {
        cout << "Not enough space\n";
        return;
    }
    for (int i = 0; i <= m; i++) s[n + i] = extra[i];
}

void deleteSub(char s[], int pos, int count) {
    int n = getLength(s);
    if (pos < 0 || pos >= n || count <= 0) return;
    if (pos + count > n) count = n - pos;
    for (int i = pos; i + count <= n; i++) s[i] = s[i + count];
}

void reverseStr(char s[]) {
    int l = 0, r = getLength(s) - 1;
    while (l < r) {
        char temp = s[l];
        s[l] = s[r];
        s[r] = temp;
        l++;
        r--;
    }
}

int main() {
    char s[100] = "10 20 30 40 50";
    char target[] = "30";
    char extra[] = " 60";

    cout << "Initial: " << s << " (len=" << getLength(s) << ")\n";
    cout << "Search \"30\" -> index " << searchSub(s, target) << "\n";

    updateChar(s, 7, '5');
    cout << "After update index 7 to '5': " << s << "\n";

    appendStr(s, 100, extra);
    cout << "After append \" 60\": " << s << "\n";

    deleteSub(s, 3, 3);
    cout << "After delete(3, 3): " << s << "\n";

    reverseStr(s);
    cout << "After reverse: " << s << "\n";

    return 0;
}