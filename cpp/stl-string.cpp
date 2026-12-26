#include <iostream>
#include <string>
using namespace std;

int main() {
    // 1. Declare and initialize
    string s = "hello";

    // 2. Create (append text)
    s += " world";
    s.push_back('!');

    // 3. Read and search
    cout << "Text: " << s << " (length=" << s.length() << ")\n";
    cout << "First char: " << s[0] << ", Substring: " << s.substr(0, 5) << "\n";
    auto pos = s.find("world");
    if (pos != string::npos)
        cout << "Found 'world' at index: " << pos << "\n";

    // 4. Update character and substring
    s[0] = 'H';
    s.replace(6, 5, "C++");

    // 5. Delete last char
    s.pop_back();

    // 6. Traverse characters with range-for
    cout << "Chars: ";
    for (char c : s)
        cout << c << " ";
    cout << "\n";
    return 0;
}
