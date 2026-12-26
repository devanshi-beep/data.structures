#include <functional>
#include <iostream>
#include <queue>
#include <vector>

void printMinPQ(const char* label, std::priority_queue<int, std::vector<int>, std::greater<int>> pq) {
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
    // Min-Heap using std::greater<int>
    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;
    printMinPQ("1. Empty", pq);

    // Create / Insert
    for (int v : {50, 30, 40, 10, 20}) pq.push(v);
    std::cout << "2. After push 50,30,40,10,20 | top=" << pq.top() << "\n";

    // Read
    printMinPQ("3. Sorted drain copy", pq);

    // Update 30->35 (STL priority_queue has no direct update: rebuild)
    std::priority_queue<int, std::vector<int>, std::greater<int>> updated;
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
    printMinPQ("4. After update 30->35", pq);

    // Delete 20 via rebuild
    std::priority_queue<int, std::vector<int>, std::greater<int>> filtered;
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
    printMinPQ("5. After delete 20", pq);
    return 0;
}
