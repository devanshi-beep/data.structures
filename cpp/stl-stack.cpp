#include <iostream>
#include <stack>
using namespace std;

int main() {
    // 1. Declare a LIFO stack
    stack<int> st;

    // 2. Create (push onto top)
    st.push(10);
    st.push(20);
    st.push(30);

    // 3. Read top and size
    cout << "Top: " << st.top() << ", Size: " << st.size() << "\n";

    // 4. Update top element
    st.top() = 35;
    cout << "Updated top: " << st.top() << "\n";

    // 5. Delete top element (pop)
    st.pop(); // removes 35

    // 6. Search and traverse (pop from a copy, LIFO order)
    stack<int> temp = st;
    bool found = false;
    cout << "Stack (top to bottom): ";
    while (!temp.empty()) {
        if (temp.top() == 10) found = true;
        cout << temp.top() << " ";
        temp.pop();
    }
    cout << "\nFound 10: " << (found ? "yes" : "no") << "\n";

    return 0;
}
