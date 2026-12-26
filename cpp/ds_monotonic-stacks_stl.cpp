#include <iostream>
#include <stack>
#include <vector>

std::vector<int> nextGreaterElementSTL(const std::vector<int>& arr) {
    std::vector<int> ans(arr.size(), -1);
    std::stack<int> st; // stores indices; values strictly decreasing bottom -> top
    for (std::size_t i = 0; i < arr.size(); ++i) {
        while (!st.empty() && arr[st.top()] < arr[i]) {
            ans[st.top()] = arr[i];
            st.pop();
        }
        st.push(static_cast<int>(i));
    }
    return ans;
}

int main() {
    std::stack<int> incStack;
    int vals[] = {10, 20, 30, 40, 50, 25};
    for (int i = 0; i < 6; ++i) {
        while (!incStack.empty() && incStack.top() >= vals[i]) {
            incStack.pop();
        }
        incStack.push(vals[i]);
    }
    std::cout << "STL std::stack Increasing top after pushing 10,20,30,40,50,25: "
              << incStack.top() << " (size=" << incStack.size() << ")\n";

    std::vector<int> nums = {2, 1, 2, 4, 3};
    std::vector<int> nge = nextGreaterElementSTL(nums);
    std::cout << "NGE({2,1,2,4,3}): ";
    for (std::size_t i = 0; i < nge.size(); ++i) {
        if (i > 0) std::cout << ", ";
        std::cout << nge[i];
    }
    std::cout << "\n";
    return 0;
}
