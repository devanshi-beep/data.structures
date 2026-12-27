#include <iostream>
using namespace std;

int binarySearch(const int arr[], int n, int target) {
    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}

int main() {
    int arr[] = {4, 11, 18, 25, 39, 47, 56};
    int n = sizeof(arr) / sizeof(arr[0]);

    cout << "Index of 25: " << binarySearch(arr, n, 25) << endl;
    cout << "Index of 30: " << binarySearch(arr, n, 30) << endl;
    return 0;
}