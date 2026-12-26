#include <iostream>
#include <stack>
#include <vector>
#include <deque>
#include <string>

bool isBalanced(const std::string& expr) {
    std::stack<char> st;
    for (char ch : expr) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else if (ch == ')' || ch == ']' || ch == '}') {
            if (st.empty()) return false;
            char top = st.top();
            st.pop();
            if ((ch == ')' && top != '(') ||
                (ch == ']' && top != '[') ||
                (ch == '}' && top != '{')) {
                return false;
            }
        }
    }
    return st.empty();
}

int main() {
    // Declaration and initialization
    std::stack<int> st;
    std::stack<int, std::vector<int>> vecStack; // faster contiguous backing
    std::deque<int> seed = {10, 20};
    std::stack<int> fromDeque(seed); // 20 is on top
    std::cout << "fromDeque top=" << fromDeque.top() << "\n";

    // CREATE
    st.push(10);
    st.push(20);
    st.emplace(30);
    vecStack.push(100);
    std::cout << "After create: size=" << st.size() << ", top=" << st.top() << "\n";

    // READ
    std::cout << "empty=" << (st.empty() ? "true" : "false")
              << ", top=" << st.top() << ", vecStack.top()=" << vecStack.top() << "\n";

    // UPDATE top element in place
    st.top() = 35;
    std::cout << "After update top: " << st.top() << "\n";

    // SEARCH (non-destructive via copy)
    int target = 20;
    bool found = false;
    std::stack<int> tmp = st;
    while (!tmp.empty()) {
        if (tmp.top() == target) { found = true; break; }
        tmp.pop();
    }
    std::cout << "Search " << target << ": " << (found ? "found" : "not found") << "\n";

    // DELETE: pop() returns void, always read top() first
    int popped = st.top();
    st.pop();
    std::cout << "Popped " << popped << ", new top=" << st.top() << "\n";

    // TRAVERSAL (destructive drain of remaining items)
    std::cout << "Drain remaining (LIFO): ";
    while (!st.empty()) {
        std::cout << st.top() << " ";
        st.pop();
    }
    std::cout << "(size=" << st.size() << ")\n";

    // Classic interview use: balanced parentheses
    std::cout << "'({[]})' balanced: " << (isBalanced("({[]})") ? "true" : "false") << "\n";
    std::cout << "'([)]' balanced: " << (isBalanced("([)]") ? "true" : "false") << "\n";

    return 0;
}
