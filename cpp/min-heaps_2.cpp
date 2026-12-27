#include <iostream>
#include <utility>
#include <vector>

using namespace std;

void siftUp(vector<int>& heap, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] >= heap[parent]) break;
        swap(heap[i], heap[parent]);
        i = parent;
    }
}

void siftDown(vector<int>& heap, int i) {
    int n = static_cast<int>(heap.size());
    while (true) {
        int smallest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < n && heap[left] < heap[smallest]) smallest = left;
        if (right < n && heap[right] < heap[smallest]) smallest = right;

        if (smallest == i) break;
        swap(heap[i], heap[smallest]);
        i = smallest;
    }
}

int addToStream(vector<int>& heap, int k, int val) {
    if (static_cast<int>(heap.size()) < k) {
        heap.push_back(val);
        siftUp(heap, static_cast<int>(heap.size()) - 1);
    } else if (val > heap[0]) {
        heap[0] = val;
        siftDown(heap, 0);
    }
    return heap[0];
}

int main() {
    int k = 3;
    vector<int> minHeap;
    vector<int> initial = {4, 5, 8, 2};
    vector<int> incoming = {3, 5, 10, 9, 4};

    for (int i = 0; i < static_cast<int>(initial.size()); ++i) {
        addToStream(minHeap, k, initial[i]);
    }

    cout << "k = " << k << ", initial kth largest: " << minHeap[0] << endl;
    for (int i = 0; i < static_cast<int>(incoming.size()); ++i) {
        int res = addToStream(minHeap, k, incoming[i]);
        cout << "add(" << incoming[i] << ") -> kth largest = " << res << endl;
    }
    return 0;
}