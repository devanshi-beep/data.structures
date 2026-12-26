#include <iostream>
#include <string>

int main() {
    std::string s;
    const char* tokens[] = {"10", " 20", " 30", " 40", " 50"};
    for (const char* t : tokens) {
        s.append(t);
    }
    std::cout << "After Insert \"" << s << "\" (len=" << s.size() << ")\n";

    // Read & Search
    std::cout << "Read index 6: '" << s.at(6) << "'\n";
    std::size_t pos30 = s.find("30");
    if (pos30 != std::string::npos) {
        std::cout << "Search \"30\": index " << pos30 << "\n";
    }

    // Update 30 -> 35
    if (pos30 != std::string::npos) {
        s.replace(pos30, 2, "35");
    }
    std::cout << "After Update 30->35 \"" << s << "\" (len=" << s.size() << ")\n";

    // Delete "20 "
    std::size_t pos20 = s.find("20 ");
    if (pos20 != std::string::npos) {
        s.erase(pos20, 3);
    }
    std::cout << "Final \"" << s << "\" (len=" << s.size() << ")\n";

    return 0;
}
