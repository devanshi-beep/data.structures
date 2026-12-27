#include <iostream>
using namespace std;

bool removeAt(int data[], int& size, int index) {
    if (index < 0 || index >= size) {
        return false;
    }
    for (int i = index; i < size - 1; i++) {
        data[i] = data[i + 1];
    }
    size--;
    return true;
}

void printArray(const int data[], int size) {
    for (int i = 0; i < size; i++) {
        cout << data[i] << (i + 1 < size ? " " : "");
    }
    cout << endl;
}

int main() {
    int capacity = 6;
    int size = 5;
    int* data = new int[capacity]{10, 20, 30, 40, 50};

    cout << "Before: ";
    printArray(data, size);
    removeAt(data, size, 2);
    cout << "After removing index 2: ";
    printArray(data, size);

    delete[] data;
    return 0;
}