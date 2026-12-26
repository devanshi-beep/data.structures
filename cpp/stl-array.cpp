#include <iostream>
#include <array>
#include <algorithm>

void printArray(const std::array<int, 5>& arr, const char* label) {
    std::cout << label << ": [";
    for (std::size_t i = 0; i < arr.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << arr[i];
    }
    std::cout << "]\n";
}

int main() {
    // Declaration and initialization patterns
    std::array<int, 5> arr = {10, 20, 30, 40, 50};
    std::array<int, 5> partial = {1, 2}; // remaining elements are 0
    std::array<int, 5> filled{};
    filled.fill(7);

    printArray(arr, "Init arr");
    printArray(partial, "Partial init");
    printArray(filled, "Filled with 7");

    // CREATE / overwrite from another array of same type & size
    std::array<int, 5> copyArr = arr;
    std::cout << "copyArr == arr: " << (copyArr == arr ? "true" : "false") << "\n";

    // READ
    std::cout << "front=" << arr.front() << ", back=" << arr.back()
              << ", at(2)=" << arr.at(2) << ", size=" << arr.size()
              << ", empty=" << (arr.empty() ? "true" : "false") << "\n";

    // Raw pointer access (C API interop)
    const int* raw = arr.data();
    std::cout << "data()[3]=" << raw[3] << "\n";

    // SEARCH (linear)
    auto it = std::find(arr.begin(), arr.end(), 30);
    if (it != arr.end()) {
        std::cout << "Found 30 at index " << (it - arr.begin()) << "\n";
    }

    // UPDATE
    arr[1] = 25;
    arr.at(3) = 45;
    printArray(arr, "After update");

    // Sort & binary search
    std::array<int, 5> unsorted = {50, 10, 40, 20, 30};
    std::sort(unsorted.begin(), unsorted.end());
    printArray(unsorted, "Sorted unsorted");
    std::cout << "binary_search(40): "
              << (std::binary_search(unsorted.begin(), unsorted.end(), 40) ? "found" : "no") << "\n";

    // DELETE (logical deletion via sentinel & shift)
    int logicalSize = static_cast<int>(arr.size());
    int delIdx = 2; // remove 30
    for (int i = delIdx; i < logicalSize - 1; ++i) {
        arr[i] = arr[i + 1];
    }
    arr[logicalSize - 1] = 0;
    --logicalSize;
    std::cout << "After logical delete at idx 2 (logicalSize=" << logicalSize << "): [";
    for (int i = 0; i < logicalSize; ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << arr[i];
    }
    std::cout << "]\n";

    // Swap two std::array instances
    std::array<int, 5> other = {9, 8, 7, 6, 5};
    copyArr.swap(other);
    printArray(copyArr, "After swap (copyArr)");

    // TRAVERSAL: range-based for, reverse iterator
    std::cout << "Reverse traversal: ";
    for (auto rit = copyArr.rbegin(); rit != copyArr.rend(); ++rit) {
        std::cout << *rit << " ";
    }
    std::cout << "\n";

    // Bounds-checked exception handling
    try {
        std::cout << arr.at(10) << "\n";
    } catch (const std::out_of_range& e) {
        std::cout << "Caught out_of_range as expected\n";
    }

    return 0;
}
