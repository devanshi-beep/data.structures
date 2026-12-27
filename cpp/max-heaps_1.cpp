#include <iostream>
#include <utility>
#include <vector>

using namespace std;

void siftUp(vector<int>& heap, int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] <= heap[parent]) break;
        swap(heap[i], heap[parent]);
        i = parent;
    }
}

void siftDown(vector<int>& heap, int i) {
    int n = static_cast<int>(heap.size());
    while (true) {
        int largest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < n && heap[left] > heap[largest]) largest = left;
        if (right < n && heap[right] > heap[largest]) largest = right;

        if (largest == i) break;
        swap(heap[i], heap[largest]);
        i = largest;
    }
}

void insertKey(vector<int>& heap, int val) {
    heap.push_back(val);
    siftUp(heap, static_cast<int>(heap.size()) - 1);
}

int extractMax(vector<int>& heap) {
    int maxVal = heap[0];
    heap[0] = heap.back();
    heap.pop_back();
    if (!heap.empty()) siftDown(heap, 0);
    return maxVal;
}

int main() {
    vector<int> heap;
    vector<int> inputs = {15, 40, 10, 50, 25, 30};

    for (int i = 0; i < static_cast<int>(inputs.size()); ++i) {
        insertKey(heap, inputs[i]);
    }

    cout << "Max-heap array: ";
    for (int i = 0; i < static_cast<int>(heap.size()); ++i) {
        if (i > 0) cout << " ";
        cout << heap[i];
    }
    cout << endl;

    cout << "Peek max: " << heap[0] << endl;
    cout << "Extracting in order: ";
    while (!heap.empty()) {
        cout << extractMax(heap);
        if (!heap.empty()) cout << " ";
    }
    cout << endl;
    return 0;
}