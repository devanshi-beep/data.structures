#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool matches(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

bool isBalanced(const string& s) {
    stack<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (st.empty() || !matches(st.top(), ch)) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    string tests[] = {"{[()]}", "([)]", "((a+b)*c)", "())("};
    for (const string& t : tests) {
        cout << t << " -> " << (isBalanced(t) ? "Balanced" : "Unbalanced") << "\n";
    }
    return 0;
}