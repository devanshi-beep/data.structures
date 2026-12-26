#include <iostream>
#include <deque>
#include <algorithm>

void printDeque(const std::deque<int>& d, const char* label) {
    std::cout << label << " (size=" << d.size() << "): [";
    for (std::size_t i = 0; i < d.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << d[i];
    }
    std::cout << "]\n";
}

int main() {
    // Declaration and initialization
    std::deque<int> d = {20, 30, 40};

    // CREATE at both ends (O(1)) and middle (O(N))
    d.push_front(10);
    d.emplace_front(5);
    d.push_back(50);
    d.insert(d.begin() + 3, 25);
    printDeque(d, "After create");

    // READ & SEARCH
    std::cout << "front=" << d.front() << ", back=" << d.back()
              << ", at(3)=" << d.at(3) << ", d[1]=" << d[1] << "\n";
    auto it = std::find(d.begin(), d.end(), 30);
    if (it != d.end()) {
        std::cout << "Found 30 at index " << (it - d.begin()) << "\n";
    }

    // UPDATE
    d[0] = 0;
    d.at(4) = 35;
    printDeque(d, "After update");

    // DELETE from both ends and middle
    d.pop_front();
    d.pop_back();
    d.erase(d.begin() + 2);
    printDeque(d, "After delete");

    // Sort & reverse traversal
    std::deque<int> s = {30, 10, 40, 20};
    std::sort(s.begin(), s.end());
    printDeque(s, "Sorted");
    std::cout << "Reverse: ";
    for (auto rit = s.rbegin(); rit != s.rend(); ++rit) {
        std::cout << *rit << " ";
    }
    std::cout << "\n";

    // Classic interview demo: Sliding Window Maximum (k = 3)
    int arr[] = {1, 3, -1, -3, 5, 3, 6, 7};
    int n = 8, k = 3;
    std::deque<int> dq; // stores indices in decreasing value order
    std::cout << "Sliding window max (k=3): ";
    for (int i = 0; i < n; ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) std::cout << arr[dq.front()] << " ";
    }
    std::cout << "\n";

    return 0;
}
