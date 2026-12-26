#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

int main() {
    vector<int> arr = {10, 20, 30, 40, 50};
    make_heap(arr.begin(), arr.end());
    cout << "Heap array: ";
    for (int x : arr) cout << x << " ";
    cout << "\n";

    // Insert 60 into the complete tree heap
    arr.push_back(60);
    push_heap(arr.begin(), arr.end());
    cout << "After push_heap(60), root = " << arr.front() << "\n";

    // Delete root
    pop_heap(arr.begin(), arr.end());
    arr.pop_back();
    cout << "After pop_heap(), new root = " << arr.front() << "\n";

    // Ready-made wrapper: priority_queue
    priority_queue<int> pq(arr.begin(), arr.end());
    cout << "Pop order: ";
    while (!pq.empty()) {
        cout << pq.top() << " ";
        pq.pop();
    }
    cout << "\n";
    return 0;
}
