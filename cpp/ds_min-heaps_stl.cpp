#include <iostream>
#include <queue>
#include <vector>
#include <functional>
using namespace std;

int main() {
    priority_queue<int, vector<int>, greater<int>> pq;
    pq.push(50);
    pq.push(30);
    pq.push(40);
    pq.push(10);
    pq.push(20);

    cout << "Min top: " << pq.top() << endl;
    cout << "Sorted order: ";
    while (!pq.empty()) {
        cout << pq.top() << " ";
        pq.pop();
    }
    cout << endl;
    return 0;
}
