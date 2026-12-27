#include <iostream>
#include <stack>
#include <vector>
using namespace std;

vector<int> stockSpan(const vector<int>& price) {
    int n = static_cast<int>(price.size());
    vector<int> span(n);
    stack<int> st;
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && price[st.top()] <= price[i]) {
            st.pop();
        }
        span[i] = st.empty() ? (i + 1) : (i - st.top());
        st.push(i);
    }
    return span;
}

int main() {
    vector<int> price = {100, 80, 60, 70, 60, 75, 85};
    vector<int> span = stockSpan(price);
    cout << "Span:";
    for (int s : span) cout << ' ' << s;
    cout << '\n';
    return 0;
}
