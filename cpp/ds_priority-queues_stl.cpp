#include <iostream>
#include <queue>
#include <vector>
#include <functional>
#include <string>

struct Task {
    std::string name;
    int priority;
};

struct CompareTask {
    // Returns true when `a` has LOWER priority than `b` (max-priority at top)
    bool operator()(const Task& a, const Task& b) const {
        return a.priority < b.priority;
    }
};

void printMaxPQ(std::priority_queue<int> pq) {
    std::cout << "[pop order] ";
    while (!pq.empty()) {
        std::cout << pq.top();
        pq.pop();
        if (!pq.empty()) std::cout << " > ";
    }
    std::cout << "\n";
}

bool updatePQValue(std::priority_queue<int>& pq, int oldVal, int newVal) {
    std::priority_queue<int> rebuilt;
    bool updated = false;
    while (!pq.empty()) {
        int val = pq.top();
        pq.pop();
        if (val == oldVal && !updated) {
            rebuilt.push(newVal);
            updated = true;
        } else {
            rebuilt.push(val);
        }
    }
    pq.swap(rebuilt);
    return updated;
}

bool deletePQValue(std::priority_queue<int>& pq, int target) {
    std::priority_queue<int> rebuilt;
    bool removed = false;
    while (!pq.empty()) {
        int val = pq.top();
        pq.pop();
        if (val == target && !removed) {
            removed = true;
        } else {
            rebuilt.push(val);
        }
    }
    pq.swap(rebuilt);
    return removed;
}

int main() {
    // Default: Max-Heap (largest element at top)
    std::priority_queue<int> maxPQ;
    for (int x : {10, 20, 30, 40, 50}) {
        maxPQ.push(x);
    }
    std::cout << "Max-PQ top() -> " << maxPQ.top() << "\n";
    std::cout << "Initial ";
    printMaxPQ(maxPQ);

    // UPDATE (via rebuild — O(n log n) with std::priority_queue)
    updatePQValue(maxPQ, 30, 35);
    std::cout << "After update(30 -> 35) ";
    printMaxPQ(maxPQ);

    // DELETE arbitrary item (via rebuild)
    deletePQValue(maxPQ, 20);
    std::cout << "After delete(20) ";
    printMaxPQ(maxPQ);

    maxPQ.pop();
    std::cout << "After pop() ";
    printMaxPQ(maxPQ);

    // Min-Heap using std::greater<int>
    std::priority_queue<int, std::vector<int>, std::greater<int>> minPQ;
    for (int x : {30, 10, 50, 20, 40}) minPQ.push(x);
    std::cout << "Min-PQ pop order: ";
    while (!minPQ.empty()) {
        std::cout << minPQ.top() << (minPQ.size() > 1 ? " < " : "\n");
        minPQ.pop();
    }

    // Custom struct comparator
    std::priority_queue<Task, std::vector<Task>, CompareTask> tasks;
    tasks.push({"email", 2});
    tasks.push({"alert", 10});
    tasks.push({"backup", 1});
    std::cout << "Highest-priority task: " << tasks.top().name
              << " (p=" << tasks.top().priority << ")\n";

    return 0;
}
