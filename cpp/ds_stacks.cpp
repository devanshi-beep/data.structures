#include <iostream>
#include <string>
using namespace std;

const int MAX = 5;
int arr[MAX];
int top = -1;

void push(int x) {
    if (top == MAX - 1) {
        cout << "Stack Overflow! Cannot push " << x << endl;
        return;
    }
    top++;
    arr[top] = x;
    cout << "Pushed: " << x << endl;
}

void pop() {
    if (top == -1) {
        cout << "Stack Underflow! Stack is empty" << endl;
        return;
    }
    cout << "Popped: " << arr[top] << endl;
    top--;
}

void peek() {
    if (top == -1) {
        cout << "Stack is empty" << endl;
        return;
    }
    cout << "Top element: " << arr[top] << endl;
}

void display() {
    if (top == -1) {
        cout << "Stack is empty" << endl;
        return;
    }
    cout << "Stack (top to bottom): ";
    for (int i = top; i >= 0; i--)
        cout << arr[i] << " ";
    cout << endl;
}

bool isBalanced(string s) {
    char st[100];
    int t = -1;
    for (int i = 0; i < (int)s.length(); i++) {
        char c = s[i];
        if (c == '(' || c == '{' || c == '[') {
            st[++t] = c;
        } else if (c == ')' || c == '}' || c == ']') {
            if (t == -1) return false;
            char open = st[t--];
            if ((c == ')' && open != '(') ||
                (c == '}' && open != '{') ||
                (c == ']' && open != '['))
                return false;
        }
    }
    return t == -1;
}

int main() {
    push(10);
    push(20);
    push(30);
    push(40);
    push(50);
    push(60);
    display();
    peek();
    pop();
    pop();
    display();
    cout << "{[()]} balanced? " << (isBalanced("{[()]}") ? "Yes" : "No") << endl;
    cout << "([)]   balanced? " << (isBalanced("([)]") ? "Yes" : "No") << endl;
    return 0;
}