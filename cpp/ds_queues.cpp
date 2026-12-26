#include <iostream>
using namespace std;

const int MAX = 5;
int arr[MAX];
int front = -1, rear = -1;

void enqueue(int x) {
    if (rear == MAX - 1) {
        cout << "Queue Overflow! Cannot enqueue " << x << endl;
        return;
    }
    if (front == -1) front = 0;
    rear++;
    arr[rear] = x;
    cout << "Enqueued: " << x << endl;
}

void dequeue() {
    if (front == -1 || front > rear) {
        cout << "Queue Underflow! Queue is empty" << endl;
        return;
    }
    cout << "Dequeued: " << arr[front] << endl;
    front++;
    if (front > rear)
        front = rear = -1;
}

void peek() {
    if (front == -1 || front > rear) {
        cout << "Queue is empty" << endl;
        return;
    }
    cout << "Front element: " << arr[front] << endl;
}

void display() {
    if (front == -1 || front > rear) {
        cout << "Queue is empty" << endl;
        return;
    }
    cout << "Queue: ";
    for (int i = front; i <= rear; i++)
        cout << arr[i] << " ";
    cout << endl;
}

int main() {
    enqueue(10);
    enqueue(20);
    enqueue(30);
    enqueue(40);
    enqueue(50);
    enqueue(60);
    display();
    peek();
    dequeue();
    dequeue();
    display();
    dequeue();
    dequeue();
    dequeue();
    dequeue();
    display();
    return 0;
}