#include <algorithm>
#include <array>
#include <cstddef>
#include <iostream>

int main() {
    // Fixed compile-time capacity of 8, with logical active size tracking
    std::array<int, 8> arr = {10, 20, 30, 40, 50, 0, 0, 0};
    std::size_t sz = 5;

    auto display = [&](const char* label) {
        std::cout << label << " [";
        for (std::size_t i = 0; i < sz; ++i) {
            if (i > 0) std::cout << ", ";
            std::cout << arr[i];
        }
        std::cout << "] (size=" << sz << "/" << arr.size() << ")\n";
    };

    display("After Insert");

    // Read (checked via .at()) and search via std::find
    std::cout << "Read index 2: " << arr.at(2) << "\n";
    auto it = std::find(arr.begin(), arr.begin() + sz, 40);
    if (it != arr.begin() + sz) {
        std::cout << "Search 40: index " << (it - arr.begin()) << "\n";
    }

    // Update 30 -> 35
    auto upd = std::find(arr.begin(), arr.begin() + sz, 30);
    if (upd != arr.begin() + sz) {
        *upd = 35;
    }
    display("After Update 30->35");

    // Delete 20 by shifting left (std::remove keeps active range contiguous)
    auto newEnd = std::remove(arr.begin(), arr.begin() + sz, 20);
    sz = static_cast<std::size_t>(newEnd - arr.begin());
    display("Final");

    return 0;
}
