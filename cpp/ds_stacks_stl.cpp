#include <iostream>
#include <stack>
#include <vector>

void printStack(std::stack<int> st) {
    // Passed by value so the caller's stack is preserved
    if (st.empty()) {
        std::cout << "[empty]\n";
        return;
    }
    std::vector<int> items;
    while (!st.empty()) {
        items.push_back(st.top());
        st.pop();
    }
    std::cout << "[bottom] ";
    for (int i = static_cast<int>(items.size()) - 1; i >= 0; --i) {
        std::cout << items[i];
        if (i > 0) std::cout << " | ";
    }
    std::cout << " [top=" << items.front() << ", size=" << items.size() << "]\n";
}

bool updateStackValue(std::stack<int>& st, int oldVal, int newVal) {
    std::stack<int> temp;
    bool updated = false;
    while (!st.empty()) {
        int val = st.top();
        st.pop();
        if (val == oldVal && !updated) {
            temp.push(newVal);
            updated = true;
            break;
        }
        temp.push(val);
    }
    while (!temp.empty()) {
        st.push(temp.top());
        temp.pop();
    }
    return updated;
}

bool deleteStackValue(std::stack<int>& st, int target) {
    std::stack<int> temp;
    bool removed = false;
    while (!st.empty()) {
        int val = st.top();
        st.pop();
        if (val == target && !removed) {
            removed = true;
            break;
        }
        temp.push(val);
    }
    while (!temp.empty()) {
        st.push(temp.top());
        temp.pop();
    }
    return removed;
}

int main() {
    std::stack<int> st;

    // CREATE
    for (int x : {10, 20, 30, 40, 50}) {
        st.push(x);
    }
    std::cout << "After push(10..50): ";
    printStack(st);

    // READ
    std::cout << "top() -> " << st.top() << ", size() -> " << st.size() << "\n";

    // UPDATE (using auxiliary stack)
    updateStackValue(st, 30, 35);
    std::cout << "After update(30 -> 35): ";
    printStack(st);

    // DELETE (arbitrary element using auxiliary stack)
    deleteStackValue(st, 20);
    std::cout << "After delete(20): ";
    printStack(st);

    // Native O(1) pop
    st.pop();
    std::cout << "After pop(): ";
    printStack(st);

    // Underlying container note: std::stack<int> defaults to std::deque<int>
    std::stack<int, std::vector<int>> vecStack;
    vecStack.emplace(100);
    vecStack.emplace(200);
    std::cout << "vector-backed stack top() -> " << vecStack.top() << "\n";

    return 0;
}
