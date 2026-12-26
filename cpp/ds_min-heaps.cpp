#include <iostream>
#include <algorithm>
using namespace std;

int heap[100];
int n = 0;

void heapifyUp(int i) {
    while (i > 0) {
        int parent = (i - 1) / 2;
        if (heap[i] < heap[parent]) {
            swap(heap[i], heap[parent]);
            i = parent;
        } else break;
    }
}

void heapifyDown(int i) {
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

void insertVal(int val) {
    heap[n] = val;
    heapifyUp(n);
    n++;
}

int extractMin() {
    if (n == 0) return -1;
    int minVal = heap[0];
    heap[0] = heap[n - 1];
    n--;
    heapifyDown(0);
    return minVal;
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
    int vals[] = {50, 30, 40, 10, 20};
    for (int i = 0; i < 5; i++) insertVal(vals[i]);
    cout << "Min-Heap: "; display();
    cout << "Extracted min: " << extractMin() << endl;
    cout << "After extract: "; display();
    updateVal(2, 5);
    cout << "After update idx 2 -> 5: "; display();
    deleteVal(1);
    cout << "After delete idx 1: "; display();
    return 0;
}
