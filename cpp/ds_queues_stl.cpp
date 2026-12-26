#include <iostream>
#include <queue>
#include <list>

void printQueue(std::queue<int> q) {
    // Passed by value to avoid mutating caller's queue
    if (q.empty()) {
        std::cout << "[empty]\n";
        return;
    }
    std::cout << "[front] ";
    while (!q.empty()) {
        std::cout << q.front();
        q.pop();
        if (!q.empty()) std::cout << " <- ";
    }
    std::cout << " [rear]\n";
}

bool updateQueueValue(std::queue<int>& q, int oldVal, int newVal) {
    std::queue<int> temp;
    bool updated = false;
    while (!q.empty()) {
        int val = q.front();
        q.pop();
        if (val == oldVal && !updated) {
            temp.push(newVal);
            updated = true;
        } else {
            temp.push(val);
        }
    }
    q.swap(temp); // O(1) pointer swap
    return updated;
}

bool deleteQueueValue(std::queue<int>& q, int target) {
    std::queue<int> temp;
    bool removed = false;
    while (!q.empty()) {
        int val = q.front();
        q.pop();
        if (val == target && !removed) {
            removed = true;
        } else {
            temp.push(val);
        }
    }
    q.swap(temp);
    return removed;
}

int main() {
    std::queue<int> q;

    // CREATE
    for (int x : {10, 20, 30, 40, 50}) {
        q.push(x);
    }
    std::cout << "After push(10..50): ";
    printQueue(q);

    // READ
    std::cout << "front() -> " << q.front() << ", back() -> " << q.back()
              << ", size() -> " << q.size() << "\n";

    // UPDATE (helper drains into temp queue and swaps in O(1))
    updateQueueValue(q, 30, 35);
    std::cout << "After update(30 -> 35): ";
    printQueue(q);

    // DELETE (arbitrary item via temp queue)
    deleteQueueValue(q, 20);
    std::cout << "After delete(20): ";
    printQueue(q);

    // Native O(1) pop
    q.pop();
    std::cout << "After pop(): ";
    printQueue(q);

    // Custom underlying container: std::list
    std::queue<int, std::list<int>> listQ;
    listQ.emplace(100);
    listQ.emplace(200);
    std::cout << "list-backed queue front() -> " << listQ.front()
              << ", back() -> " << listQ.back() << "\n";

    return 0;
}
