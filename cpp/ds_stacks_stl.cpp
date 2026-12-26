#include <iostream>
#include <stack>
#include <string>
using namespace std;

int main() {
    stack<int> st;
    st.push(10);
    st.push(20);
    st.push(30);

    cout << "Size: " << st.size() << endl;
    cout << "Top: " << st.top() << endl;

    cout << "Popping: ";
    while (!st.empty()) {
        cout << st.top() << " ";
        st.pop();
    }
    cout << endl;

    string s = "HELLO";
    stack<char> cs;
    for (int i = 0; i < (int)s.length(); i++)
        cs.push(s[i]);

    cout << "Reversed: ";
    while (!cs.empty()) {
        cout << cs.top();
        cs.pop();
    }
    cout << endl;
    return 0;
}