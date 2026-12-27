#include <iostream>
#include <utility>
#include <vector>

using namespace std;

void heapifyDown(vector<int>& arr, int n, int i) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;

    if (left < n && arr[left] > arr[largest]) largest = left;
    if (right < n && arr[right] > arr[largest]) largest = right;

    if (largest != i) {
        swap(arr[i], arr[largest]);
        heapifyDown(arr, n, largest);
    }
}

void buildMaxHeap(vector<int>& arr) {
    int n = static_cast<int>(arr.size());
    for (int i = n / 2 - 1; i >= 0; --i) {
        heapifyDown(arr, n, i);
    }
}

bool isValidMaxHeap(const vector<int>& arr) {
    int n = static_cast<int>(arr.size());
    for (int i = 0; i <= n / 2 - 1; ++i) {
        int l = 2 * i + 1;
        int r = 2 * i + 2;
        if (l < n && arr[i] < arr[l]) return false;
        if (r < n && arr[i] < arr[r]) return false;
    }
    return true;
}

void printArray(const vector<int>& arr) {
    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {
        if (i > 0) cout << " ";
        cout << arr[i];
    }
    cout << endl;
}

int main() {
    vector<int> arr = {4, 10, 3, 5, 1, 8, 7};

    cout << "Before buildHeap: ";
    printArray(arr);

    buildMaxHeap(arr);

    cout << "After buildHeap:  ";
    printArray(arr);
    cout << "Root (max): " << arr[0] << endl;
    cout << "Valid max-heap: " << (isValidMaxHeap(arr) ? "Yes" : "No") << endl;
    return 0;
}