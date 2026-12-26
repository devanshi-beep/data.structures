#include <iostream>
using namespace std;

void display(int arr[], int n, int cap) {
    cout << "[ ";
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << "] (size=" << n << ", cap=" << cap << ")\n";
}

void grow(int* &arr, int n, int &cap) {
    int newCap = cap * 2;
    int *temp = new int[newCap];
    for (int i = 0; i < n; i++) temp[i] = arr[i];
    delete[] arr;
    arr = temp;
    cap = newCap;
}

void pushBack(int* &arr, int &n, int &cap, int val) {
    if (n == cap) grow(arr, n, cap);
    arr[n++] = val;
}

void insertAt(int* &arr, int &n, int &cap, int pos, int val) {
    if (pos < 0 || pos > n) {
        cout << "Invalid insert position\n";
        return;
    }
    if (n == cap) grow(arr, n, cap);
    for (int i = n; i > pos; i--) arr[i] = arr[i - 1];
    arr[pos] = val;
    n++;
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

void deleteAt(int arr[], int &n, int pos) {
    if (n == 0 || pos < 0 || pos >= n) {
        cout << "Invalid delete position\n";
        return;
    }
    for (int i = pos; i < n - 1; i++) arr[i] = arr[i + 1];
    n--;
}

int main() {
    int cap = 2, n = 0;
    int *arr = new int[cap];

    for (int val = 10; val <= 50; val += 10) {
        pushBack(arr, n, cap, val);
    }
    cout << "After pushBack 10..50: ";
    display(arr, n, cap);

    insertAt(arr, n, cap, 2, 25);
    cout << "After insert 25 at 2: ";
    display(arr, n, cap);

    cout << "Search 40 -> index " << search(arr, n, 40) << "\n";

    updateAt(arr, n, 0, 15);
    cout << "After update index 0 to 15: ";
    display(arr, n, cap);

    deleteAt(arr, n, 3);
    cout << "After delete index 3: ";
    display(arr, n, cap);

    delete[] arr;
    return 0;
}