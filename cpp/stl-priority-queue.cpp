#include <iostream>
#include <queue>
#include <vector>
#include <functional>
#include <string>

struct Task {
    int priority;
    std::string name;
};

struct TaskCompare {
    // Return true if `a` has LOWER priority than `b` (min-priority number = higher urgency)
    bool operator()(const Task& a, const Task& b) const {
        if (a.priority != b.priority) return a.priority > b.priority;
        return a.name > b.name;
    }
};

int main() {
    // 1. Default MAX-HEAP
    std::priority_queue<int> maxPq;
    maxPq.push(15);
    maxPq.push(40);
    maxPq.emplace(25);
    maxPq.push(10);
    std::cout << "Max-heap top=" << maxPq.top() << ", size=" << maxPq.size() << "\n";

    // UPDATE top (must pop + push; top() is const)
    int cur = maxPq.top();
    maxPq.pop();
    maxPq.push(cur - 5); // 40 -> 35
    std::cout << "Max-heap after updating top (40->35): ";
    while (!maxPq.empty()) {
        std::cout << maxPq.top() << " ";
        maxPq.pop();
    }
    std::cout << "\n";

    // 2. MIN-HEAP built from vector range in O(N)
    std::vector<int> vals = {30, 5, 20, 1, 50};
    std::priority_queue<int, std::vector<int>, std::greater<int>> minPq(vals.begin(), vals.end());
    std::cout << "Min-heap drained (sorted asc): ";
    while (!minPq.empty()) {
        std::cout << minPq.top() << " ";
        minPq.pop();
    }
    std::cout << "\n";

    // 3. SEARCH (non-destructive via copy)
    std::priority_queue<int> searchPq(vals.begin(), vals.end());
    auto copyPq = searchPq;
    bool found20 = false;
    while (!copyPq.empty()) {
        if (copyPq.top() == 20) { found20 = true; break; }
        copyPq.pop();
    }
    std::cout << "Search 20 in max-heap: " << (found20 ? "found" : "not found") << "\n";

    // 4. Custom comparator functor
    std::priority_queue<Task, std::vector<Task>, TaskCompare> taskPq;
    taskPq.push(Task{3, "logs"});
    taskPq.push(Task{1, "alert"});
    taskPq.push(Task{2, "email"});
    taskPq.push(Task{1, "backup"});
    std::cout << "Tasks by urgency: ";
    while (!taskPq.empty()) {
        const Task& t = taskPq.top();
        std::cout << "(" << t.priority << ":" << t.name << ") ";
        taskPq.pop();
    }
    std::cout << "\n";

    // 5. Classic interview demo: K-th largest (k = 2)
    int k = 2;
    std::priority_queue<int, std::vector<int>, std::greater<int>> topK;
    for (int x : vals) {
        topK.push(x);
        if (static_cast<int>(topK.size()) > k) topK.pop();
    }
    std::cout << "2nd largest element: " << topK.top() << "\n";

    return 0;
}
