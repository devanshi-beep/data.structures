#include <iostream>
using namespace std;

struct Vector {
    int *data;
    int sz;
    int cap;
};

void init(Vector &v, int startCap) {
    v.data = new int[startCap];
    v.sz = 0;
    v.cap = startCap;
}

void reserve(Vector &v, int newCap) {
    if (newCap <= v.cap) return;
    int *temp = new int[newCap];
    for (int i = 0; i < v.sz; i++) temp[i] = v.data[i];
    delete[] v.data;
    v.data = temp;
    v.cap = newCap;
}

void pushBack(Vector &v, int val) {
    if (v.sz == v.cap) reserve(v, v.cap * 2);
    v.data[v.sz++] = val;
}

void popBack(Vector &v) {
    if (v.sz == 0) return;
    v.sz--;
}

int search(Vector &v, int key) {
    for (int i = 0; i < v.sz; i++) {
        if (v.data[i] == key) return i;
    }
    return -1;
}

void update(Vector &v, int pos, int val) {
    if (pos < 0 || pos >= v.sz) {
        cout << "Invalid index\n";
        return;
    }
    v.data[pos] = val;
}

void eraseAt(Vector &v, int pos) {
    if (pos < 0 || pos >= v.sz) {
        cout << "Invalid index\n";
        return;
    }
    for (int i = pos; i < v.sz - 1; i++) v.data[i] = v.data[i + 1];
    v.sz--;
}

void display(Vector &v) {
    cout << "[ ";
    for (int i = 0; i < v.sz; i++) cout << v.data[i] << " ";
    cout << "] (sz=" << v.sz << ", cap=" << v.cap << ")\n";
}

void freeVec(Vector &v) {
    delete[] v.data;
    v.data = nullptr;
    v.sz = 0;
    v.cap = 0;
}

int main() {
    Vector v;
    init(v, 2);

    for (int x = 10; x <= 50; x += 10) pushBack(v, x);
    cout << "Initial: ";
    display(v);
    cout << "front=" << v.data[0] << ", back=" << v.data[v.sz - 1] << "\n";

    cout << "Search 30 -> index " << search(v, 30) << "\n";

    update(v, 2, 35);
    cout << "After update index 2 to 35: ";
    display(v);

    eraseAt(v, 1);
    cout << "After erase index 1: ";
    display(v);

    popBack(v);
    cout << "After popBack: ";
    display(v);

    freeVec(v);
    return 0;
}