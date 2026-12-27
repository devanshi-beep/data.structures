#include <algorithm>
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

int largestRectangle(const vector<int>& h) {
    int n = static_cast<int>(h.size());
    stack<int> st;
    int best = 0;
    for (int i = 0; i <= n; ++i) {
        int curr = (i == n) ? 0 : h[i];
        while (!st.empty() && curr < h[st.top()]) {
            int height = h[st.top()];
            st.pop();
            int width = st.empty() ? i : (i - st.top() - 1);
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}

int main() {
    vector<int> heights = {2, 1, 5, 6, 2, 3};
    cout << "Max rectangle area: " << largestRectangle(heights) << '\n';
    return 0;
}
