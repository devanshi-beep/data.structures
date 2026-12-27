#include <iostream>
#include <utility>
#include <vector>

using namespace std;

void siftDown(vector<int>& arr, int n, int i, bool maxHeap) {
    while (true) {
        int best = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < n && (maxHeap ? arr[left] > arr[best] : arr[left] < arr[best])) {
            best = left;
        }
        if (right < n && (maxHeap ? arr[right] > arr[best] : arr[right] < arr[best])) {
            best = right;
        }
        if (best == i) break;
        swap(arr[i], arr[best]);
        i = best;
    }
}

void heapSort(vector<int>& arr, bool ascending) {
    int n = static_cast<int>(arr.size());
    for (int i = n / 2 - 1; i >= 0; --i) {
        siftDown(arr, n, i, ascending);
    }
    for (int end = n - 1; end > 0; --end) {
        swap(arr[0], arr[end]);
        siftDown(arr, end, 0, ascending);
    }
}

void printArray(const vector<int>& arr) {
    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {
        if (i > 0) cout << " ";
        cout << arr[i];
    }
    cout << endl;
}

int main() {
    vector<int> asc = {22, 7, 19, 3, 45, 11};
    vector<int> desc = asc;

    heapSort(asc, true);
    heapSort(desc, false);

    cout << "Ascending (via max-heap):  ";
    printArray(asc);
    cout << "Descending (via min-heap): ";
    printArray(desc);
    return 0;
}