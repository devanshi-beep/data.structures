#include <iostream>
using namespace std;

const int MAX = 20;
int arr[MAX];
int n = 0;

void push(int x) {
    if (n == MAX) {
        cout << "Priority Queue is Full!" << endl;
        return;
    }
    arr[n] = x;
    int i = n;
    n++;
    while (i > 0 && arr[(i - 1) / 2] < arr[i]) {
        swap(arr[i], arr[(i - 1) / 2]);
        i = (i - 1) / 2;
    }
}

void pop() {
    if (n == 0) {
        cout << "Priority Queue is Empty!" << endl;
        return;
    }
    cout << "Popped: " << arr[0] << endl;
    arr[0] = arr[n - 1];
    n--;
    int i = 0;
    while (true) {
        int left = 2 * i + 1;
        int right = 2 * i + 2;
        int largest = i;
        if (left < n && arr[left] > arr[largest]) largest = left;
        if (right < n && arr[right] > arr[largest]) largest = right;
        if (largest == i) break;
        swap(arr[i], arr[largest]);
        i = largest;
    }
}

void peek() {
    if (n == 0) {
        cout << "Priority Queue is Empty!" << endl;
        return;
    }
    cout << "Max element: " << arr[0] << endl;
}

void display() {
    if (n == 0) {
        cout << "Priority Queue is Empty!" << endl;
        return;
    }
    cout << "Heap array: ";
    for (int i = 0; i < n; i++)
        cout << arr[i] << " ";
    cout << endl;
}

int main() {
    push(30);
    push(10);
    push(50);
    push(20);
    push(40);
    display();
    peek();
    pop();
    pop();
    pop();
    pop();
    pop();
    pop();
    return 0;
}