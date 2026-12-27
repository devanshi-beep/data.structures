#include <iostream>
using namespace std;

int linearSearch(const int data[], int size, int target) {
    for (int i = 0; i < size; i++) {
        if (data[i] == target) {
            return i;
        }
    }
    return -1;
}

int main() {
    int capacity = 6;
    int size = 5;
    int* data = new int[capacity]{14, 7, 23, 9, 42};

    cout << "Index of 23: " << linearSearch(data, size, 23) << endl;
    cout << "Index of 99: " << linearSearch(data, size, 99) << endl;

    delete[] data;
    return 0;
}