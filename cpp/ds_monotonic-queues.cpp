#include <iostream>
using namespace std;

const int MAXN = 100;

void windowMin(int arr[], int n, int k) {
    int dq[MAXN];
    int frontIdx = 0, backIdx = -1;

    cout << "Window Min (k=" << k << "): ";
    for (int i = 0; i < n; i++) {
        // Remove index outside current window [i-k+1, i]
        while (frontIdx <= backIdx && dq[frontIdx] <= i - k) {
            frontIdx++;
        }
        // Keep values increasing from front to back
        while (frontIdx <= backIdx && arr[dq[backIdx]] >= arr[i]) {
            backIdx--;
        }
        dq[++backIdx] = i;

        if (i >= k - 1) {
            cout << arr[dq[frontIdx]] << " ";
        }
    }
    cout << endl;
}

void windowMax(int arr[], int n, int k) {
    int dq[MAXN];
    int frontIdx = 0, backIdx = -1;

    cout << "Window Max (k=" << k << "): ";
    for (int i = 0; i < n; i++) {
        while (frontIdx <= backIdx && dq[frontIdx] <= i - k) {
            frontIdx++;
        }
        // Keep values decreasing from front to back
        while (frontIdx <= backIdx && arr[dq[backIdx]] <= arr[i]) {
            backIdx--;
        }
        dq[++backIdx] = i;

        if (i >= k - 1) {
            cout << arr[dq[frontIdx]] << " ";
        }
    }
    cout << endl;
}

int main() {
    int arr[] = {10, 5, 2, 7, 8, 7};
    int n = 6, k = 3;

    windowMin(arr, n, k);
    windowMax(arr, n, k);
    return 0;
}