#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s = "10 20 30 40 50";
    cout << "Initial: " << s << " (len=" << s.length() << ")\n";

    size_t pos = s.find("30");
    if (pos != string::npos) {
        cout << "Found \"30\" at index " << pos << "\n";
        s.replace(pos, 2, "35");
    }
    cout << "After replace: " << s << "\n";

    s.append(" 60");
    cout << "After append: " << s << "\n";

    s.erase(3, 3);
    cout << "After erase: " << s << "\n";

    cout << "Slice(0, 5): " << s.substr(0, 5) << "\n";

    reverse(s.begin(), s.end());
    cout << "After reverse: " << s << "\n";

    return 0;
}