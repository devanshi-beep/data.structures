#include <iostream>
#include <queue>
#include <vector>
#include <functional>
using namespace std;

int main() {
    priority_queue<int> maxPQ;
    int vals[] = {30, 10, 50, 20, 40};
    for (int x : vals) maxPQ.push(x);

    cout << "Max-Heap order: ";
    while (!maxPQ.empty()) {
        cout << maxPQ.top() << " ";
        maxPQ.pop();
    }
    cout << endl;

    priority_queue<int, vector<int>, greater<int>> minPQ;
    for (int x : vals) minPQ.push(x);

    cout << "Min-Heap order: ";
    while (!minPQ.empty()) {
        cout << minPQ.top() << " ";
        minPQ.pop();
    }
    cout << endl;
    return 0;
}