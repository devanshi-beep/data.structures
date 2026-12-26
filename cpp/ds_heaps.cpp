#include <iostream>
#include <algorithm>
using namespace std;

int heap[100];
int n = 0;
bool isMinHeap = false;

bool better(int a, int b) {
    return isMinHeap ? (a < b) : (a > b);
}

void heapifyUp(int idx) {
    while (idx > 0) {
        int parent = (idx - 1) / 2;
        if (better(heap[idx], heap[parent])) {
            swap(heap[idx], heap[parent]);
            idx = parent;
        } else {
            break;
        }
    }
}

void heapifyDown(int idx) {
    while (true) {
        int best = idx;
        int left = 2 * idx + 1;
        int right = 2 * idx + 2;
        if (left < n && better(heap[left], heap[best])) best = left;
        if (right < n && better(heap[right], heap[best])) best = right;
        if (best == idx) break;
        swap(heap[idx], heap[best]);
        idx = best;
    }
}

void insertVal(int val) {
    heap[n] = val;
    heapifyUp(n);
    n++;
}

int extractTop() {
    if (n == 0) return -1;
    int topVal = heap[0];
    heap[0] = heap[n - 1];
    n--;
    heapifyDown(0);
    return topVal;
}

void updateVal(int idx, int newVal) {
    if (idx < 0 || idx >= n) return;
    heap[idx] = newVal;
    heapifyUp(idx);
    heapifyDown(idx);
}

void deleteVal(int idx) {
    if (idx < 0 || idx >= n) return;
    heap[idx] = heap[n - 1];
    n--;
    if (idx < n) {
        heapifyUp(idx);
        heapifyDown(idx);
    }
}

void display(string label) {
    cout << label << ": ";
    for (int i = 0; i < n; i++) cout << heap[i] << " ";
    cout << endl;
}

int main() {
    int vals[] = {20, 50, 15, 30, 40};

    // Max-Heap mode
    isMinHeap = false;
    n = 0;
    for (int i = 0; i < 5; i++) insertVal(vals[i]);
    display("Max-Heap");
    updateVal(2, 60);
    display("After update idx 2 -> 60");
    deleteVal(1);
    display("After delete idx 1");
    cout << "Extracted max: " << extractTop() << endl;
    display("After extractMax");

    // Min-Heap mode
    isMinHeap = true;
    n = 0;
    for (int i = 0; i < 5; i++) insertVal(vals[i]);
    display("Min-Heap");
    cout << "Extracted min: " << extractTop() << endl;
    display("After extractMin");
    return 0;
}
