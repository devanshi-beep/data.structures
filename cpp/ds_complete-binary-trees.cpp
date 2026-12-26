#include <iostream>
using namespace std;

int arr[100];
int n = 0;

void insert(int val) {
    if (n >= 100) return;
    arr[n++] = val;
}

int search(int key) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == key) return i;
    }
    return -1;
}

bool update(int oldVal, int newVal) {
    int idx = search(oldVal);
    if (idx == -1) return false;
    arr[idx] = newVal;
    return true;
}

bool deleteNode(int key) {
    int idx = search(key);
    if (idx == -1) return false;
    arr[idx] = arr[n - 1]; // replace with last element
    n--;
    return true;
}

void levelOrder() {
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << "\n";
}

void inorder(int i) {
    if (i >= n) return;
    inorder(2 * i + 1);
    cout << arr[i] << " ";
    inorder(2 * i + 2);
}

bool isComplete() {
    for (int i = 0; i < n; i++) {
        if (2 * i + 2 < n && 2 * i + 1 >= n) return false;
    }
    return true;
}

void printRelations(int i) {
    if (i < 0 || i >= n) return;
    cout << "Node[" << i << "]=" << arr[i];
    if (i == 0) cout << ", parent=NONE";
    else cout << ", parent=" << arr[(i - 1) / 2];
    if (2 * i + 1 < n) cout << ", left=" << arr[2 * i + 1];
    if (2 * i + 2 < n) cout << ", right=" << arr[2 * i + 2];
    cout << "\n";
}

int main() {
    int vals[] = {10, 20, 30, 40, 50};
    for (int i = 0; i < 5; i++) insert(vals[i]);

    cout << "Level-order: "; levelOrder();
    cout << "Inorder    : "; inorder(0); cout << "\n";
    cout << "Size=" << n << ", Complete? " << (isComplete() ? "Yes" : "No") << "\n";
    printRelations(0);
    printRelations(1);
    printRelations(4);

    cout << "Search 30 -> index " << search(30) << "\n";

    update(30, 35);
    cout << "After update 30 -> 35: "; levelOrder();

    deleteNode(20);
    cout << "After delete 20      : "; levelOrder();
    cout << "Inorder              : "; inorder(0); cout << "\n";
    cout << "Size=" << n << ", Complete? " << (isComplete() ? "Yes" : "No") << "\n";
    return 0;
}
