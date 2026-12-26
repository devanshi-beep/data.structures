#include <iostream>
using namespace std;

void display(int arr[], int n) {
    if (n == 0) {
        cout << "Array is empty\n";
        return;
    }
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << "\n";
}

void insertAt(int arr[], int &n, int cap, int pos, int val) {
    if (n >= cap || pos < 0 || pos > n) {
        cout << "Invalid insert position\n";
        return;
    }
    for (int i = n; i > pos; i--) arr[i] = arr[i - 1];
    arr[pos] = val;
    n++;
}

void deleteAt(int arr[], int &n, int pos) {
    if (n == 0 || pos < 0 || pos >= n) {
        cout << "Invalid delete position\n";
        return;
    }
    for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];
    n--;
}

int search(int arr[], int n, int key) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == key) return i;
    }
    return -1;
}

void updateAt(int arr[], int n, int pos, int val) {
    if (pos < 0 || pos >= n) {
        cout << "Invalid update position\n";
        return;
    }
    arr[pos] = val;
}

void sortArray(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}

void reverseArray(int arr[], int n) {
    int l = 0, r = n - 1;
    while (l < r) {
        int temp = arr[l];
        arr[l] = arr[r];
        arr[r] = temp;
        l++;
        r--;
    }
}

int main() {
    int arr[100] = {10, 20, 30, 40, 50};
    int n = 5;

    cout << "Initial: ";
    display(arr, n);

    insertAt(arr, n, 100, 2, 25);
    cout << "After insert 25 at index 2: ";
    display(arr, n);

    cout << "Read arr[3]: " << arr[3] << "\n";
    cout << "Search 40 -> index " << search(arr, n, 40) << "\n";
    cout << "Search 99 -> index " << search(arr, n, 99) << "\n";

    updateAt(arr, n, 1, 90);
    cout << "After update index 1 to 90: ";
    display(arr, n);

    deleteAt(arr, n, 2);
    cout << "After delete index 2: ";
    display(arr, n);

    sortArray(arr, n);
    cout << "After sort: ";
    display(arr, n);

    reverseArray(arr, n);
    cout << "After reverse: ";
    display(arr, n);

    return 0;
}