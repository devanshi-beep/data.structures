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

void insertKey(vector<int>& heap, int val) {
    heap.push_back(val);
    siftUp(heap, static_cast<int>(heap.size()) - 1);
}

int extractMin(vector<int>& heap) {
    int minVal = heap[0];
    heap[0] = heap.back();
    heap.pop_back();
    if (!heap.empty()) siftDown(heap, 0);
    return minVal;
}

int main() {
    vector<int> heap;
    vector<int> inputs = {30, 10, 50, 5, 20, 15};

    for (int i = 0; i < static_cast<int>(inputs.size()); ++i) {
        insertKey(heap, inputs[i]);
    }

    cout << "Min-heap array: ";
    for (int i = 0; i < static_cast<int>(heap.size()); ++i) {
        if (i > 0) cout << " ";
        cout << heap[i];
    }
    cout << endl;

    cout << "Peek min: " << heap[0] << endl;
    cout << "Extracting in order: ";
    while (!heap.empty()) {
        cout << extractMin(heap);
        if (!heap.empty()) cout << " ";
    }
    cout << endl;
    return 0;
}