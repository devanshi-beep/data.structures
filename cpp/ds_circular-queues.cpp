#include <iostream>
using namespace std;

const int MAX = 5;
int arr[MAX];
int front = -1, rear = -1;

void enqueue(int x) {
    if ((rear + 1) % MAX == front) {
        cout << "Queue is Full! Cannot enqueue " << x << endl;
        return;
    }
    if (front == -1) {
        front = rear = 0;
    } else {
        rear = (rear + 1) % MAX;
    }
    arr[rear] = x;
    cout << "Enqueued: " << x << endl;
}

void dequeue() {
    if (front == -1) {
        cout << "Queue is Empty!" << endl;
        return;
    }
    cout << "Dequeued: " << arr[front] << endl;
    if (front == rear) {
        front = rear = -1;
    } else {
        front = (front + 1) % MAX;
    }
}

void peek() {
    if (front == -1) {
        cout << "Queue is Empty!" << endl;
        return;
    }
    cout << "Front element: " << arr[front] << endl;
}

void display() {
    if (front == -1) {
        cout << "Queue is Empty!" << endl;
        return;
    }
    cout << "Queue: ";
    int i = front;
    while (true) {
        cout << arr[i] << " ";
        if (i == rear) break;
        i = (i + 1) % MAX;
    }
    cout << endl;
}

int main() {
    enqueue(10);
    enqueue(20);
    enqueue(30);
    enqueue(40);
    enqueue(50);
    enqueue(60);
    dequeue();
    dequeue();
    enqueue(60);
    enqueue(70);
    display();
    peek();
    dequeue();
    dequeue();
    dequeue();
    dequeue();
    dequeue();
    dequeue();
    display();
    return 0;
}