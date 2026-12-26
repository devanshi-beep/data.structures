#include <iostream>
using namespace std;

const int MAX = 5;
int arr[MAX];
int front = -1, rear = -1;

bool isFull() {
    return (rear + 1) % MAX == front;
}

bool isEmpty() {
    return front == -1;
}

void insertFront(int x) {
    if (isFull()) {
        cout << "Deque is Full! Cannot insert " << x << endl;
        return;
    }
    if (isEmpty()) front = rear = 0;
    else front = (front - 1 + MAX) % MAX;
    arr[front] = x;
    cout << "Inserted front: " << x << endl;
}

void insertRear(int x) {
    if (isFull()) {
        cout << "Deque is Full! Cannot insert " << x << endl;
        return;
    }
    if (isEmpty()) front = rear = 0;
    else rear = (rear + 1) % MAX;
    arr[rear] = x;
    cout << "Inserted rear: " << x << endl;
}

void deleteFront() {
    if (isEmpty()) {
        cout << "Deque is Empty!" << endl;
        return;
    }
    cout << "Deleted front: " << arr[front] << endl;
    if (front == rear) front = rear = -1;
    else front = (front + 1) % MAX;
}

void deleteRear() {
    if (isEmpty()) {
        cout << "Deque is Empty!" << endl;
        return;
    }
    cout << "Deleted rear: " << arr[rear] << endl;
    if (front == rear) front = rear = -1;
    else rear = (rear - 1 + MAX) % MAX;
}

void display() {
    if (isEmpty()) {
        cout << "Deque is Empty!" << endl;
        return;
    }
    cout << "Deque: ";
    int i = front;
    while (true) {
        cout << arr[i] << " ";
        if (i == rear) break;
        i = (i + 1) % MAX;
    }
    cout << endl;
}

int main() {
    insertRear(10);
    insertRear(20);
    insertFront(5);
    insertRear(30);
    insertFront(1);
    insertRear(99);
    display();
    deleteFront();
    deleteRear();
    display();
    deleteFront();
    deleteFront();
    deleteFront();
    deleteRear();
    display();
    return 0;
}