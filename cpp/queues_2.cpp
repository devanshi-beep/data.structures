#include <iostream>
#include <queue>
#include <string>
using namespace std;

void generateBinary(int n) {
    queue<string> q;
    q.push("1");
    for (int i = 1; i <= n; ++i) {
        string cur = q.front();
        q.pop();
        cout << cur << (i == n ? "\n" : " ");
        q.push(cur + "0");
        q.push(cur + "1");
    }
}

int main() {
    int n = 8;
    cout << "Binary 1.." << n << ": ";
    generateBinary(n);
    return 0;
}