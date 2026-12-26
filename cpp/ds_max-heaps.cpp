#include <iostream>
#include <algorithm>
using namespace std;

int heap[100];
int n = 0;

void heapifyUp(int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] > heap[parent]) {
            swap(heap[i], heap[parent]);
            i = parent;
        } else break;
    }
}

void heapifyDown(int i) {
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

void insertVal(int val) {
    heap[n] = val;
    heapifyUp(n);
    n++;
}

int extractMax() {
    if (n == 0) return -1;
    int maxVal = heap[0];
    heap[0] = heap[n - 1];
    n--;
    heapifyDown(0);
    return maxVal;
}

void updateVal(int i, int newVal) {
    if (i < 0 || i >= n) return;
    heap[i] = newVal;
    heapifyUp(i);
    heapifyDown(i);
}

void deleteVal(int i) {
    if (i < 0 || i >= n) return;
    heap[i] = heap[n - 1];
    n--;
    if (i < n) { heapifyUp(i); heapifyDown(i); }
}

void display() {
    for (int i = 0; i < n; i++) cout << heap[i] << " ";
    cout << endl;
}

int main() {
    int vals[] = {10, 30, 20, 50, 40};
    for (int i = 0; i < 5; i++) insertVal(vals[i]);
    cout << "Max-Heap: "; display();
    cout << "Extracted max: " << extractMax() << endl;
    cout << "After extract: "; display();
    updateVal(2, 60);
    cout << "After update idx 2 -> 60: "; display();
    deleteVal(1);
    cout << "After delete idx 1: "; display();
    return 0;
}
