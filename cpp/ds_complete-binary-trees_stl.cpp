#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

int main() {
    // std::priority_queue uses std::vector + complete binary tree index math
    std::vector<int> arr = {10, 20, 30, 40, 50};
    std::make_heap(arr.begin(), arr.end());
    std::cout << "Heapified complete tree array: ";
    for (std::size_t i = 0; i < arr.size(); ++i) {
        std::cout << arr[i] << " ";
    }
    std::cout << "\n";

    // Insert 60 while preserving completeness + heap order
    arr.push_back(60);
    std::push_heap(arr.begin(), arr.end());
    std::cout << "After push_heap(60), root = " << arr.front() << "\n";

    // Delete root (swaps with last element, shrinks, sifts down)
    std::pop_heap(arr.begin(), arr.end());
    arr.pop_back();
    std::cout << "After pop_heap(), new root = " << arr.front() << "\n";

    // Standard wrapper: std::priority_queue
    std::priority_queue<int> pq(arr.begin(), arr.end());
    std::cout << "Priority queue pop order: ";
    while (!pq.empty()) {
        std::cout << pq.top() << " ";
        pq.pop();
    }
    std::cout << "\n";
    return 0;
}
