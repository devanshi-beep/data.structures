#include <iostream>
#include <deque>
#include <algorithm>

void printDeque(const std::deque<int>& dq) {
    if (dq.empty()) {
        std::cout << "[empty]\n";
        return;
    }
    std::cout << "[front] ";
    for (std::size_t i = 0; i < dq.size(); ++i) {
        std::cout << dq[i];
        if (i + 1 < dq.size()) std::cout << " <-> ";
    }
    std::cout << " [back] (size=" << dq.size() << ")\n";
}

int main() {
    std::deque<int> dq;

    // CREATE
    for (int x : {10, 20, 30, 40, 50}) {
        dq.push_back(x);
    }
    std::cout << "After push_back(10..50): ";
    printDeque(dq);

    dq.push_front(5);
    std::cout << "After push_front(5): ";
    printDeque(dq);

    // READ: O(1) random access & ends + O(n) find
    std::cout << "front() -> " << dq.front() << ", back() -> " << dq.back()
              << ", dq[3] -> " << dq[3] << "\n";
    auto it = std::find(dq.begin(), dq.end(), 30);
    if (it != dq.end()) {
        std::cout << "find(30) -> index " << (it - dq.begin()) << "\n";
    }

    // UPDATE: O(1) at iterator/index
    if (it != dq.end()) *it = 35;
    std::cout << "After update(30 -> 35): ";
    printDeque(dq);

    // DELETE: middle O(n), ends O(1)
    auto delIt = std::find(dq.begin(), dq.end(), 20);
    if (delIt != dq.end()) dq.erase(delIt);
    std::cout << "After erase(20): ";
    printDeque(dq);

    dq.pop_front();
    dq.pop_back();
    std::cout << "After pop_front() & pop_back(): ";
    printDeque(dq);

    return 0;
}
