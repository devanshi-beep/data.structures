#include <iostream>
#include <string>
#include <algorithm>
#include <cctype>
#include <sstream>

int main() {
    // Declaration and initialization
    std::string s = "hello";
    std::string stars(4, '*');
    std::cout << "Init: '" << s << "', stars: '" << stars << "'\n";

    // CREATE (append, push_back, insert)
    s += " world";
    s.push_back('!');
    s.insert(5, " C++");
    std::cout << "After create: '" << s << "' (size=" << s.size() << ")\n";

    // READ & substr
    std::cout << "front='" << s.front() << "', back='" << s.back()
              << "', at(0)='" << s.at(0) << "'\n";
    std::string sub = s.substr(6, 3);
    std::cout << "substr(6, 3): '" << sub << "'\n";

    // SEARCH
    std::size_t pos = s.find("world");
    if (pos != std::string::npos) {
        std::cout << "'world' found at index " << pos << "\n";
    }
    std::cout << "rfind('l')=" << s.rfind('l')
              << ", find('xyz')==npos: " << (s.find("xyz") == std::string::npos ? "yes" : "no") << "\n";

    // UPDATE (char edit, replace, uppercase)
    s[0] = 'H';
    s.replace(pos, 5, "STL");
    std::cout << "After replace: '" << s << "'\n";

    std::string upper = sub;
    for (char& c : upper) {
        c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
    }
    std::cout << "Upper: '" << upper << "'\n";

    // DELETE (pop_back, erase, erase-remove)
    s.pop_back(); // remove '!'
    s.erase(5, 4); // remove " C++"
    std::cout << "After erase: '" << s << "'\n";

    std::string noisy = "a-b-c-d";
    noisy.erase(std::remove(noisy.begin(), noisy.end(), '-'), noisy.end());
    std::cout << "After remove '-': '" << noisy << "'\n";

    // Conversions
    int val = std::stoi("1234");
    std::string back = std::to_string(val + 6);
    std::cout << "stoi/to_string: " << val << " -> '" << back << "'\n";

    // Tokenize using istringstream
    std::istringstream iss("one two three");
    std::string tok;
    std::cout << "Tokens: ";
    while (iss >> tok) {
        std::cout << "[" << tok << "] ";
    }
    std::cout << "\n";

    // Reverse traversal & palindrome check
    std::string pal = "level";
    std::string rev(pal.rbegin(), pal.rend());
    std::cout << pal << " is palindrome: " << (pal == rev ? "true" : "false") << "\n";

    return 0;
}
