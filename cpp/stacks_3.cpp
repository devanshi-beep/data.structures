#include <cctype>
#include <iostream>
#include <stack>
#include <string>
using namespace std;

int prec(char op) {
    if (op == '^') return 3;
    if (op == '*' || op == '/') return 2;
    if (op == '+' || op == '-') return 1;
    return 0;
}

string infixToPostfix(const string& expr) {
    stack<char> st;
    string out;
    for (char ch : expr) {
        if (isalnum(static_cast<unsigned char>(ch))) {
            out += ch;
        } else if (ch == '(') {
            st.push(ch);
        } else if (ch == ')') {
            while (!st.empty() && st.top() != '(') {
                out += st.top();
                st.pop();
            }
            if (!st.empty()) st.pop();
        } else {
            while (!st.empty() && st.top() != '(' &&
                   (prec(st.top()) > prec(ch) ||
                    (prec(st.top()) == prec(ch) && ch != '^'))) {
                out += st.top();
                st.pop();
            }
            st.push(ch);
        }
    }
    while (!st.empty()) {
        out += st.top();
        st.pop();
    }
    return out;
}

int main() {
    string expr = "a+b*(c^d-e)";
    cout << "Infix:   " << expr << "\n";
    cout << "Postfix: " << infixToPostfix(expr) << "\n";
    return 0;
}