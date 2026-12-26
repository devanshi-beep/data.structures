#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> vec;
    vec.reserve(2); // start with capacity 2 to observe growth

    int vals[] = {10, 20, 30, 40, 50};
    for (int v : vals) {
        vec.push_back(v);
    }

    auto display = [&](const char* label) {
        std::cout << label << " [";
        for (std::size_t i = 0; i < vec.size(); ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << vec[i];
        }
        std::cout << "] (size=" << vec.size() << ", cap=" << vec.capacity() << ")\n";
    };

    display("After Insert");

    std::cout << "Read index 2: " << vec.at(2) << "\n";
    auto it = std::find(vec.begin(), vec.end(), 40);
    if (it != vec.end()) {
        std::cout << "Search 40: index " << (it - vec.begin()) << "\n";
    }

    // Update 30 -> 35
    auto upd = std::find(vec.begin(), vec.end(), 30);
    if (upd != vec.end()) {
        *upd = 35;
    }
    display("After Update 30->35");

    // Delete 20
    auto del = std::find(vec.begin(), vec.end(), 20);
    if (del != vec.end()) {
        vec.erase(del);
    }
    display("Final");

    return 0;
}
