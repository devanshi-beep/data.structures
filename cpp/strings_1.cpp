#include <cctype>
#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(const string& s) {
    int left = 0;
    int right = static_cast<int>(s.size()) - 1;
    while (left < right) {
        while (left < right && !isalnum(static_cast<unsigned char>(s[left]))) {
            left++;
        }
        while (left < right && !isalnum(static_cast<unsigned char>(s[right]))) {
            right--;
        }
        if (tolower(static_cast<unsigned char>(s[left])) !=
            tolower(static_cast<unsigned char>(s[right]))) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

int main() {
    string s1 = "A man, a plan, a canal: Panama";
    string s2 = "hello world";

    cout << s1 << " -> " << (isPalindrome(s1) ? "Palindrome" : "Not palindrome") << endl;
    cout << s2 << " -> " << (isPalindrome(s2) ? "Palindrome" : "Not palindrome") << endl;
    return 0;
}