#include <iostream>
#include <queue>
#include <vector>
#include <functional>
using namespace std;

int main() {
    // 1. Max-heap (largest element always on top)
    priority_queue<int> maxPq;
    maxPq.push(10);
    maxPq.push(40);
    maxPq.push(20);
    maxPq.push(30);

    // 2. Read highest priority element
    cout << "Max top: " << maxPq.top() << ", Size: " << maxPq.size() << "\n";

    // 3. Delete top and "update" by popping + pushing new value
    maxPq.pop();      // removes 40
    maxPq.push(25);   // insert replacement value

    // 4. Traverse max-heap (descending order)
    cout << "Max-heap: ";
    while (!maxPq.empty()) {
        cout << maxPq.top() << " ";
        maxPq.pop();
    }
    cout << "\n";

    // 5. Min-heap (smallest element on top)
    priority_queue<int, vector<int>, greater<int>> minPq;
    for (int x : {40, 10, 30, 20}) minPq.push(x);
    cout << "Min-heap top: " << minPq.top() << "\n";

    return 0;
}
