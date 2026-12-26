#include <algorithm>
#include <functional>
#include <iostream>
#include <vector>

void printVec(const char* label, const std::vector<int>& v) {
    std::cout << label << ": ";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i > 0) std::cout << " ";
        std::cout << v[i];
    }
    std::cout << "\n";
}

int main() {
    std::vector<int> v = {10, 20, 30, 40, 50};
    // Default comparator makes a Max-Heap in O(n)
    std::make_heap(v.begin(), v.end());
    printVec("Max-heap after make_heap", v);

    // Insert 60
    v.push_back(60);
    std::push_heap(v.begin(), v.end());
    printVec("After push_heap(60)", v);

    // Extract max
    std::pop_heap(v.begin(), v.end());
    int mx = v.back();
    v.pop_back();
    std::cout << "Popped max: " << mx << "\n";
    printVec("After pop_heap", v);

    // Min-heap mode with std::greater<int>()
    std::make_heap(v.begin(), v.end(), std::greater<int>());
    printVec("Min-heap after make_heap", v);
    std::cout << "Min top: " << v.front() << "\n";
    return 0;
}
