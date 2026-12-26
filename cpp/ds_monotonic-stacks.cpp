#include <iostream>
using namespace std;

const int MAXN = 100;
int st[MAXN];
int topIdx = -1;

bool isEmpty() {
    return topIdx == -1;
}

void pushVal(int x) {
    st[++topIdx] = x;
}

int popVal() {
    return st[topIdx--];
}

int peekVal() {
    return st[topIdx];
}

void pushIncreasing(int x) {
    while (!isEmpty() && peekVal() >= x) {
        popVal();
    }
    pushVal(x);
}

void nextGreaterElement(int arr[], int n, int nge[]) {
    int idxSt[MAXN];
    int top = -1;

    for (int i = 0; i < n; i++) nge[i] = -1;

    for (int i = 0; i < n; i++) {
        while (top != -1 && arr[idxSt[top]] < arr[i]) {
            nge[idxSt[top]] = arr[i];
            top--;
        }
        idxSt[++top] = i;
    }
}

int main() {
    int seq[] = {10, 20, 30, 40, 25};
    for (int i = 0; i < 5; i++) pushIncreasing(seq[i]);

    cout << "Increasing Monotonic Stack: ";
    for (int i = 0; i <= topIdx; i++) cout << st[i] << " ";
    cout << endl;

    int arr[] = {4, 5, 2, 10, 8};
    int n = 5;
    int nge[MAXN];
    nextGreaterElement(arr, n, nge);

    cout << "Array: ";
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << "\nNGE  : ";
    for (int i = 0; i < n; i++) cout << nge[i] << " ";
    cout << endl;
    return 0;
}