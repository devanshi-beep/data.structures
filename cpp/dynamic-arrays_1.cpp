#include <iostream>
using namespace std;

class DynamicArray {
    int* data;
    int size;
    int capacity;

    void resize(int newCap) {
        int* newData = new int[newCap];
        for (int i = 0; i < size; i++) {
            newData[i] = data[i];
        }
        delete[] data;
        data = newData;
        capacity = newCap;
    }

public:
    DynamicArray(int initCap = 2) : data(new int[initCap]), size(0), capacity(initCap) {}
    ~DynamicArray() { delete[] data; }

    void pushBack(int value) {
        if (size == capacity) {
            cout << "Resizing: " << capacity << " -> " << capacity * 2 << endl;
            resize(capacity * 2);
        }
        data[size++] = value;
    }

    void print() const {
        cout << "Elements (size=" << size << ", cap=" << capacity << "): ";
        for (int i = 0; i < size; i++) {
            cout << data[i] << (i + 1 < size ? " " : "");
        }
        cout << endl;
    }
};

int main() {
    DynamicArray arr(2);
    arr.pushBack(10);
    arr.pushBack(20);
    arr.pushBack(30);
    arr.pushBack(40);
    arr.pushBack(50);
    arr.print();
    return 0;
}