#include <cctype>
#include <deque>
#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(const string& s) {
    deque<char> dq;
    for (char ch : s) {
        if (isalnum(static_cast<unsigned char>(ch))) {
            dq.push_back(static_cast<char>(tolower(static_cast<unsigned char>(ch))));
        }
    }
    while (dq.size() > 1) {
        if (dq.front() != dq.back()) return false;
        dq.pop_front();
        dq.pop_back();
    }
    return true;
}

int main() {
    string tests[] = {"racecar", "A man, a plan, a canal: Panama", "hello"};
    for (const string& s : tests) {
        cout << s << " -> " << (isPalindrome(s) ? "Yes" : "No") << "\n";
    }
    return 0;
}