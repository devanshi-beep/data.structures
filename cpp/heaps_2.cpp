#include <iostream>
#include <utility>
#include <vector>

using namespace std;

void heapifyDown(vector<int>& arr, int n, int i) {
    while (true) {
        int largest = i;
        int left = 2 * i + 1;
        int right = 2 * i + 2;

        if (left < n && arr[left] > arr[largest]) largest = left;
        if (right < n && arr[right] > arr[largest]) largest = right;

        if (largest == i) break;
        swap(arr[i], arr[largest]);
        i = largest;
    }
}

void heapSort(vector<int>& arr) {
    int n = static_cast<int>(arr.size());
    for (int i = n / 2 - 1; i >= 0; --i) {
        heapifyDown(arr, n, i);
    }
    for (int end = n - 1; end > 0; --end) {
        swap(arr[0], arr[end]);
        heapifyDown(arr, end, 0);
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
    vector<int> arr = {12, 11, 13, 5, 6, 7, 1};

    cout << "Original: ";
    printArray(arr);

    heapSort(arr);

    cout << "Sorted:   ";
    printArray(arr);
    return 0;
}