#include <iostream>
#include <string>
using namespace std;

bool areAnagrams(const string& a, const string& b) {
    if (a.size() != b.size()) {
        return false;
    }
    int count[26] = {0};
    for (int i = 0; i < static_cast<int>(a.size()); i++) {
        count[a[i] - 'a']++;
        count[b[i] - 'a']--;
    }
    for (int i = 0; i < 26; i++) {
        if (count[i] != 0) {
            return false;
        }
    }
    return true;
}

int main() {
    cout << "listen & silent -> " << (areAnagrams("listen", "silent") ? "Yes" : "No") << endl;
    cout << "apple & paper   -> " << (areAnagrams("apple", "paper") ? "Yes" : "No") << endl;
    return 0;
}