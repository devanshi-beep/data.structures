#include <iostream>
#include <queue>

void printMaxPQ(const char* label, std::priority_queue<int> pq) {
    std::cout << label << ": ";
    if (pq.empty()) {
        std::cout << "[empty]\n";
        return;
    }
    bool first = true;
    while (!pq.empty()) {
        if (!first) std::cout << " ";
        first = false;
        std::cout << pq.top();
        pq.pop();
    }
    std::cout << "\n";
}

int main() {
    // std::priority_queue is a Max-Heap by default!
    std::priority_queue<int> pq;
    printMaxPQ("1. Empty", pq);

    // Create / Insert
    for (int v : {10, 20, 30, 40, 50}) pq.push(v);
    std::cout << "2. After push 10..50 | top=" << pq.top() << "\n";

    // Read (descending order copy)
    printMaxPQ("3. Sorted drain copy", pq);

    // Update 30->35 (rebuild pattern since STL priority_queue has immutable elements)
    std::priority_queue<int> updated;
    bool replaced = false;
    while (!pq.empty()) {
        int x = pq.top();
        pq.pop();
        if (!replaced && x == 30) {
            updated.push(35);
            replaced = true;
        } else {
            updated.push(x);
        }
    }
    pq = updated;
    printMaxPQ("4. After update 30->35", pq);

    // Delete 20 via rebuild
    std::priority_queue<int> filtered;
    bool deleted = false;
    while (!pq.empty()) {
        int x = pq.top();
        pq.pop();
        if (!deleted && x == 20) {
            deleted = true;
            continue;
        }
        filtered.push(x);
    }
    pq = filtered;
    printMaxPQ("5. After delete 20", pq);
    return 0;
}
