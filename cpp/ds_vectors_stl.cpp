#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    v.reserve(4);

    // Insert 10, 20, 30, 40, 50 (emplace_back constructs in place)
    v.emplace_back(10);
    v.emplace_back(20);
    v.emplace_back(30);
    v.emplace_back(40);
    v.emplace_back(50);

    auto display = [&](const char* label) {
        std::cout << label << " [";
        for (std::size_t i = 0; i < v.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << v[i];
        }
        std::cout << "] (size=" << v.size() << ", cap=" << v.capacity() << ")\n";
    };

    display("After Insert");

    // Read & Search
    std::cout << "Read index 2: " << v.at(2) << " (front=" << v.front() << ", back=" << v.back() << ")\n";
    auto it = std::find(v.begin(), v.end(), 40);
    if (it != v.end()) {
        std::cout << "Search 40: index " << (it - v.begin()) << "\n";
    }

    // Update 30 -> 35
    std::replace(v.begin(), v.end(), 30, 35);
    display("After Update 30->35");

    // Delete 20 via Erase-Remove idiom
    v.erase(std::remove(v.begin(), v.end(), 20), v.end());
    v.shrink_to_fit();
    display("Final");

    return 0;
}
